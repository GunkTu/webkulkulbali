import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-tekstur px-6">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
