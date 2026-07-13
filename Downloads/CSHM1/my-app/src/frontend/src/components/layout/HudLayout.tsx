/**
 * Hotel PMS app shell — sidebar + top bar frame that wraps every
 * authenticated page. The main content area renders React Router's <Outlet />.
 *
 * On desktop the sidebar is a fixed aside; on mobile it slides in as a Sheet
 * drawer driven by `useUIStore.mobileNavOpen`. A slim bottom nav gives mobile
 * users one-tap access to the four modules.
 */

import { BottomNav } from "@/components/layout/BottomNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useUIStore } from "@/store/ui-store";
import { AnimatePresence } from "motion/react";
import { Outlet, useLocation } from "react-router-dom";

export function HotelLayout() {
  const location = useLocation();
  const mobileNavOpen = useUIStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      <Sidebar />
      <main className="relative h-screen flex-1 overflow-y-auto bg-background pb-20 lg:pb-0">
        <TopNav />
        <AnimatePresence mode="wait">
          <div key={location.pathname} className="min-h-full">
            <Outlet />
          </div>
        </AnimatePresence>
      </main>
      <BottomNav />

      {/* Mobile sidebar drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent
          side="left"
          className="w-72 border-r border-sidebar-border bg-sidebar p-0"
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Sidebar variant="sheet" />
        </SheetContent>
      </Sheet>
    </div>
  );
}
