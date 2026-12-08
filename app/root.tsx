import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import { Footer, Header } from "~/components/site";
import { AuthProvider } from "~/components/auth";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap",
  },
  { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
];

/* HeroUI v3 theming is CSS-driven: it reads the `dark`/`light` class and
   `data-theme` attribute on <html>. LIGHT is the default on this site
   (the design reference is light); the header toggle flips it. */
const themeScript = `try{var t=localStorage.getItem("esimdealer-theme");var el=document.documentElement;if(t==="dark"){el.classList.add("dark");el.setAttribute("data-theme","dark")}else{el.classList.add("light");el.setAttribute("data-theme","light")}}catch(e){document.documentElement.classList.add("light")}`;

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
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
    <AuthProvider>
      <div className="flex min-h-screen flex-col text-foreground">
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
          <Outlet />
        </main>
        <Footer />
      </div>
    </AuthProvider>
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
