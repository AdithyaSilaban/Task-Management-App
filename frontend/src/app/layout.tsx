import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Task Management",
  description: "Aplikasi sederhana untuk mengelola task tim",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}