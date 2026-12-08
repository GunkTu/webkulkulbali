"use client";

import { useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KulkulMark } from "@/components/KulkulMark";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      const next = searchParams.get("next") || "/admin";
      router.push(next);
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Gagal masuk.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm rounded-2xl border border-kayu-200 bg-pualam-50 p-8 text-center shadow-lg shadow-kayu-900/10"
    >
      <KulkulMark className="mx-auto h-10 w-10 text-emas-600" />
      <h1 className="font-display mt-4 text-2xl font-semibold text-kayu-800">
        Panel Admin
      </h1>
      <p className="mt-1 text-sm text-kayu-500">Dataset Kulkul Bali</p>

      {error && (
        <p className="mt-4 rounded-lg bg-pati-500/10 px-3 py-2 text-sm font-medium text-pati-500">
          {error}
        </p>
      )}

      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Kata sandi admin"
        required
        autoFocus
        className="mt-6 w-full rounded-xl border border-kayu-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emas-500"
      />
      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full rounded-xl bg-kayu-700 px-4 py-3 text-sm font-semibold text-pualam-50 transition hover:bg-kayu-600 disabled:opacity-60"
      >
        {loading ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
