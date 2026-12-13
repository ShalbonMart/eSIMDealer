import {
  HelpCircle, Home, LayoutGrid, LifeBuoy, Lock, MapPin, LogIn, LogOut, Mail, Menu, Moon, ShoppingBag, Sun, UserPlus, X, Zap, Globe } from "lucide-react";
import * as React from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "~/components/auth";
import { useLang } from "~/lib/i18n";
import { cn } from "~/lib/utils";

/** Brand logo — blue envelope tile + "eSIMDealer.net" (blue + green). */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="eSIMDealer.net — home">
      <span className="relative grid h-11 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#2f8ff7] to-[#0b6ae0] shadow-md shadow-blue-500/30">
        <Mail className="h-6 w-6 text-white" strokeWidth={2.4} />
        <span className="absolute -left-1.5 top-1/2 flex -translate-y-1/2 flex-col gap-[3px]">
          <span className="h-[3px] w-2 rounded-full bg-[#2f8ff7]" />
          <span className="h-[3px] w-3 rounded-full bg-[#2f8ff7]" />
          <span className="h-[3px] w-2 rounded-full bg-[#2f8ff7]" />
        </span>
      </span>
      {!compact && (
        <span className="min-w-0 leading-tight">
          <span className="block whitespace-nowrap text-[19px] font-extrabold tracking-tight sm:text-[22px]">
            <span className="text-[#0b6ae0] dark:text-[#5ea9fb]">eSIM</span>
            <span className="text-[#16a34a]">Dealer</span>
            <span className="text-[#0b6ae0] dark:text-[#5ea9fb]">.net</span>
          </span>
          <span className="hidden text-[12.5px] font-semibold text-[#33567d] dark:text-[#9db8d4] min-[420px]:block">
            Temporary Email Service
          </span>
        </span>
      )}
    </Link>
  );
}

/**
 * Sun / moon theme toggle (reference style: one pill, two icons).
 * Light is the default theme; the choice persists in localStorage and is
 * applied by the inline theme script in root.tsx before first paint.
 */
export function ThemeToggle() {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");

  React.useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const apply = (next: "light" | "dark") => {
    setTheme(next);
    const el = document.documentElement;
    el.classList.toggle("dark", next === "dark");
    el.classList.toggle("light", next === "light");
    el.setAttribute("data-theme", next);
    try {
      localStorage.setItem("esimdealer-theme", next);
    } catch { /* ignore */ }
  };

  return (
    <div
      className="flex items-center gap-1 rounded-full bg-white/90 p-1.5 shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] dark:bg-[#0c2542] dark:ring-[#1d4066]"
      role="group"
      aria-label="Theme"
    >
      <button
        type="button"
        onClick={() => apply("light")}
        aria-label="Light mode"
        className={cn(
          "grid h-8 w-9 place-items-center rounded-full transition",
          theme === "light" ? "bg-amber-100 text-amber-500" : "text-[#5b7292] hover:text-amber-500",
        )}
      >
        <Sun className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => apply("dark")}
        aria-label="Dark mode"
        className={cn(
          "grid h-8 w-9 place-items-center rounded-full transition",
          theme === "dark" ? "bg-[#123258] text-[#bcd8fb]" : "text-[#33567d] hover:text-[#0b6ae0]",
        )}
      >
        <Moon className="h-5 w-5" />
      </button>
    </div>
  );
}

/** English / Bangla language toggle (v33). */
export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div
      className="flex items-center gap-1 rounded-full bg-white/90 p-1.5 shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] dark:bg-[#0c2542] dark:ring-[#1d4066]"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-label="English"
        className={cn(
          "grid h-8 min-w-9 place-items-center rounded-full px-2 text-xs font-extrabold transition",
          lang === "en"
            ? "bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] text-white shadow-md shadow-blue-500/30"
            : "text-[#33567d] hover:text-[#0b6ae0] dark:text-[#cfe4fb]",
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("bn")}
        aria-label="বাংলা"
        className={cn(
          "grid h-8 min-w-9 place-items-center rounded-full px-2 text-xs font-extrabold transition",
          lang === "bn"
            ? "bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] text-white shadow-md shadow-blue-500/30"
            : "text-[#33567d] hover:text-[#0b6ae0] dark:text-[#cfe4fb]",
        )}
      >
        বাংলা
      </button>
    </div>
  );
}

