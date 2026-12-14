import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useLocation,
} from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import { AuthProvider } from "~/components/auth";
import { LanguageProvider } from "~/lib/i18n";
import { Footer, Header } from "~/components/site";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap",
  },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
];

const OG_TITLE = "eSIMDealer.net — Free Temporary Email, No Sign-Up";
const OG_DESC =
  "Get a free temporary email address instantly — no sign-up. Receive OTPs, verification codes and emails in a private disposable inbox.";
const OG_SHORT = "Instant disposable inbox for OTPs & verifications. Private, secure — and always free.";

export const meta: Route.MetaFunction = () => [
  { title: OG_TITLE },
  { name: "description", content: OG_DESC },
  { name: "theme-color", content: "#1b7ef5" },
];

/* HeroUI v3 theming is CSS-driven: it reads the `dark`/`light` class and
   `data-theme` attribute on <html>. LIGHT is the default on this site
   (the design reference is light); the header toggle flips it. */
const themeScript = `try{var t=localStorage.getItem("esimdealer-theme");var el=document.documentElement;if(t==="dark"){el.classList.add("dark");el.setAttribute("data-theme","dark")}else{el.classList.add("light");el.setAttribute("data-theme","light")}}catch(e){document.documentElement.classList.add("light")}`;

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Open Graph / Twitter — literal tags so they are ALWAYS in the
            server-rendered head on every route (route-level meta exports
            override the root meta export in this router version, which
            silently dropped these from the homepage in v7). */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="eSIMDealer.net" />
        <meta property="og:title" content={OG_TITLE} />
        <meta property="og:description" content={OG_SHORT} />
        <meta property="og:url" content={`https://mail.esimdealer.net${pathname}`} />
        <link rel="manifest" href={`/manifest.webmanifest?start=${encodeURIComponent(pathname)}`} />
        <meta property="og:image" content="https://mail.esimdealer.net/og-banner-v4.png" />
        <meta property="og:image:secure_url" content="https://mail.esimdealer.net/og-banner-v4.png" />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="eSIMDealer.net — Free Temporary Email, No Sign-Up Needed" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={OG_TITLE} />
        <meta name="twitter:description" content={OG_SHORT} />
        <meta name="twitter:image" content="https://mail.esimdealer.net/og-banner-v4.png" />
        <Meta />
        <Links />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <div className="flex min-h-screen flex-col text-foreground">
          <Header />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
            <Outlet />
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </LanguageProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-4xl font-extrabold">{message}</h1>
      <p className="mt-3 text-muted-foreground">{details}</p>
      {stack && (
        <pre className="mt-6 overflow-x-auto rounded-2xl bg-card p-4 text-left text-xs">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
