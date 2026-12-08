import type { RouteConfig } from "@react-router/dev/routes";
import { index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("i/:token", "routes/inbox.tsx"),
  route("blog", "routes/blog.tsx"),
  route("faq", "routes/faq.tsx"),
  route("contact", "routes/contact.tsx"),
  route("api/tempmail/inbox", "routes/api.tempmail.inbox.ts"),
  route("api/tempmail/attachment", "routes/api.tempmail.attachment.ts"),
] satisfies RouteConfig;
