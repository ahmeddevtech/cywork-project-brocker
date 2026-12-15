"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "./icons";

type Route = { href: string; label: string; icon: IconName; title: string; description: string };

export const ROUTES: Route[] = [
  {
    href: "/",
    label: "Overview",
    icon: "grid",
    title: "Overview",
    description: "Live smart home state, LED controls, and RFID door status at a glance.",
  },
  {
    href: "/security",
    label: "Security & RFID",
    icon: "shield",
    title: "Security & RFID",
    description: "RFID access control logic and hardware alarm scenarios.",
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const route = ROUTES.find((r) => r.href === pathname) ?? ROUTES[0];

  const closeDrawer = () => setDrawerOpen(false);

  // Close the drawer on Escape (links close it on click).
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className="app-shell">
      <div className="app-backdrop" data-open={drawerOpen} onClick={closeDrawer} aria-hidden="true" />

      <aside id="sidebar" className="app-sidebar" data-open={drawerOpen} aria-label="Main navigation">
        <div className="flex items-center justify-between gap-2 px-1">
          <Link href="/" className="flex items-center gap-3" onClick={closeDrawer}>
            <span className="icon-tile">
              <Icon name="chip" />
            </span>
            <span className="flex flex-col">
              <span className="text-title-md">AetherHome</span>
              <span className="text-label-sm text-on-surface-variant">Smart Home Simulator</span>
            </span>
          </Link>
          <button
            type="button"
            className="btn lg:hidden"
            data-variant="ghost"
            data-size="icon"
            onClick={closeDrawer}
            aria-label="Close navigation"
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="stack gap-1">
          {ROUTES.map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="nav-link"
              onClick={closeDrawer}
              aria-current={r.href === pathname ? "page" : undefined}
            >
              <Icon name={r.icon} />
              {r.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto rounded-md border border-outline-variant bg-surface-container-low p-gutter-md">
          <p className="text-label-sm">Hardware Stack</p>
          <p className="text-mono-sm mt-1 text-on-surface-variant">
            Arduino · Python · <span className="text-primary">JSON Server</span>
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="app-header">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="btn lg:hidden"
              data-variant="ghost"
              data-size="icon"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              aria-expanded={drawerOpen}
              aria-controls="sidebar"
            >
              <Icon name="menu" />
            </button>
            <div className="min-w-0">
              <h1 className="text-headline-md md:text-headline-lg">{route.title}</h1>
              <p className="text-body-sm truncate text-on-surface-variant">{route.description}</p>
            </div>
          </div>
          <div className="cluster">
            <span className="pill" data-tone="primary">
              <span className="status-dot" data-live="true" />
              Live Dashboard Mode
            </span>
            <span className="pill" data-tone="warning">
              <Icon name="plug" className="size-3" />
              Arduino: Disconnected (Preview)
            </span>
          </div>
        </header>

        <main className="page-container">{children}</main>
      </div>
    </div>
  );
}
