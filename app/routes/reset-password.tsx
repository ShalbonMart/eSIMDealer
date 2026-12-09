import type { Route } from "./+types/reset-password";
import { ResetPasswordForm } from "~/components/auth";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Reset Password — eSIMDealer.net" },
    { name: "robots", content: "noindex" },
  ];
}

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
