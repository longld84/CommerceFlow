import { Suspense } from "react";
import { LoginForm } from "@/components/features/auth/LoginForm";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-xs text-zinc-500 text-center py-6">Đang tải...</div>}>
      <LoginForm />
    </Suspense>
  );
}
