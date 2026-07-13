/**
 * Mobile bottom navigation. Shows the four module nav items so users have
 * one-tap access on small screens. Hidden on desktop where the sidebar is
 * always visible.
 */

import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "react-router-dom";

export function BottomNav() {
  const location = useLocation();

  if (NAV_ITEMS.length === 0) return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around",
        "border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden",
      )}
    >
      {NAV_ITEMS.map((item, i) => {
        const Icon = item.icon;
        const active =
          location.pathname === item.to ||
          location.pathname.startsWith(`${item.to}/`);
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-2 text-[10px] transition-smooth",
              active
                ? "text-success"
                : "text-muted-foreground hover:text-foreground",
            )}
            data-ocid={`bottomnav.nav_link.${i}`}
          >
            <Icon className="h-5 w-5" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
