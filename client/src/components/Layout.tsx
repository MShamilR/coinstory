import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Plus,
  Package,
  DollarSign,
  // BarChart3,
  // FileText,
  // Printer,
  Menu,
  X,
  Activity,
  Users,
  LogOut,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "New Order", href: "/orders/new", icon: Plus },
  { name: "Orders", href: "/orders", icon: Package },
  { name: "Costs", href: "/costs", icon: DollarSign },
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
          "fixed inset-y-0 left-0 z-50 w-64 sm:w-72 transform bg-gradient-glass backdrop-blur-glass border-r border-white/10 transition-smooth md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo/Header */}
          <div className="flex h-16 sm:h-20 items-center justify-between px-4 sm:px-6 border-b border-white/10 bg-gradient-hero">
            <div className="flex items-center gap-2 sm:gap-3">
              <img
                src="/logo.png"
                alt="Living Kitchen [Development]"
                className="h-8 sm:h-12 w-auto"
              />
              <div>
                <h1 className="text-sm sm:text-lg font-bold text-white">
                  LIVING KITCHEN
                </h1>
                <p className="text-xs text-white/70">Admin Portal</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-white hover:bg-white/10"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-3 sm:p-6">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-2 sm:gap-3 rounded-xl px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium transition-smooth group",
                    isActive
                      ? "bg-gradient-primary text-white shadow-glow"
                      : "text-brand-dark hover:bg-white/50 hover:text-brand-dark hover:shadow-card"
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon
                    className={cn(
                      "h-4 w-4 sm:h-5 sm:w-5 transition-smooth",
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
          <div className="p-3 sm:p-6 border-t border-white/10">
            {/* User Profile Section */}
            <div className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-3 mb-3 sm:mb-4 border border-white/20 shadow-card">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative">
                  <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-gradient-to-br from-brand-gold to-brand-dark flex items-center justify-center shadow-lg">
                    <User className="h-3 w-3 sm:h-5 sm:w-5 text-white" />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 sm:-bottom-1 sm:-right-1 h-2 w-2 sm:h-3 sm:w-3 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-brand-dark truncate">
                    {user?.email}
                  </p>
                  <p className="text-xs text-brand-dark/60 capitalize">
                    {user?.role}
                  </p>
                </div>
              </div>

              {/* Sign Out Button - Integrated within the profile card */}
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="w-full mt-2 sm:mt-3 justify-start gap-2 sm:gap-3 text-xs sm:text-sm text-brand-dark/80 hover:bg-gradient-to-r hover:from-red-50 hover:to-orange-50 hover:text-red-700 transition-all duration-200 group border-2 border-brand-dark/20 hover:border-red-400 rounded-lg h-8 sm:h-10 shadow-sm hover:shadow-md"
              >
                <LogOut className="h-3 w-3 sm:h-4 sm:w-4 group-hover:rotate-12 transition-transform duration-200" />
                Sign Out
              </Button>
            </div>

            {/* Footer */}
            <div className="mt-1 sm:mt-1 pt-1 sm:pt-1 border-t border-white/10">
              <div className="text-center flex flex-row items-center justify-between">
                <div className="flex items-center justify-center gap-1 sm:gap-2">
                  <img
                    src="/logo.png"
                    alt="Living Kitchen"
                    className="h-4 sm:h-6 w-auto opacity-80 object-contain"
                  />
                  <p className="text-xs font-medium text-brand-dark/80">
                    Living Kitchen
                  </p>
                </div>
                <p className="text-xs text-brand-dark/50">
                  v1.0 • Admin Portal
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="sm:md:ml-64 md:ml-72">
        {/* Top header for mobile */}
        <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/10 bg-gradient-glass backdrop-blur-glass px-3 md:hidden">
          <Button
            variant="glass"
            size="sm"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Living Kitchen" className="h-8 w-auto" />
            <h1 className="text-base font-semibold text-brand-dark">
              Living Kitchen
            </h1>
          </div>
        </div>

        {/* Page content */}
        <main className="min-h-screen bg-white p-3 sm:p-4 md:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
