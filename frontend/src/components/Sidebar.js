import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  CalendarDays,
  CreditCard,
  ClipboardList,
  Zap,
  ScanLine,
  Flame,
  BarChart3,
  Target,
} from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/members", icon: Users, label: "Members" },
  { to: "/attendance", icon: ScanLine, label: "Attendance" },
  { to: "/trainers", icon: Dumbbell, label: "Trainers" },
  { to: "/workouts", icon: Target, label: "Workouts" },
  { to: "/classes", icon: CalendarDays, label: "Classes" },
  { to: "/plans", icon: ClipboardList, label: "Plans" },
  { to: "/payments", icon: CreditCard, label: "Payments" },
  { to: "/calories", icon: Flame, label: "Calories" },
  { to: "/reports", icon: BarChart3, label: "Reports" },
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <aside
      data-testid="sidebar-nav"
      className="w-[240px] min-h-screen bg-card border-r border-border flex flex-col shrink-0"
    >
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center">
            <Zap className="w-5 h-5 text-primary-foreground" strokeWidth={2} />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight uppercase text-foreground leading-none">
              IronForge
            </h1>
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
              Gym Management
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              data-testid={`nav-${item.label.toLowerCase()}-link`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-colors duration-200 ${
                isActive
                  ? "bg-primary/10 text-primary border-r-2 border-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <item.icon className="w-4 h-4" strokeWidth={2} />
              <span className="font-heading tracking-wide uppercase text-[13px]">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <p className="text-[10px] text-muted-foreground tracking-wide uppercase">
          v1.0.0
        </p>
      </div>
    </aside>
  );
};
