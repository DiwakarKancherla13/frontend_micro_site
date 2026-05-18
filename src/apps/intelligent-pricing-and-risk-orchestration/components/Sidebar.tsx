import { Link, useLocation } from "react-router-dom";
import { cn } from "@/apps/intelligent-pricing-and-risk-orchestration/lib/utils";
import { useAuth } from "@/apps/intelligent-pricing-and-risk-orchestration/hooks/useAuth";
import { Button } from "@/apps/intelligent-pricing-and-risk-orchestration/components/ui/button";
import {
  LayoutDashboard, Building2, FileText, Receipt, ClipboardList, Upload, LogOut, Shield,
} from "lucide-react";

const BASE = "/intelligent-pricing-and-risk-orchestration";

const navItems = [
  { path: `${BASE}/dashboard`, label: "Dashboard", icon: LayoutDashboard },
  { path: `${BASE}/dashboard/upload`, label: "File Claim", icon: Upload },
  { path: `${BASE}/dashboard/policies`, label: "My Policies", icon: FileText },
  { path: `${BASE}/dashboard/invoices`, label: "My Invoices", icon: Receipt },
  { path: `${BASE}/dashboard/claims`, label: "My Claims", icon: ClipboardList },
  { path: `${BASE}/dashboard/companies`, label: "Partner Hospitals", icon: Building2 },
];

export function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  return (
    <aside className="w-64 min-h-screen bg-sidebar flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg gradient-accent flex items-center justify-center">
            <Shield className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-sidebar-foreground">PolicyFlow</h1>
            <p className="text-xs text-sidebar-foreground/60">Automation Suite</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-9 h-9 rounded-full bg-sidebar-accent flex items-center justify-center">
            <span className="text-sm font-semibold text-sidebar-foreground">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.name || "User"}</p>
            <p className="text-xs text-sidebar-foreground/60 truncate">{user?.email || ""}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
          onClick={logout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
