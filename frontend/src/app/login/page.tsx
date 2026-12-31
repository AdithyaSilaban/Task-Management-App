"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { api, getErrorMessage } from "@/lib/api";
import { saveSession } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setLoading(true);
    try {
      const { access_token, user } = await api.login(
        String(form.get("username")).trim(),
        String(form.get("password")),
      );
      saveSession({ token: access_token, user });
      router.replace("/tasks");
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-6 py-12">
      <div className="w-full max-w-100 rounded-xl border border-line bg-white p-8 sm:p-10">
        <h1 className="text-[28px] leading-tight font-bold tracking-tight">
          Task Management
        </h1>
        <p className="mt-2 text-[15px] text-muted">
          Masuk untuk melihat dan mengelola task.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4.5">
          <label className="flex flex-col gap-2 font-semibold">
            Username
            <input
              name="username"
              autoComplete="username"
              required
              className="field font-normal"
            />
          </label>
          <label className="flex flex-col gap-2 font-semibold">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="field font-normal"
            />
          </label>
          {error && (
            <p role="alert" className="font-medium text-danger">
              {error}
            </p>
          )}
          <button disabled={loading} className="btn btn-primary mt-1.5">
            {loading ? "Memeriksa…" : "Masuk"}
          </button>
        </form>
      </div>
    </main>
  );
}
