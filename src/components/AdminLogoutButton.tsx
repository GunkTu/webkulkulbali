"use client";

import { useRouter } from "next/navigation";

export function AdminLogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-pati-500/90 transition hover:bg-pati-500/10"
    >
      Keluar
    </button>
  );
}
