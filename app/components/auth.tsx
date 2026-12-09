import {
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Mail,
  MailCheck,
  TriangleAlert,
  User,
  UserPlus,
} from "lucide-react";
import * as React from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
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
  /** v20: Public Access toggle state for this address. */
  public?: boolean;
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
  /** v20: flip the Public Access toggle for one of my addresses. */
  setPublicAccess: (address: string, on: boolean) => Promise<boolean>;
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

  const setPublicAccess = React.useCallback(async (address: string, on: boolean) => {
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, public: on }),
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
    () => ({ user, loading, refresh, logout, saved, refreshSaved, claimAddress, unclaimAddress, setPublicAccess }),
    [user, loading, refresh, logout, saved, refreshSaved, claimAddress, unclaimAddress, setPublicAccess],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ── Shared login / signup form ───────────────────────────────────────── */

const inputClass =
  "min-h-11 w-full rounded-xl bg-white px-4 py-3 text-[15px] font-medium text-[#0a2a52] ring-1 ring-[#c9def5] outline-none transition placeholder:text-[#7d93af] focus:ring-2 focus:ring-[#1b7ef5] dark:bg-[#0a2038] dark:text-white dark:ring-[#1d4066]";

/* ── Google sign-in (v18) ─────────────────────────────────────────────── */

/** The official multicolour Google "G". */
export function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  );
}

/**
 * "Continue with Google" — a plain link (full-page navigation, the
 * OAuth flow is all redirects). Official-style white button; it stays
 * white in dark mode too, like Google's own branding guidance.
 */
export function GoogleButton({ next }: { next?: string | null }) {
  const href = next ? `/api/auth/google?next=${encodeURIComponent(next)}` : "/api/auth/google";
  return (
    <a
      href={href}
      className="flex min-h-11 w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 font-bold text-[#1f1f1f] shadow-sm ring-1 ring-[#dadce0] transition hover:bg-[#f8faff] hover:shadow active:scale-[0.99]"
    >
      <GoogleLogo className="h-5 w-5 shrink-0" />
      Continue with Google
    </a>
  );
}

function OrDivider() {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-[#d7e6f8] dark:bg-[#1d4066]" />
      <span className="text-xs font-bold uppercase tracking-wider text-[#7d93af] dark:text-[#7d9cbd]">or</span>
      <span className="h-px flex-1 bg-[#d7e6f8] dark:bg-[#1d4066]" />
    </div>
  );
}

/** Friendly texts for the ?error= params the Google flow redirects with. */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "google-not-configured":
    "Google sign-in isn't set up yet. Please log in with your email and password.",
  "google-failed":
    "Google sign-in didn't work. Please try again, or log in with your email and password.",
};

export function AuthForm({ mode, googleEnabled = false }: { mode: "login" | "signup"; googleEnabled?: boolean }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refresh } = useAuth();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const isSignup = mode === "signup";
  const nextParam = searchParams.get("next");
  const errorParam = searchParams.get("error");
  const notice = !error && errorParam ? AUTH_ERROR_MESSAGES[errorParam] : undefined;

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

        {googleEnabled && (
          <div className="mt-6 space-y-3.5">
            <GoogleButton next={nextParam} />
            <OrDivider />
          </div>
        )}

        {notice && (
          <p
            role="alert"
            className="mt-5 rounded-xl bg-[#fff8e6] px-4 py-3 text-sm font-semibold text-[#8a6100] ring-1 ring-[#f0dfa8] dark:bg-[#3a2f10] dark:text-[#fcd34d] dark:ring-[#5c4a1a]"
          >
            {notice}
          </p>
        )}

        <form onSubmit={submit} className={cn("space-y-3.5", googleEnabled || notice ? "mt-5" : "mt-6")} noValidate>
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

          {!isSignup && (
            <div className="text-right">
              <Link
                to="/forgot-password"
                className="text-sm font-bold text-[#0b6ae0] hover:underline dark:text-[#5ea9fb]"
              >
                Forgot password?
              </Link>
            </div>
          )}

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

/* ── Forgot / reset password (v18) ────────────────────────────────────── */

const cardClass =
  "rounded-[1.75rem] bg-white/95 p-6 shadow-xl shadow-blue-900/5 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:p-8";

const primaryButtonClass =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-4 py-3 font-bold text-white shadow-md shadow-blue-500/30 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60";

