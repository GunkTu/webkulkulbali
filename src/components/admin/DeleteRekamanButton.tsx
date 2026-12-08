"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteRekamanButton({ id, label }: { id: number; label: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm(`Hapus rekaman "${label}"?`)) return;
    setLoading(true);
    const res = await fetch(`/api/admin/rekaman/${id}`, { method: "DELETE" });
    setLoading(false);
    if (res.ok) router.refresh();
    else alert("Gagal menghapus rekaman.");
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="shrink-0 text-xs font-semibold text-pati-500 hover:underline disabled:opacity-50"
    >
      Hapus
    </button>
  );
}
