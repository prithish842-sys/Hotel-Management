/**
 * Hotel PMS sidebar. Renders the four module nav items with emerald accent
 * highlighting for the active route (via React Router's NavLink). On desktop
 * it is a fixed-width aside with a collapse toggle; on mobile it slides in as
 * a Sheet drawer (controlled by `useUIStore.mobileNavOpen`).
 *
 * Pass `variant="sheet"` to render the inner content inside a Sheet body — the
 * desktop aside wrapper is omitted in that mode.
 */

import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import { Hotel } from "lucide-react";
import { NavLink as RouterNavLink, useLocation } from "react-router-dom";

export function Sidebar({
  variant = "desktop",
}: { variant?: "desktop" | "sheet" }) {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);
  const location = useLocation();

  const body = (
    <>
      <BrandHeader collapsed={collapsed && variant === "desktop"} />
      <nav
        className="flex-1 overflow-y-auto px-3 py-4"
        aria-label="Primary navigation"
      >
        <ul className="space-y-1">
          {NAV_ITEMS.map((item, i) => (
            <li key={item.to}>
              <NavLink
                item={item}
                active={isActive(location.pathname, item.to)}
                collapsed={collapsed && variant === "desktop"}
                onClick={() => variant === "sheet" && setMobileNavOpen(false)}
                index={i}
              />
            </li>
          ))}
        </ul>
      </nav>
      <SidebarFooter
        collapsed={collapsed && variant === "desktop"}
        onCollapse={variant === "desktop" ? toggleSidebar : undefined}
      />
    </>
  );

  if (variant === "sheet") {
    return <div className="flex h-full flex-col">{body}</div>;
  }

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen flex-shrink-0 overflow-y-auto border-r border-border bg-sidebar transition-[width] duration-300 lg:flex lg:flex-col",
        collapsed ? "w-16" : "w-60",
      )}
      aria-label="Primary navigation"
    >
      {body}
    </aside>
  );
}

function isActive(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

function BrandHeader({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        "flex h-16 items-center gap-3 border-b border-sidebar-border px-4",
        collapsed && "justify-center px-0",
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card">
        <Hotel className="h-5 w-5 text-foreground" />
      </span>
      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold tracking-[0.18em] text-sidebar-foreground">
            HOTEL PMS
          </p>
          <p className="eyebrow text-[0.625rem] text-sidebar-foreground/60">
            Front Office
          </p>
        </div>
      )}
    </div>
  );
}

function NavLink({
  item,
  active,
  collapsed,
  onClick,
  index,
}: {
  item: (typeof NAV_ITEMS)[number];
  active: boolean;
  collapsed: boolean;
  onClick?: () => void;
  index: number;
}) {
  const Icon = item.icon;
  return (
    <RouterNavLink
      to={item.to}
      onClick={onClick}
      className={cn(
        "group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-smooth",
        collapsed && "justify-center px-0",
        active
          ? "bg-success/10 text-success border border-success/30"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground border border-transparent",
      )}
      title={collapsed ? item.label : undefined}
      data-ocid={`sidebar.nav_link.${index}`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </RouterNavLink>
  );
}

function SidebarFooter({
  collapsed,
  onCollapse,
}: {
  collapsed: boolean;
  onCollapse?: () => void;
}) {
  return (
    <div className="border-t border-sidebar-border px-3 py-3">
      {onCollapse && (
        <button
          type="button"
          onClick={onCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-sidebar-foreground/60 transition-smooth hover:bg-sidebar-accent hover:text-sidebar-foreground",
            collapsed && "justify-center",
          )}
          data-ocid="sidebar.collapse_button"
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-transform",
              collapsed && "rotate-180",
            )}
          />
          {!collapsed && <span>Collapse</span>}
        </button>
      )}
    </div>
  );
}

function ChevronLeft({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Collapse sidebar"
    >
      <title>Collapse sidebar</title>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}
