import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Home,
  Library,
  Menu,
  RefreshCw,
  ScanLine,
  Sparkles,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", icon: Home, to: "/" },
  { label: "My Classroom", icon: GraduationCap, to: "/" },
  { label: "Assignments", icon: BookOpen, to: "/" },
  { label: "Exams", icon: CalendarCheck, to: "/", active: true },
  { label: "My Library", icon: Library, to: "/" },
] as const;

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary-foreground" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5l6 14M14 5l4 9M20 5l-4 9" />
        </svg>
      </div>
      <span className="font-display text-xl font-bold tracking-tight">VedaAI</span>
    </div>
  );
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6 pb-8">
        <Logo />
      </div>

      <div className="px-4">
        <button className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-[0_10px_24px_-8px_var(--orange)] ring-1 ring-orange/60 transition-transform hover:scale-[1.02]">
          <Sparkles className="h-4 w-4" />
          AI Teacher&apos;s Toolkit
        </button>
      </div>

      <nav className="mt-8 flex flex-col gap-1 px-4">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
              "active" in item && item.active && "bg-secondary font-semibold text-foreground",
            )}
          >
            <item.icon className="h-4.5 w-4.5 shrink-0" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-secondary p-4">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-success-soft">
            <GraduationCap className="h-5 w-5 text-success" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Delhi Public School</p>
            <p className="truncate text-xs text-muted-foreground">Library Open On</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function TopBar({ onMenu, breadcrumb }: { onMenu: () => void; breadcrumb: string }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur sm:px-6">
      <button
        onClick={onMenu}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-secondary lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>
      <button
        onClick={() => navigate({ to: "/" })}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-secondary"
        aria-label="Go back"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        <ScanLine className="h-4 w-4 shrink-0" />
        <span className="truncate font-medium">{breadcrumb}</span>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
        <button className="relative grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-secondary" aria-label="Rescan">
          <RefreshCw className="h-4.5 w-4.5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-orange" />
        </button>
        <button className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-secondary" aria-label="Notifications">
          <Bell className="h-4.5 w-4.5" />
        </button>
        <button className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 hover:bg-secondary">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            MW
          </span>
          <span className="hidden text-sm font-semibold sm:block">Matthew Waring</span>
          <svg viewBox="0 0 24 24" className="hidden h-4 w-4 text-muted-foreground sm:block" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
    </header>
  );
}

export function AppShell({ breadcrumb, children }: { breadcrumb: string; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useRouterState({ select: (s) => s.location.pathname }); // re-render on nav

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:block">
        <SidebarNav />
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-card shadow-2xl">
            <button
              onClick={() => setMenuOpen(false)}
              className="absolute top-5 right-4 grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-secondary"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarNav onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <TopBar onMenu={() => setMenuOpen(true)} breadcrumb={breadcrumb} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
