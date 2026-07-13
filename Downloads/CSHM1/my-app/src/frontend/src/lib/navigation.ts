/**
 * Hotel PMS — navigation registry.
 *
 * Single source of truth for the four in-scope modules. Each entry carries
 * the route path, label, and lucide icon. No role-gating — this app has a
 * single user type. Both the router and the sidebar consume this list.
 */

import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  Receipt,
  Settings,
  UserPlus,
} from "lucide-react";
import type { ComponentType } from "react";

export interface NavItem {
  /** Router path. */
  to: string;
  /** Display label. */
  label: string;
  /** lucide-react icon component. */
  icon: ComponentType<{ className?: string }>;
}

/**
 * The in-scope modules for this build. The sidebar and bottom nav render
 * these; the router maps each path to its page component. Order follows the
 * front-office workflow: dashboard → check-in → checkout → POS → settings.
 */
export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/check-in", label: "Check-in", icon: UserPlus },
  { to: "/checkout", label: "Checkout", icon: CreditCard },
  { to: "/pos", label: "POS", icon: Receipt },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
];