const NAV = [
  { to: "/", labelKey: "nav.home", icon: Home, end: true },
  { to: "/shop", labelKey: "nav.shop", icon: ShoppingBag, end: false },
  { to: "/activation", labelKey: "nav.activation", icon: Zap, end: false },
  { to: "/help", labelKey: "nav.help", icon: LifeBuoy, end: false },
  { to: "/zip", labelKey: "nav.zip", icon: MapPin, end: false },
  { to: "/proxy", labelKey: "nav.proxy", icon: Globe, end: false },
  { to: "/blog", labelKey: "nav.blog", icon: LayoutGrid, end: false },
  { to: "/faq", labelKey: "nav.faq", icon: HelpCircle, end: false },
  { to: "/contact", labelKey: "nav.contact", icon: Mail, end: false },
] as const;

/**
 * Account cluster — lives ONLY inside the menu (hamburger) dropdown, on
 * every screen size (user requirement): the header bar and the tempmail
 * page itself never show Log in / Sign Up buttons or account panels.
 * Logged out: Log in / Sign Up. Logged in: email chip, My Addresses,
 * Log out.
 */
function AuthActions({ onNavigate, stacked = false }: { onNavigate?: () => void; stacked?: boolean }) {
  const { user, loading, logout } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();

  if (loading) {
    return <span className="min-h-11 min-w-24" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <div className={cn("flex items-center gap-2", stacked && "w-full flex-col items-stretch")}>
        <Link
          to="/login"
          onClick={onNavigate}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold text-[#0a2a52] ring-1 ring-[#c9def5] transition hover:bg-[#eef5fd] dark:text-[#cfe4fb] dark:ring-[#1d4066] dark:hover:bg-[#123258]"
        >
          <LogIn className="h-4 w-4" /> {t("auth.login")}
        </Link>
        <Link
          to="/signup"
          onClick={onNavigate}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-500/30 transition hover:brightness-105"
        >
          <UserPlus className="h-4 w-4" /> {t("auth.signup")}
        </Link>
      </div>
    );
  }

  const display = user.name?.trim() || user.email;
  return (
    <div className={cn("flex items-center gap-2", stacked && "w-full flex-col items-stretch")}>
      <span
        className={cn(
          "flex min-h-11 min-w-0 items-center gap-2 rounded-full bg-[#eafaf0] px-3.5 py-2 text-sm font-bold text-[#0a2a52] ring-1 ring-[#bfe9cd] dark:bg-[#0e3524] dark:text-white dark:ring-[#1d5c3a]",
          stacked && "justify-center",
        )}
        title={user.email}
      >
        <Lock className="h-4 w-4 shrink-0 text-[#16a34a]" />
        <span className="max-w-44 truncate">{display}</span>
      </span>
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className="flex min-h-11 items-center justify-center rounded-full bg-gradient-to-b from-[#22c55e] to-[#16a34a] px-3.5 py-2.5 text-sm font-bold text-white shadow-md shadow-green-500/30 transition hover:brightness-105"
      >
        My Dashboard
      </Link>
      <Link
        to="/#my-addresses"
        onClick={onNavigate}
        className="flex min-h-11 items-center justify-center rounded-full px-3.5 py-2.5 text-sm font-bold text-[#0a2a52] ring-1 ring-[#c9def5] transition hover:bg-[#eef5fd] dark:text-[#cfe4fb] dark:ring-[#1d4066] dark:hover:bg-[#123258]"
      >
        {t("auth.myAddresses")}
      </Link>
      <button
        type="button"
        onClick={() => {
          onNavigate?.();
          void logout().then(() => navigate("/"));
        }}
        className="flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-sm font-bold text-[#b91c1c] ring-1 ring-[#f6d5d5] transition hover:bg-[#fff1f1] dark:text-[#fca5a5] dark:ring-[#5c2a2a] dark:hover:bg-[#3a1620]"
      >
        <LogOut className="h-4 w-4" /> {t("auth.logout")}
      </button>
    </div>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const { t } = useLang();

  /* Close the menu on Escape — it is an overlay now, so it must be
     dismissible without hunting for the toggle button. */
  React.useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 mx-auto w-full max-w-6xl px-4 pb-2 pt-3 sm:px-6">
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <Logo />
        <div className="flex items-center gap-2 sm:gap-3">
          <nav
            className="hidden items-center gap-1 rounded-full bg-white/90 p-1.5 shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] dark:bg-[#0c2542] dark:ring-[#1d4066] lg:flex"
            aria-label="Main"
          >
            {NAV.map(({ to, labelKey, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition",
                    isActive
                      ? "bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] text-white shadow-md shadow-blue-500/30"
                      : "text-[#203d5f] hover:bg-[#eef5fd] hover:text-[#0b6ae0] dark:text-[#cfe4fb] dark:hover:bg-[#123258]",
                  )
                }
              >
                <Icon className="h-4.5 w-4.5" />
                {t(labelKey)}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 sm:gap-3 lg:flex">
            <LangToggle />
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/90 text-[#0a2a52] shadow-md shadow-blue-900/5 ring-1 ring-[#d5e5f6] transition hover:bg-[#eef5fd] dark:bg-[#0c2542] dark:text-white dark:ring-[#1d4066]"
          >
            {menuOpen ? <X className="h-5.5 w-5.5" /> : <Menu className="h-5.5 w-5.5" />}
          </button>
        </div>
      </div>

      {/* Menu dropdown (all screen sizes) — nav + account actions.
          This is the ONLY place account access appears: Log in / Sign Up
          when logged out; email, My Addresses and Log out when logged in.
          It renders as an absolutely-positioned OVERLAY (with a transparent
          click-away backdrop) — never in flow — so opening it does not push
          the page content down. */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div className="absolute inset-x-4 top-full z-50 mt-1 rounded-3xl bg-white p-3 shadow-xl shadow-blue-900/10 ring-1 ring-white dark:bg-[#0c2542] dark:ring-[#1d4066] sm:inset-x-auto sm:right-6 sm:w-[26rem]">
          <nav className="grid gap-1" aria-label="Menu">
            {NAV.map(({ to, labelKey, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-11 items-center gap-2.5 rounded-2xl px-4 py-2.5 font-bold transition",
                    isActive
                      ? "bg-gradient-to-b from-[#2f8ff7] to-[#0b6ae0] text-white shadow-md shadow-blue-500/30"
                      : "text-[#203d5f] hover:bg-[#eef5fd] hover:text-[#0b6ae0] dark:text-[#cfe4fb] dark:hover:bg-[#123258]",
                  )
                }
              >
                <Icon className="h-5 w-5" /> {t(labelKey)}
              </NavLink>
            ))}
          </nav>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#e3eefc] pt-3 dark:border-[#1d4066] lg:hidden">
              <LangToggle />
              <ThemeToggle />
            </div>
            <div className="mt-3 border-t border-[#e3eefc] pt-3 dark:border-[#1d4066]">
              <AuthActions stacked onNavigate={() => setMenuOpen(false)} />
            </div>
          </div>
        </>
      )}
    </header>
  );
}

export function Footer() {
  const { t } = useLang();
  const cols: [string, [string, string][]][] = [
    ["Services", [["Temp Mail", "https://mail.esimdealer.net"], ["Shop eSIM", "https://shop.esimdealer.net"], ["Activation", "https://activation.esimdealer.net"], ["Mega Bump Proxy", "https://proxy.esimdealer.net"]]],
    ["Support", [["Help Center", "https://help.esimdealer.net"], ["Blog", "https://blog.esimdealer.net"], ["ZIP Finder", "/zip"], ["FAQ", "/faq"], ["Contact", "/contact"]]],
    ["Company", [[t("footer.terms"), "/terms"], [t("footer.privacy"), "/privacy"], [t("footer.refund"), "/refund-policy"], ["Dashboard", "/dashboard"]]],
  ];
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="text-lg font-extrabold">
            <span className="text-[#0b6ae0]">eSIM</span><span className="text-[#16a34a]">Dealer</span><span className="text-[#0b6ae0]">.net</span>
          </p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{t("footer.tag")}</p>
          <p className="mt-3 text-xs text-muted-foreground">{t("footer.note")}</p>
        </div>
        {cols.map(([title, links]) => (
          <nav key={title}>
            <h3 className="text-sm font-semibold">{title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {links.map(([label, href]) => (
                <li key={label}><a href={href} className="transition-colors hover:text-foreground">{label}</a></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} eSIMDealer.net — All rights reserved.
      </div>
    </footer>
  );
}
