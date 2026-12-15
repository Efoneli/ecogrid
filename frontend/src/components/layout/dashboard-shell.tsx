"use client";

import { useState } from "react";

import { Sidebar } from "./sidebar";
import { Header } from "./header";

export function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-w-0 lg:ml-64">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto max-w-[1800px] p-4 md:p-7">
          {children}
        </main>

        <footer className="px-7 py-5 text-center text-xs text-muted">
          EcoGrid — Smart Energy Intelligence
          Research Prototype
        </footer>
      </div>
    </div>
  );
}