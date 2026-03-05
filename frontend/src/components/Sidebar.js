import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";
import axios from "axios";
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
  MessageSquare,
  Bell,
  LogOut,
  User,
  QrCode,
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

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
  { to: "/feedback", icon: MessageSquare, label: "Feedback" },
  { to: "/qr-generator", icon: QrCode, label: "QR Generator" },
];

export const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await axios.get(`${API}/notifications/unread-count`);
        setUnreadCount(res.data.count);
      } catch (e) {}
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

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

      {/* Admin Info */}
      {user && (
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <div className="w-7 h-7 rounded-sm bg-primary/10 flex items-center justify-center">
            <User className="w-3.5 h-3.5 text-primary" strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-foreground truncate">{user.username}</p>
            <p className="text-[10px] text-muted-foreground uppercase">Admin</p>
          </div>
          {unreadCount > 0 && (
            <div className="w-5 h-5 rounded-full bg-destructive flex items-center justify-center">
              <span className="text-[9px] font-bold text-white">{unreadCount}</span>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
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
              {item.label === "Feedback" && unreadCount > 0 && (
                <span className="ml-auto w-4 h-4 rounded-full bg-destructive flex items-center justify-center text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border space-y-2">
        <button
          data-testid="logout-btn"
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-sm text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors duration-200"
        >
          <LogOut className="w-4 h-4" strokeWidth={2} />
          <span className="font-heading tracking-wide uppercase text-[13px]">Logout</span>
        </button>
        <p className="text-[10px] text-muted-foreground tracking-wide uppercase px-3">
          v2.0.0
        </p>
      </div>
    </aside>
  );
};