const errorAlertClass =
  "rounded-xl bg-[#fff1f1] px-4 py-3 text-sm font-semibold text-[#b91c1c] ring-1 ring-[#f6d5d5] dark:bg-[#3a1620] dark:text-[#fca5a5] dark:ring-[#5c2a2a]";

function CardIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#2f8ff7] to-[#0b6ae0] text-white shadow-md shadow-blue-500/30">
      {children}
    </span>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) {
        setError("Something went wrong. Please try again.");
        return;
      }
      // The API answers the same for every email (it never reveals
      // whether an account exists), so this state is always shown.
      setSent(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md pb-6 pt-4">
      <section className={cardClass}>
        {sent ? (
          <>
            <CardIcon>
              <MailCheck className="h-7 w-7" />
            </CardIcon>
            <h1 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
              Check your email
            </h1>
            <p className="mt-1.5 text-center text-sm leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
              If an account exists for <strong className="text-[#0a2a52] dark:text-white">{email.trim()}</strong>,
              we have sent a password reset link. The link expires in 1 hour — and don't forget to check your spam folder.
            </p>
            <Link to="/login" className={cn(primaryButtonClass, "mt-6")}>
              <LogIn className="h-5 w-5" /> Back to log in
            </Link>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-3 w-full text-center text-sm font-bold text-[#0b6ae0] hover:underline dark:text-[#5ea9fb]"
            >
              Use a different email
            </button>
          </>
        ) : (
          <>
            <CardIcon>
              <KeyRound className="h-7 w-7" />
            </CardIcon>
            <h1 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
              Forgot your password?
            </h1>
            <p className="mt-1.5 text-center text-sm text-[#5b7292] dark:text-[#9db8d4]">
              Enter the email you signed up with and we'll send you a link to reset your password.
            </p>
            <form onSubmit={submit} className="mt-6 space-y-3.5" noValidate>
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
              {error && (
                <p role="alert" className={errorAlertClass}>
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy} className={primaryButtonClass}>
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mail className="h-5 w-5" />}
                {busy ? "Please wait…" : "Send reset link"}
              </button>
            </form>
            <p className="mt-5 text-center text-sm text-[#5b7292] dark:text-[#9db8d4]">
              Remembered it?{" "}
              <Link to="/login" className="font-bold text-[#0b6ae0] hover:underline dark:text-[#5ea9fb]">
                Back to log in
              </Link>
            </p>
          </>
        )}
      </section>
    </div>
  );
}

export function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md pb-6 pt-4">
      <section className={cardClass}>
        {done ? (
          <>
            <CardIcon>
              <CheckCircle2 className="h-7 w-7" />
            </CardIcon>
            <h1 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
              Password updated
            </h1>
            <p className="mt-1.5 text-center text-sm leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
              Your password has been changed. For your security, you have been signed out on all
              devices — please log in again with your new password.
            </p>
            <Link to="/login" className={cn(primaryButtonClass, "mt-6")}>
              <LogIn className="h-5 w-5" /> Log in
            </Link>
          </>
        ) : !token ? (
          <>
            <CardIcon>
              <TriangleAlert className="h-7 w-7" />
            </CardIcon>
            <h1 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
              This link isn't complete
            </h1>
            <p className="mt-1.5 text-center text-sm leading-relaxed text-[#5b7292] dark:text-[#9db8d4]">
              The password reset link is missing its code. Please request a fresh link and open it
              from your email.
            </p>
            <Link to="/forgot-password" className={cn(primaryButtonClass, "mt-6")}>
              <KeyRound className="h-5 w-5" /> Request a new reset link
            </Link>
          </>
        ) : (
          <>
            <CardIcon>
              <KeyRound className="h-7 w-7" />
            </CardIcon>
            <h1 className="mt-4 text-center text-2xl font-extrabold tracking-tight text-[#0a2a52] dark:text-white">
              Choose a new password
            </h1>
            <p className="mt-1.5 text-center text-sm text-[#5b7292] dark:text-[#9db8d4]">
              Pick a new password for your account — at least 8 characters.
            </p>
            <form onSubmit={submit} className="mt-6 space-y-3.5" noValidate>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
                  <Lock className="h-4 w-4" /> New password
                </span>
                <input
                  className={inputClass}
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#33567d] dark:text-[#cfe4fb]">
                  <Lock className="h-4 w-4" /> Confirm new password
                </span>
                <input
                  className={inputClass}
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Type it again"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </label>
              {error && (
                <p role="alert" className={errorAlertClass}>
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy} className={primaryButtonClass}>
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />}
                {busy ? "Please wait…" : "Reset password"}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
