import type { Route } from "./+types/forgot-password";
import { ForgotPasswordForm } from "~/components/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Forgot Password — eSIMDealer.net" },
    { name: "robots", content: "noindex" },
  ];
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
