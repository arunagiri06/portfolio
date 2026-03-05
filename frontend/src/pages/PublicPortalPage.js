import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Zap, Dumbbell, CalendarDays, ClipboardList, Clock, Users, Target, Search, Flame, MessageSquare, Check, CreditCard, BarChart3, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PublicPortalPage() {
  const [workouts, setWorkouts] = useState([]);
  const [classes, setClasses] = useState([]);
  const [plans, setPlans] = useState([]);
  const [tab, setTab] = useState("workouts");
  const [search, setSearch] = useState("");
  const [loadingPlan, setLoadingPlan] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/public/workouts`),
      axios.get(`${API}/public/classes`),
      axios.get(`${API}/public/plans`),
    ]).then(([w, c, p]) => {
      setWorkouts(w.data);
      setClasses(c.data);
      setPlans(p.data);
    }).catch(() => {});
  }, []);

  const handlePayNow = async (plan) => {
    setLoadingPlan(plan.id);
    try {
      const origin = window.location.origin;
      const res = await axios.post(`${API}/stripe/checkout`, { plan_id: plan.id, origin_url: origin });
      if (res.data.url) {
        window.location.href = res.data.url;
      }
    } catch (err) {
      const msg = err.response?.data?.detail || "Payment initiation failed. Please try again.";
      toast.error(msg);
    } finally {
      setLoadingPlan(null);
    }
  };

  const diffColor = (d) => d === "beginner" ? "bg-emerald-100 text-emerald-700" : d === "intermediate" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700";
  const typeColor = (t) => {
    const map = { Strength: "bg-sky-100 text-sky-700", Cardio: "bg-red-100 text-red-700", CrossFit: "bg-amber-100 text-amber-700", Yoga: "bg-emerald-100 text-emerald-700" };
    return map[t] || "bg-slate-100 text-slate-700";
  };

  return (
    <div data-testid="public-portal" className="min-h-screen crystal-light-bg relative overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[10%] left-[10%] w-[400px] h-[400px] bg-sky-300/15 rounded-full blur-[100px] crystal-orb" />
        <div className="absolute bottom-[10%] right-[15%] w-[350px] h-[350px] bg-violet-300/10 rounded-full blur-[90px] crystal-orb-2" />
        <div className="absolute top-[60%] left-[50%] w-[300px] h-[300px] bg-emerald-300/10 rounded-full blur-[80px] crystal-orb-3" />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-slate-200/50" style={{ background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 animate-slide-right">
            <div className="w-9 h-9 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
              <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-heading text-lg font-bold tracking-tight uppercase leading-none text-slate-900">IronForge</h1>
              <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-sky-500">Member Portal</span>
            </div>
          </div>
          <div className="flex gap-2 animate-fade-in">
            <Button data-testid="portal-feedback-btn" onClick={() => navigate("/member-feedback")} variant="outline" size="sm" className="font-bold uppercase tracking-wider rounded-xl text-xs border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all hover:scale-105">
              <MessageSquare className="w-3.5 h-3.5 mr-1" />Feedback
            </Button>
            <Button data-testid="portal-calories-btn" onClick={() => navigate("/public-calories")} variant="outline" size="sm" className="font-bold uppercase tracking-wider rounded-xl text-xs border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all hover:scale-105">
              <Flame className="w-3.5 h-3.5 mr-1" />Calories
            </Button>
            <Button data-testid="portal-admin-btn" onClick={() => navigate("/login")} size="sm" className="bg-gradient-to-r from-sky-500 to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl text-xs shadow-lg shadow-sky-500/20 transition-all hover:scale-105">
              Admin Login
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8 relative z-10">
        {/* Hero */}
        <div className="relative rounded-2xl overflow-hidden h-[220px] shadow-xl animate-fade-in">
          <img src="https://images.pexels.com/photos/1552103/pexels-photo-1552103.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" alt="Gym" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/85 via-slate-900/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-sky-500/10 to-transparent" />
          <div className="absolute bottom-6 left-6">
            <h2 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-white drop-shadow-lg">Welcome to IronForge</h2>
            <p className="text-sm text-white/70 mt-1">View workouts, classes, and membership plans</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 animate-slide-up" style={{animationDelay: '0.1s'}}>
          {[
            { id: "workouts", icon: Target, label: "Workouts" },
            { id: "classes", icon: CalendarDays, label: "Classes" },
            { id: "plans", icon: ClipboardList, label: "Plans" },
            { id: "reports", icon: BarChart3, label: "Gym Info" },
          ].map((t) => (
            <Button key={t.id} data-testid={`portal-tab-${t.id}`} onClick={() => setTab(t.id)} className={`font-bold uppercase tracking-wider rounded-xl transition-all duration-300 hover:scale-105 ${tab === t.id ? "bg-gradient-to-r from-sky-500 to-cyan-400 text-white shadow-lg shadow-sky-500/20" : "bg-white text-slate-500 border border-slate-200 hover:text-slate-900 hover:border-slate-300"}`}>
              <t.icon className="w-4 h-4 mr-2" />{t.label}
            </Button>
          ))}
        </div>

        <div className="relative max-w-sm animate-slide-up" style={{animationDelay: '0.15s'}}>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input data-testid="portal-search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:border-sky-400 focus:ring-sky-200" />
        </div>

        {/* Workouts */}
        {tab === "workouts" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workouts.filter(w => w.name.toLowerCase().includes(search.toLowerCase())).map((w, i) => (
              <div key={i} className="glass-light glass-light-card rounded-2xl p-5 animate-slide-up" style={{animationDelay: `${0.05 * i}s`}}>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-heading text-lg font-bold tracking-wide uppercase text-slate-900">{w.name}</h3>
                  <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 rounded-full ${diffColor(w.difficulty)}`}>{w.difficulty}</Badge>
                </div>
                <p className="text-xs text-slate-500 mb-3">{w.description}</p>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm text-slate-500"><Dumbbell className="w-3.5 h-3.5 text-sky-500" />{w.trainer_name}</div>
                  <div className="flex items-center gap-2 text-sm text-slate-500"><Clock className="w-3.5 h-3.5 text-sky-500" />{w.duration_min} min</div>
                </div>
                {w.exercises && <div className="flex flex-wrap gap-1.5 mt-3">{w.exercises.split(",").map((ex, ei) => (<span key={ei} className="text-[10px] px-2.5 py-1 bg-sky-50 text-sky-600 rounded-full font-medium transition-colors hover:bg-sky-100">{ex.trim()}</span>))}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Classes */}
        {tab === "classes" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).map((c, i) => (
              <div key={i} className="glass-light glass-light-card rounded-2xl p-5 animate-slide-up" style={{animationDelay: `${0.05 * i}s`}}>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-heading text-lg font-bold tracking-wide uppercase text-slate-900">{c.name}</h3>
                  <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 rounded-full ${typeColor(c.class_type)}`}>{c.class_type}</Badge>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm text-slate-500"><CalendarDays className="w-3.5 h-3.5 text-sky-500" />{c.day_of_week}</div>
                  <div className="flex items-center gap-2 text-sm text-slate-500"><Clock className="w-3.5 h-3.5 text-sky-500" />{c.start_time} - {c.end_time}</div>
                  <div className="flex items-center gap-2 text-sm text-slate-500"><Users className="w-3.5 h-3.5 text-sky-500" />{c.enrolled}/{c.capacity}</div>
                  <div className="flex items-center gap-2 text-sm text-slate-500"><Dumbbell className="w-3.5 h-3.5 text-sky-500" />{c.trainer_name}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Plans with Pay Now */}
        {tab === "plans" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map((p, i) => (
              <div key={i} className={`glass-light glass-light-card rounded-2xl p-6 animate-slide-up ${i === 1 ? 'ring-2 ring-sky-400 shadow-xl shadow-sky-500/10' : ''}`} style={{animationDelay: `${0.1 * i}s`}}>
                {i === 1 && <Badge className="bg-gradient-to-r from-sky-500 to-cyan-400 text-white text-[10px] uppercase tracking-wider font-bold border-0 rounded-full mb-3">Most Popular</Badge>}
                <h3 className="font-heading text-2xl font-bold tracking-tight uppercase text-slate-900">{p.name}</h3>
                <p className="text-xs text-slate-400 mt-1">{p.duration_months} month{p.duration_months > 1 ? "s" : ""}</p>
                <div className="my-4">
                  <span className="text-4xl font-black font-heading tracking-tighter text-slate-900">₹{p.price}</span>
                  <span className="text-sm text-slate-400 ml-1">/ {p.duration_months}mo</span>
                </div>
                {p.features && <div className="space-y-2 mb-5">{p.features.split(",").map((f, fi) => (<div key={fi} className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-500" /><span className="text-sm text-slate-500">{f.trim()}</span></div>))}</div>}
                <Button
                  data-testid={`pay-plan-${i}`}
                  onClick={() => handlePayNow(p)}
                  disabled={loadingPlan === p.id}
                  className="w-full bg-gradient-to-r from-sky-500 to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-sky-500/20 transition-all hover:scale-105"
                >
                  {loadingPlan === p.id ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CreditCard className="w-4 h-4 mr-2" />}
                  Pay Now
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Gym Info / Reports */}
        {tab === "reports" && (
          <GymInfoSection />
        )}
      </div>
    </div>
  );
}

function GymInfoSection() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    axios.get(`${API}/public/gym-info`).then(r => setStats(r.data)).catch(() => {});
  }, []);

  if (!stats) return <div className="text-center py-8 text-slate-400"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>;

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active Members", value: stats.total_members, icon: Users, color: "sky" },
          { label: "Expert Trainers", value: stats.total_trainers, icon: Dumbbell, color: "emerald" },
          { label: "Classes Offered", value: stats.total_classes, icon: CalendarDays, color: "violet" },
          { label: "Workout Programs", value: stats.total_workouts, icon: Target, color: "amber" },
        ].map((s, i) => (
          <div key={i} className="glass-light glass-light-card rounded-2xl p-5 text-center animate-scale-in" style={{animationDelay: `${0.1 * i}s`}}>
            <div className={`w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center bg-${s.color}-100`}>
              <s.icon className={`w-5 h-5 text-${s.color}-500`} />
            </div>
            <p className="text-3xl font-black font-heading tracking-tighter text-slate-900">{s.value}</p>
            <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="glass-light rounded-2xl p-6">
        <h3 className="font-heading text-xl font-bold tracking-wide uppercase text-slate-900 mb-4">About IronForge</h3>
        <p className="text-sm text-slate-500 leading-relaxed">IronForge is a premier fitness center equipped with state-of-the-art facilities and expert trainers. We offer a comprehensive range of workout programs, classes, and personalized training plans to help you achieve your fitness goals.</p>
      </div>
    </div>
  );
}
