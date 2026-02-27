import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Building2,
  Cross,
  FileBarChart2,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface NavItem {
  id: Page;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "hospitals", label: "Hospitals", icon: Building2, adminOnly: true },
  { id: "recipients", label: "Recipients", icon: Users, adminOnly: true },
  {
    id: "daily-report",
    label: "Daily Report",
    icon: FileBarChart2,
    adminOnly: true,
  },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  isAdmin: boolean;
}

export function Sidebar({ currentPage, onNavigate, isAdmin }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { login, clear, identity, isLoggingIn, isInitializing } =
    useInternetIdentity();

  const isLoggedIn = !!identity && !identity.getPrincipal().isAnonymous();

  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const NavContent = () => (
    <>
      {/* Logo area */}
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-sidebar-primary/20">
          <Cross className="w-5 h-5 text-sidebar-primary" />
        </div>
        <div>
          <p className="font-display font-semibold text-sidebar-foreground text-[15px] leading-tight">
            FoodCare
          </p>
          <p className="text-[10px] text-sidebar-foreground/50 uppercase tracking-widest">
            Donation Tracker
          </p>
        </div>
      </div>

      <div className="mx-4 h-px bg-sidebar-border/50 mb-4" />

      {/* Navigation */}
      <nav className="flex flex-col gap-1 px-3 flex-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentPage === item.id ||
            (item.id === "hospitals" && currentPage === "food-distribution");
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setMobileOpen(false);
              }}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 text-left w-full",
                isActive
                  ? "bg-sidebar-primary/25 text-sidebar-primary shadow-xs"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon
                className={cn(
                  "w-4 h-4 flex-shrink-0",
                  isActive ? "text-sidebar-primary" : "opacity-70",
                )}
              />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Login / Logout */}
      <div className="mx-3 mb-3 mt-2">
        {isInitializing || isLoggingIn ? (
          <div className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-sm text-sidebar-foreground/60">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{isInitializing ? "Loading…" : "Signing in…"}</span>
          </div>
        ) : isLoggedIn ? (
          <div className="space-y-1.5">
            {isAdmin && (
              <div className="px-3 py-1.5 rounded-md bg-sidebar-primary/10 text-sidebar-primary text-[11px] font-semibold uppercase tracking-wider text-center">
                Admin
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={clear}
              className="w-full flex items-center gap-2 text-sidebar-foreground border-sidebar-border/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-xs h-8"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={login}
            className="w-full flex items-center gap-2 text-sidebar-foreground border-sidebar-border/60 hover:bg-sidebar-primary/10 hover:text-sidebar-primary hover:border-sidebar-primary/40 text-xs h-8 transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            Admin Login
          </Button>
        )}
      </div>

      {/* Bottom badge */}
      <div className="mx-4 mb-5">
        <div className="rounded-lg bg-sidebar-accent/60 px-4 py-3">
          <p className="text-[11px] text-sidebar-foreground/60 leading-relaxed">
            Helping ensure every patient receives nutritious meals daily.
          </p>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="no-print md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-sidebar border-b border-sidebar-border/30 shadow-sm">
        <div className="flex items-center gap-2">
          <Cross className="w-5 h-5 text-sidebar-primary" />
          <span className="font-display font-semibold text-sidebar-foreground text-[15px]">
            FoodCare
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-sidebar-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </Button>
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setMobileOpen(false)}
          role="button"
          tabIndex={-1}
          aria-label="Close menu"
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={cn(
          "no-print fixed top-0 left-0 bottom-0 z-40 w-64 flex flex-col bg-sidebar transition-transform duration-200 md:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <NavContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="no-print hidden md:flex flex-col w-60 flex-shrink-0 bg-sidebar min-h-screen sticky top-0 h-screen">
        <NavContent />
      </aside>
    </>
  );
}
