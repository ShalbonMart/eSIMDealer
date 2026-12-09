import type { RouteConfig } from "@react-router/dev/routes";
import { index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("shop", "routes/shop.tsx"),
  route("i/:token", "routes/inbox.tsx"),
  route("blog", "routes/blog.tsx"),
  route("faq", "routes/faq.tsx"),
  route("contact", "routes/contact.tsx"),
  route("login", "routes/login.tsx"),
  route("signup", "routes/signup.tsx"),
  route("forgot-password", "routes/forgot-password.tsx"),
  route("reset-password", "routes/reset-password.tsx"),
  route("api/tempmail/inbox", "routes/api.tempmail.inbox.ts"),
  route("api/tempmail/attachment", "routes/api.tempmail.attachment.ts"),
  route("api/auth/signup", "routes/api.auth.signup.ts"),
  route("api/auth/login", "routes/api.auth.login.ts"),
  route("api/auth/logout", "routes/api.auth.logout.ts"),
  route("api/auth/me", "routes/api.auth.me.ts"),
  route("api/auth/forgot", "routes/api.auth.forgot.ts"),
  route("api/auth/reset", "routes/api.auth.reset.ts"),
  route("api/auth/google", "routes/api.auth.google.ts"),
  route("api/auth/google/callback", "routes/api.auth.google.callback.ts"),
  route("api/addresses", "routes/api.addresses.ts"),
  route("api/addresses/share", "routes/api.addresses.share.ts"),
] satisfies RouteConfig;
