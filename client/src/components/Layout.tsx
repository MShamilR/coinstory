import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Plus,
  Package,
  // BarChart3,
  // FileText,
  // Printer,
  Menu,
  X,
  Activity,
  Users,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "New Order", href: "/orders/new", icon: Plus },
  { name: "Orders", href: "/orders", icon: Package },
  { name: "Activity Logs", href: "/activity-logs", icon: Activity },
  { name: "User Management", href: "/user-management", icon: Users },
  // { name: "Analytics", href: "/analytics", icon: BarChart3 },
  // { name: "Exports", href: "/exports", icon: FileText },
  // { name: "Printer", href: "/printer", icon: Printer },
];

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { logout, user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 transform bg-gradient-glass backdrop-blur-glass border-r border-white/10 transition-smooth md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo/Header */}
          <div className="flex h-20 items-center justify-between px-6 border-b border-white/10 bg-gradient-hero">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Living Kitchen"
                className="h-12 w-auto"
              />
              <div>
                <h1 className="text-lg font-bold text-white">LIVING KITCHEN</h1>
                <p className="text-xs text-white/70">Admin Portal</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-white hover:bg-white/10"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-6">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-smooth group",
                    isActive
                      ? "bg-gradient-primary text-white shadow-glow"
                      : "text-brand-dark hover:bg-white/50 hover:text-brand-dark hover:shadow-card"
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 transition-smooth",
                      isActive
                        ? "text-white"
                        : "text-brand-gold group-hover:text-brand-dark"
                    )}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User info and logout */}
          <div className="p-6 border-t border-white/10 space-y-4">
            <div className="text-xs text-brand-dark/60">
              <p className="font-medium">{user?.email}</p>
              <p className="text-brand-dark/40">{user?.role}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="w-full justify-start gap-3 text-brand-dark hover:bg-red-500/10 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
            <div className="text-xs text-brand-dark/60 text-center pt-2">
              <p className="font-medium">Living Kitchen</p>
              <p>v1.0 • Admin Portal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="md:ml-72">
        {/* Top header for mobile */}
        <div className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-white/10 bg-gradient-glass backdrop-blur-glass px-4 md:hidden">
          <Button
            variant="glass"
            size="sm"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="Living Kitchen"
              className="h-12 w-auto"
            />
            <h1 className="text-lg font-semibold text-brand-dark">
              Living Kitchen
            </h1>
          </div>
        </div>

        {/* Page content */}
        <main className="min-h-screen bg-gradient-to-br from-background via-brand-light/20 to-background p-6 md:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
