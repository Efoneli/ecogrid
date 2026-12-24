"use client";

import { useState } from "react";

import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { Suspense } from "react";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={null}>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      </Suspense>

      <div className="min-w-0 lg:ml-64">
        <Suspense fallback={null}>
          <Header onMenuClick={() => setSidebarOpen(true)} />
        </Suspense>

        <main className="mx-auto max-w-[1800px] p-4 md:p-7">
          <Suspense
            fallback={
              <div className="flex min-h-[300px] items-center justify-center text-sm text-slate-500">
                Loading dashboard...
              </div>
            }
          >
            {children}
          </Suspense>
        </main>

        <footer className="px-7 py-5 text-center text-xs text-muted">
          EcoGrid — Smart Energy Intelligence Research Prototype
        </footer>
      </div>
    </div>
  );
}
