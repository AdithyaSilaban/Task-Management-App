"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clearSession, getSession } from "@/lib/session";
import type { User } from "@/lib/types";

// Sementara: halaman ini diganti dengan daftar task di tahap berikutnya.
export default function TasksPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function loadUser() {
      const session = getSession();
      if (!session) {
        router.replace("/login");
        return;
      }
      setUser(session.user);
    }
    loadUser();
  }, [router]);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  if (!user) return null;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4">
      <p className="text-lg">
        Login berhasil sebagai <strong>{user.name}</strong>.
      </p>
      <button onClick={handleLogout} className="btn btn-secondary">
        Keluar
      </button>
    </main>
  );
}
