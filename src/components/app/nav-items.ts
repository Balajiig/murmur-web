import {
  CalendarDaysIcon,
  ChartColumnIcon,
  LayoutDashboardIcon,
  MessageCircleIcon,
  PenLineIcon,
  PlugIcon,
  SettingsIcon,
  WorkflowIcon,
} from "lucide-react";

export const navItems = [
  { label: "Overview", href: "/app", icon: LayoutDashboardIcon },
  { label: "Calendar", href: "/app/calendar", icon: CalendarDaysIcon },
  { label: "Compose", href: "/app/compose", icon: PenLineIcon },
  { label: "GTM flows", href: "/app/flows", icon: WorkflowIcon },
  { label: "Analytics", href: "/app/analytics", icon: ChartColumnIcon },
  { label: "Auto-comments", href: "/app/comments", icon: MessageCircleIcon },
  { label: "Connections", href: "/app/connections", icon: PlugIcon },
  { label: "Settings", href: "/app/settings", icon: SettingsIcon },
];

/** Overview matches only itself. Other items also cover their sub-pages. */
export function isActive(href: string, pathname: string | null): boolean {
  if (pathname === href) return true;
  return href !== "/app" && Boolean(pathname?.startsWith(`${href}/`));
}
