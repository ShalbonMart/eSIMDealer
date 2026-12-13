import { createRequestHandler, RouterContextProvider } from "react-router";
import { workerEnvContext, type WorkerEnv } from "../app/lib/cloudflare-env";
import { handleEmail, type IncomingEmailMessage } from "./email";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

interface WorkerExecutionContext {
  waitUntil: (promise: Promise<unknown>) => void;
  passThroughOnException: () => void;
}

export default {
  async fetch(request: Request, env: WorkerEnv, _ctx: WorkerExecutionContext) {
    // Each subdomain serves only its own section; other sections live on
    // their own subdomain (same design/layout everywhere).
    const url = new URL(request.url);
    const sections: Record<string, string> = {
      "activation": "/activation", "shop": "/shop", "blog": "/blog",
      "help": "/help", "proxy": "/proxy", "mail": "/",
    };
    const sub = url.hostname.split(".")[0];
    if (url.hostname.endsWith(".esimdealer.net") && sub in sections && !url.pathname.startsWith("/api/")) {
      const own = sections[sub];
      const pathOwner = Object.entries(sections).find(([, p]) => p !== "/" && url.pathname.startsWith(p))?.[0];
      if (url.pathname === "/") {
        if (own !== "/") return Response.redirect(`${url.origin}${own}`, 302);
      } else if (pathOwner && pathOwner !== sub) {
        return Response.redirect(`https://${pathOwner}.esimdealer.net${url.pathname}${url.search}`, 302);
      } else if (sub === "mail" && url.pathname !== "/" && !url.pathname.startsWith("/i/")) {
        // tempmail subdomain: only inbox paths stay here
      }
    }
    // Hand the Worker env (MAIL_KV etc.) to route loaders via RR context.
    const context = new RouterContextProvider();
    context.set(workerEnvContext, env ?? {});
    return requestHandler(request, context);
  },

  /**
   * Cloudflare Email Routing entry point — invoked for mail sent to
   * @esimdealer.net when the catch-all rule sends to this Worker.
   * See workers/email.ts and README → "Tempmail backend setup".
   */
  async email(message: IncomingEmailMessage, env: WorkerEnv, _ctx: WorkerExecutionContext) {
    await handleEmail(message, env);
  },
};
