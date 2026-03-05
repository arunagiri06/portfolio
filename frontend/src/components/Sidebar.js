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
      className="w-[240px] min-h-screen glass-sidebar flex flex-col shrink-0 relative"
    >
      {/* Subtle top glow */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-primary to-cyan-400 rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight uppercase text-foreground leading-none">
              IronForge
            </h1>
            <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-primary/60">
              Gym Management
            </span>
          </div>
        </div>
      </div>

      {/* Admin Info */}
      {user && (
        <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center ring-1 ring-primary/20">
            <User className="w-3.5 h-3.5 text-primary" strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-foreground truncate">{user.username}</p>
            <p className="text-[9px] text-primary/50 uppercase font-semibold tracking-wider">Admin</p>
          </div>
          {unreadCount > 0 && (
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg shadow-red-500/30 pulse-dot">
              <span className="text-[9px] font-bold text-white">{unreadCount}</span>
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}-link`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "nav-active bg-primary/8 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.03]"
              }`}
            >
              <item.icon className={`w-4 h-4 ${isActive ? 'drop-shadow-[0_0_6px_rgba(56,189,248,0.4)]' : ''}`} strokeWidth={2} />
              <span className="font-heading tracking-wide uppercase text-[13px]">
                {item.label}
              </span>
              {item.label === "Feedback" && unreadCount > 0 && (
                <span className="ml-auto w-4 h-4 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/5 space-y-2">
        <button
          data-testid="logout-btn"
          onClick={logout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" strokeWidth={2} />
          <span className="font-heading tracking-wide uppercase text-[13px]">Logout</span>
        </button>
        <p className="text-[9px] text-muted-foreground/50 tracking-wider uppercase px-3">
          v2.0 Crystal
        </p>
      </div>
    </aside>
  );
};
