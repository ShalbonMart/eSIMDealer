import { Loader2, Lock, LogIn, Mail, User, UserPlus } from "lucide-react";
import * as React from "react";
import { Link, useNavigate } from "react-router";
import { cn } from "~/lib/utils";

/* ── Auth state ─────────────────────────────────────────────────────────
 * The session itself lives in the httpOnly `esd_session` cookie + D1;
 * this context is only a client-side mirror fed by GET /api/auth/me.
 */

export interface ClientUser {
  id: string;
  email: string;
  name: string | null;
}

export interface SavedAddressItem {
  address: string;
  createdAt: number;
}

interface AuthContextValue {
  user: ClientUser | null;
  /** True until the first /api/auth/me check finishes. */
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  saved: SavedAddressItem[];
  refreshSaved: () => Promise<void>;
  claimAddress: (address: string) => Promise<"saved" | "already-mine" | "claimed-by-other" | "error">;
  unclaimAddress: (address: string) => Promise<boolean>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<ClientUser | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [saved, setSaved] = React.useState<SavedAddressItem[]>([]);

  const refreshSaved = React.useCallback(async () => {
    try {
      const res = await fetch("/api/addresses", { headers: { Accept: "application/json" } });
      if (!res.ok) {
        setSaved([]);
        return;
      }
      const data = (await res.json()) as { addresses?: SavedAddressItem[] };
      setSaved(Array.isArray(data.addresses) ? data.addresses : []);
    } catch {
      /* keep the last list */
    }
  }, []);

  const refresh = React.useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { headers: { Accept: "application/json" } });
      const data = (await res.json()) as { user?: ClientUser | null };
      setUser(data.user ?? null);
      if (data.user) void refreshSaved();
      else setSaved([]);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshSaved]);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = React.useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch { /* cookie is cleared server-side on success; refresh either way */ }
    setSaved([]);
    await refresh();
  }, [refresh]);

  const claimAddress = React.useCallback(
    async (address: string) => {
      try {
        const res = await fetch("/api/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ address }),
        });
        if (res.status === 409) return "claimed-by-other" as const;
        if (!res.ok) return "error" as const;
        const data = (await res.json()) as {
          saved?: boolean;
          addresses?: SavedAddressItem[];
        };
        if (Array.isArray(data.addresses)) setSaved(data.addresses);
        return data.saved ? ("saved" as const) : ("already-mine" as const);
      } catch {
        return "error" as const;
      }
    },
    [],
  );

  const unclaimAddress = React.useCallback(async (address: string) => {
    try {
      const res = await fetch("/api/addresses", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { addresses?: SavedAddressItem[] };
      if (Array.isArray(data.addresses)) setSaved(data.addresses);
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({ user, loading, refresh, logout, saved, refreshSaved, claimAddress, unclaimAddress }),
    [user, loading, refresh, logout, saved, refreshSaved, claimAddress, unclaimAddress],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ── Shared login / signup form ───────────────────────────────────────── */

const inputClass =
  "min-h-11 w-full rounded-xl bg-white px-4 py-3 text-[15px] font-medium text-[#0a2a52] ring-1 ring-[#c9def5] outline-none transition placeholder:text-[#7d93af] focus:ring-2 focus:ring-[#1b7ef5] dark:bg-[#0a2038] dark:text-white dark:ring-[#1d4066]";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const isSignup = mode === "signup";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const res = await fetch(isSignup ? "/api/auth/signup" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isSignup ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password },
        ),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      await refresh();
      // Honour ?next=/i/<address> (e.g. from a private inbox link): after
      // login the user lands straight back on that inbox.
      const next =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("next")
          : null;
      navigate(
        next && next.startsWith("/") && !next.startsWith("//") ? next : "/",
        { replace: true },
      );
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md pb-6 pt-4">
      <section className="rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#2f8ff7] to-[#0b6ae0] text-white shadow-md shadow-blue-500/30">
          {isSignup ? <UserPlus className="h-7 w-7" /> : <LogIn className="h-7 w-7" />}
        </span>
        <h1 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1.5 text-center text-sm text-[#5b7292] dark:text-[#9db8d4]">
          {isSignup
            ? "Save your temporary addresses securely — only you can open their inboxes, on any device."
            : "Log in to open the inboxes you saved to your account."}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-3.5" noValidate>
          {isSignup && (
            <label className="block">
              <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
                <User className="h-4 w-4" /> Your name
              </span>
              <input
                className={inputClass}
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
              />
            </label>
          )}
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
              <Mail className="h-4 w-4" /> Email address
            </span>
            <input
              className={inputClass}
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
              <Lock className="h-4 w-4" /> Password
            </span>
            <input
              className={inputClass}
              type="password"
              required
              minLength={8}
              autoComplete={isSignup ? "new-password" : "current-password"}
              placeholder={isSignup ? "At least 8 characters" : "Your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#fff1f1] px-4 py-3 text-sm font-semibold text-[#b91c1c] ring-1 ring-[#f6d5d5] dark:bg-[#3a1620] dark:text-[#fca5a5] dark:ring-[#5c2a2a]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className={cn(
              "flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-4 py-3 font-bold text-white shadow-md shadow-blue-500/30 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60",
            )}
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : isSignup ? <UserPlus className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
            {busy ? "Please wait…" : isSignup ? "Sign Up" : "Log In"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#5b7292] dark:text-[#9db8d4]">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link to="/login" className="font-bold text-[#0b6ae0] hover:underline dark:text-[#5ea9fb]">
                Log in
              </Link>
            </>
          ) : (
            <>
              New here?{" "}
              <Link to="/signup" className="font-bold text-[#0b6ae0] hover:underline dark:text-[#5ea9fb]">
                Create a free account
              </Link>
            </>
          )}
        </p>
        <p className="mt-3 text-center text-xs text-[#7d93af] dark:text-[#7d9cbd]">
          No account is needed to use temporary email — accounts only keep your addresses private to you.
        </p>
      </section>
    </div>
  );
}
