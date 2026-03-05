import { useNavigate } from "react-router-dom";
import { Zap, Shield, User, ArrowRight, Dumbbell, BarChart3, Users, Flame, Target, MessageSquare, CalendarDays, ScanLine, QrCode } from "lucide-react";

const GYM_BG = "https://images.unsplash.com/photo-1770513649465-2c60c8039806?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwyfHxwZXJzb24lMjB3ZWlnaHRsaWZ0aW5nJTIwZ3ltJTIwZGFya3xlbnwwfHx8fDE3NzI3MzYzMTJ8MA&ixlib=rb-4.1.0&q=85";

export default function ModuleSelectPage() {
  const navigate = useNavigate();

  return (
    <div data-testid="module-select-page" className="min-h-screen relative overflow-hidden">
      {/* Background image */}
      <div className="fixed inset-0">
        <img src={GYM_BG} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/90" />
      </div>

      {/* Animated grid lines */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[15%] left-[20%] w-[500px] h-[500px] bg-primary/[0.04] rounded-full blur-[120px] crystal-orb" />
        <div className="absolute bottom-[10%] right-[15%] w-[400px] h-[400px] bg-emerald-500/[0.04] rounded-full blur-[100px] crystal-orb-2" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-6">
        {/* Logo & Title */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-cyan-400 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary/30 animate-glow-pulse">
              <Dumbbell className="w-12 h-12 text-white" strokeWidth={2} />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-400 rounded-full flex items-center justify-center shadow-lg animate-bounce">
              <Zap className="w-3 h-3 text-white" strokeWidth={3} />
            </div>
          </div>
          <h1 className="font-heading text-6xl sm:text-7xl font-black tracking-tighter uppercase text-white drop-shadow-lg">
            IronForge
          </h1>
          <p className="text-[12px] font-bold tracking-[0.4em] uppercase text-primary/70 mt-3">
            Gym Management System
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-primary to-emerald-400 rounded-full mx-auto mt-4" />
        </div>

        {/* Module Selection */}
        <div className="w-full max-w-3xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <p className="text-center text-[10px] font-bold tracking-[0.25em] uppercase text-white/40 mb-6">
            Select Your Module
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Admin Module */}
            <button
              data-testid="select-admin-module"
              onClick={() => navigate("/login")}
              className="group relative rounded-2xl p-8 text-left transition-all duration-500 hover:scale-[1.02] overflow-hidden"
              style={{ background: 'linear-gradient(135deg, rgba(15,23,42,0.8) 0%, rgba(15,23,42,0.5) 100%)', backdropFilter: 'blur(20px)', border: '1px solid rgba(56,189,248,0.1)' }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-cyan-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center ring-1 ring-primary/20 group-hover:ring-primary/40 group-hover:shadow-[0_0_20px_rgba(56,189,248,0.15)] transition-all duration-300">
                    <Shield className="w-8 h-8 text-primary" strokeWidth={1.5} />
                  </div>
                  <ArrowRight className="w-5 h-5 text-white/30 group-hover:text-primary group-hover:translate-x-2 transition-all duration-300" />
                </div>
                <h2 className="font-heading text-3xl font-black tracking-tight uppercase text-white mb-2">
                  Admin Module
                </h2>
                <p className="text-sm text-white/50 mb-6">
                  Manage gym operations, members, and analytics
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
                    <div key={i} className="flex items-center gap-1.5 text-[10px] text-white/40 group-hover:text-white/60 transition-colors">
                      <item.icon className="w-3 h-3 text-primary/50" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 pt-4 border-t border-white/5">
                  <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-primary/40 flex items-center gap-1.5">
                    <Shield className="w-3 h-3" /> Requires Login
                  </span>
                </div>
              </div>
            </button>

            {/* User Module */}
            <button
              data-testid="select-user-module"
              onClick={() => navigate("/user")}
              className="group relative rounded-2xl p-8 text-left transition-all duration-500 hover:scale-[1.02] overflow-hidden"
              style={{ background: 'linear-gradient(135deg, rgba(15,23,42,0.8) 0%, rgba(15,23,42,0.5) 100%)', backdropFilter: 'blur(20px)', border: '1px solid rgba(52,211,153,0.1)' }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />

              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 flex items-center justify-center ring-1 ring-emerald-500/20 group-hover:ring-emerald-500/40 group-hover:shadow-[0_0_20px_rgba(52,211,153,0.15)] transition-all duration-300">
                    <User className="w-8 h-8 text-emerald-400" strokeWidth={1.5} />
                  </div>
                  <ArrowRight className="w-5 h-5 text-white/30 group-hover:text-emerald-400 group-hover:translate-x-2 transition-all duration-300" />
                </div>
                <h2 className="font-heading text-3xl font-black tracking-tight uppercase text-white mb-2">
                  User Module
                </h2>
                <p className="text-sm text-white/50 mb-6">
                  Workouts, calorie tools, QR codes, and feedback
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { icon: Target, label: "Workouts" },
                    { icon: CalendarDays, label: "Classes" },
                    { icon: Flame, label: "Calories" },
                    { icon: MessageSquare, label: "Feedback" },
                    { icon: QrCode, label: "QR Code" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-[10px] text-white/40 group-hover:text-white/60 transition-colors">
                      <item.icon className="w-3 h-3 text-emerald-400/50" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 pt-4 border-t border-white/5">
                  <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-emerald-400/40 flex items-center gap-1.5">
                    <User className="w-3 h-3" /> Open Access
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-[9px] text-white/20 tracking-wider uppercase mt-10 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          IronForge Gym Management v2.0
        </p>
      </div>
    </div>
  );
}
