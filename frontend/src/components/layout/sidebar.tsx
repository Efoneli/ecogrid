"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Zap, X, FlaskConical } from "lucide-react";

import { NAVIGATION_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({
  open,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64",
          "flex-col bg-sidebar text-white",
          "transition-transform duration-300",
          "lg:translate-x-0",
          open
            ? "translate-x-0"
            : "-translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-6 py-7">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary">
              <Zap size={24} fill="currentColor" />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                EcoGrid
              </h1>

              <p className="text-[10px] uppercase tracking-wider text-emerald-200/60">
                Energy Intelligence
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="lg:hidden"
            aria-label="Close navigation"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-widest text-emerald-200/50">
            Workspace
          </p>

          <div className="space-y-1">
            {NAVIGATION_ITEMS.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg",
                    "px-3 py-3 text-sm font-medium",
                    "transition-colors",
                    active
                      ? "bg-emerald-500/20 text-white"
                      : "text-emerald-50/65 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon
                    size={19}
                    className={
                      active ? "text-emerald-300" : ""
                    }
                  />

                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Research information */}
        <div className="m-4 rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2 text-emerald-300">
            <FlaskConical size={17} />

            <span className="text-xs font-semibold">
              Research Prototype
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-emerald-50/50">
            Smart energy intelligence for sustainable
            urban communities.
          </p>

          <p className="mt-3 text-[10px] text-emerald-50/40">
            EcoGrid v1.0.0
          </p>
        </div>
      </aside>
    </>
  );
}