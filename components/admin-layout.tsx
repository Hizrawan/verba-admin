"use client";

import { Sidebar } from "@/components/sidebar";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Sidebar />
      <main className="md:pl-64">
        <div className="p-6 pt-20 md:pt-6">{children}</div>
      </main>
    </div>
  );
}
