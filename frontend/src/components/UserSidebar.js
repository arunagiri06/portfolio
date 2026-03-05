import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Zap,
  Flame,
  MessageSquare,
  Target,
  CalendarDays,
  ArrowLeft,
  User,
  QrCode,
  UserCircle,
} from "lucide-react";

const navItems = [
  { to: "/user/workouts", icon: Target, label: "Workouts" },
  { to: "/user/classes", icon: CalendarDays, label: "Classes" },
  { to: "/user/calories", icon: Flame, label: "Calories" },
  { to: "/user/feedback", icon: MessageSquare, label: "Feedback" },
  { to: "/user/qr-code", icon: QrCode, label: "My QR Code" },
  { to: "/user/portal", icon: UserCircle, label: "My Portal" },
];

export const UserSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside
      data-testid="user-sidebar-nav"
      className="w-[240px] min-h-screen glass-sidebar flex flex-col shrink-0 relative"
    >
      {/* Subtle top glow - emerald for user */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent" />

      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight uppercase text-foreground leading-none">
              IronForge
            </h1>
            <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-emerald-400/60">
              User Portal
            </span>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center ring-1 ring-emerald-500/20">
          <User className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-foreground truncate">Member</p>
          <p className="text-[9px] text-emerald-400/50 uppercase font-semibold tracking-wider">Open Access</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              data-testid={`user-nav-${item.label.toLowerCase()}-link`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-400"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.03]"
              }`}
            >
              <item.icon className={`w-4 h-4 ${isActive ? 'drop-shadow-[0_0_6px_rgba(52,211,153,0.4)]' : ''}`} strokeWidth={2} />
              <span className="font-heading tracking-wide uppercase text-[13px]">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/5 space-y-2">
        <button
          data-testid="back-to-home-btn"
          onClick={() => navigate("/")}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.03] transition-all duration-200"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2} />
          <span className="font-heading tracking-wide uppercase text-[13px]">Back to Home</span>
        </button>
        <p className="text-[9px] text-muted-foreground/50 tracking-wider uppercase px-3">
          v2.0 Crystal
        </p>
      </div>
    </aside>
  );
};
