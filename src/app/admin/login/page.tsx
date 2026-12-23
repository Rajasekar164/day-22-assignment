"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, ArrowRight, ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [accessKey, setAccessKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accessKey }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Invalid admin credentials.");
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f4f7f5] px-5 py-10">
      <section className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e3ebe6] bg-white shadow-xl">
        <div className="bg-[#102d24] px-8 py-9 text-white">
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10a77b] text-2xl font-bold">
              G
            </div>
            <span className="text-2xl font-bold tracking-tight">
              Grandway
            </span>
          </div>

          <div className="mb-3 flex items-center gap-2 text-sm text-[#9ce2c7]">
            <ShieldCheck size={17} />
            SECURE ADMIN ACCESS
          </div>

          <h1 className="text-3xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm leading-6 text-[#c4d7cf]">
            Sign in to access your financial analytics dashboard.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6 px-8 py-8">
          <div>
            <label
              htmlFor="accessKey"
              className="mb-2 block text-sm font-semibold text-[#263b33]"
            >
              Admin access key
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#dce6e0] px-4 focus-within:border-[#079669]">
              <LockKeyhole size={19} className="text-[#84968d]" />

              <input
                id="accessKey"
                type="password"
                value={accessKey}
                onChange={(event) => setAccessKey(event.target.value)}
                placeholder="Enter your admin access key"
                required
                autoComplete="current-password"
                className="w-full py-3.5 text-sm text-[#17352a] outline-none"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !accessKey.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#087f5b] px-5 py-3.5 font-semibold text-white transition hover:bg-[#066b4d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in to Dashboard"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <p className="text-center text-xs text-[#87968e]">
            Protected administrator workspace · Grandway 2026
          </p>
        </form>
      </section>
    </main>
  );
}