/**
 * Hotel PMS top bar. Shows the hotel wordmark, the signed-in user's name,
 * a dark/light theme toggle, a logout button, and a mobile menu trigger that
 * opens the sidebar Sheet drawer. No staff avatar or role badge — this app
 * has a single user type.
 */

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth";
import { useUIStore } from "@/store/ui-store";
import { LogOut, Menu, Moon, Sun } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function TopNav() {
  const { user, logout } = useAuth();
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);
  const navigate = useNavigate();

  const userName = user?.name?.trim() || "Staff";
  const initials = userName.slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-card px-4 shadow-subtle sm:px-6">
      {/* Mobile sidebar trigger */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open navigation menu"
        data-ocid="topnav.menu_button"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* Hotel wordmark */}
      <button
        type="button"
        onClick={() => navigate("/dashboard")}
        className="group flex min-w-0 items-center gap-3"
        data-ocid="topnav.wordmark_link"
      >
        <span className="truncate font-display text-base font-semibold tracking-[0.18em] text-foreground">
          HOTEL PMS
        </span>
      </button>

      <Separator orientation="vertical" className="hidden h-6 md:block" />

      <span className="hidden eyebrow text-sidebar-foreground/60 md:inline">
        Front Office
      </span>

      <div className="ml-auto flex items-center gap-2">
        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          data-ocid="topnav.theme_toggle"
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>

        {/* User chip */}
        <div className="hidden items-center gap-2.5 sm:flex">
          <Avatar className="h-8 w-8 border border-border">
            <AvatarFallback className="bg-muted font-display text-xs font-semibold text-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium text-foreground">
              {userName}
            </p>
          </div>
        </div>

        <Separator orientation="vertical" className="hidden h-6 sm:block" />

        {/* Logout */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="gap-2 text-muted-foreground hover:text-foreground"
          data-ocid="topnav.logout_button"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
