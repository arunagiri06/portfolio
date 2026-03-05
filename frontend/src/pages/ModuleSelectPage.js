import { useNavigate } from "react-router-dom";
import { Zap, Shield, User, ArrowRight, Dumbbell, BarChart3, Users, Flame, Target, MessageSquare, CalendarDays, ScanLine } from "lucide-react";

export default function ModuleSelectPage() {
  const navigate = useNavigate();

  return (
    <div data-testid="module-select-page" className="min-h-screen relative overflow-hidden flex items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, hsl(220, 25%, 5%) 0%, hsl(220, 20%, 8%) 50%, hsl(220, 25%, 5%) 100%)' }}>
      {/* Crystal orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[15%] left-[20%] w-[500px] h-[500px] bg-primary/[0.05] rounded-full blur-[120px] crystal-orb" />
        <div className="absolute bottom-[10%] right-[15%] w-[400px] h-[400px] bg-violet-500/[0.04] rounded-full blur-[100px] crystal-orb-2" />
        <div className="absolute top-[50%] left-[60%] w-[350px] h-[350px] bg-emerald-500/[0.03] rounded-full blur-[90px] crystal-orb-3" />
      </div>

      <div className="relative z-10 w-full max-w-4xl space-y-10">
        {/* Logo */}
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-cyan-400 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-2xl shadow-primary/25">
            <Zap className="w-11 h-11 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="font-heading text-5xl sm:text-6xl font-black tracking-tighter uppercase text-foreground">
            IronForge
          </h1>
          <p className="text-[11px] font-bold tracking-[0.35em] uppercase text-primary/50 mt-2">
            Gym Management System
          </p>
        </div>

        {/* Module Selection */}
        <div className="text-center animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground mb-6">
            Select Module
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Admin Module */}
            <button
              data-testid="select-admin-module"
              onClick={() => navigate("/login")}
              className="group glass-dark rounded-2xl p-8 text-left transition-all duration-300 hover:border-primary/30 hover:shadow-[0_0_30px_rgba(56,189,248,0.1)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-start justify-between mb-5">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center ring-1 ring-primary/20 group-hover:ring-primary/40 transition-all">
                  <Shield className="w-7 h-7 text-primary" strokeWidth={2} />
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
              <h2 className="font-heading text-2xl font-bold tracking-tight uppercase text-foreground mb-2">
                Admin Module
              </h2>
              <p className="text-xs text-muted-foreground mb-5">
                Manage gym operations, members, trainers, and financials
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: BarChart3, label: "Dashboard" },
                  { icon: Users, label: "Members" },
                  { icon: ScanLine, label: "Attendance" },
                  { icon: Dumbbell, label: "Trainers" },
                  { icon: CalendarDays, label: "Plans" },
                  { icon: BarChart3, label: "Reports" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[10px] text-muted-foreground/70">
                    <item.icon className="w-3 h-3 text-primary/50" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-white/5">
                <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-primary/40">
                  Requires Login
                </span>
              </div>
            </button>

            {/* User Module */}
            <button
              data-testid="select-user-module"
              onClick={() => navigate("/user")}
              className="group glass-dark rounded-2xl p-8 text-left transition-all duration-300 hover:border-emerald-400/30 hover:shadow-[0_0_30px_rgba(52,211,153,0.1)] relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex items-start justify-between mb-5">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center ring-1 ring-emerald-500/20 group-hover:ring-emerald-500/40 transition-all">
                  <User className="w-7 h-7 text-emerald-400" strokeWidth={2} />
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h2 className="font-heading text-2xl font-bold tracking-tight uppercase text-foreground mb-2">
                User Module
              </h2>
              <p className="text-xs text-muted-foreground mb-5">
                Access workouts, classes, calorie tools, and submit feedback
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: Flame, label: "Calories" },
                  { icon: MessageSquare, label: "Feedback" },
                  { icon: Target, label: "Workouts" },
                  { icon: CalendarDays, label: "Classes" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[10px] text-muted-foreground/70">
                    <item.icon className="w-3 h-3 text-emerald-400/50" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-white/5">
                <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-emerald-400/40">
                  Open Access
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
