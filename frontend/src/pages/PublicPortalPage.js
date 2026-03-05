import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Zap, Dumbbell, CalendarDays, ClipboardList, Clock, Users, Target, Search, Flame, MessageSquare, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PublicPortalPage() {
  const [workouts, setWorkouts] = useState([]);
  const [classes, setClasses] = useState([]);
  const [plans, setPlans] = useState([]);
  const [tab, setTab] = useState("workouts");
  const [search, setSearch] = useState("");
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

  const diffColor = (d) => d === "beginner" ? "bg-success/10 text-success" : d === "intermediate" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive";
  const typeColor = (t) => {
    const map = { Strength: "bg-primary/10 text-primary", Cardio: "bg-destructive/10 text-destructive", CrossFit: "bg-warning/10 text-warning", Yoga: "bg-success/10 text-success" };
    return map[t] || "bg-secondary text-secondary-foreground";
  };

  return (
    <div data-testid="public-portal" className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" strokeWidth={2} />
            </div>
            <div>
              <h1 className="font-heading text-lg font-bold tracking-tight uppercase leading-none">IronForge</h1>
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">Gym Portal</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button data-testid="portal-feedback-btn" onClick={() => navigate("/member-feedback")} variant="secondary" size="sm" className="font-bold uppercase tracking-wider rounded-sm text-xs">
              <MessageSquare className="w-3.5 h-3.5 mr-1" />Feedback
            </Button>
            <Button data-testid="portal-calories-btn" onClick={() => navigate("/public-calories")} variant="secondary" size="sm" className="font-bold uppercase tracking-wider rounded-sm text-xs">
              <Flame className="w-3.5 h-3.5 mr-1" />Calories
            </Button>
            <Button data-testid="portal-admin-btn" onClick={() => navigate("/login")} size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider rounded-sm text-xs">
              Admin Login
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Hero */}
        <div className="relative rounded-sm overflow-hidden h-[200px]">
          <img src="https://images.pexels.com/photos/1552103/pexels-photo-1552103.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" alt="Gym" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
          <div className="absolute bottom-6 left-6">
            <h2 className="font-heading text-4xl font-black tracking-tighter uppercase text-white">Welcome to IronForge</h2>
            <p className="text-sm text-white/70 mt-1">View workouts, classes, and membership plans</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {[
            { id: "workouts", icon: Target, label: "Workouts" },
            { id: "classes", icon: CalendarDays, label: "Classes" },
            { id: "plans", icon: ClipboardList, label: "Plans" },
          ].map((t) => (
            <Button key={t.id} data-testid={`portal-tab-${t.id}`} onClick={() => setTab(t.id)} className={`font-bold uppercase tracking-wider rounded-sm ${tab === t.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
              <t.icon className="w-4 h-4 mr-2" />{t.label}
            </Button>
          ))}
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input data-testid="portal-search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-card border-white/10 rounded-sm" />
        </div>

        {/* Workouts */}
        {tab === "workouts" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workouts.filter(w => w.name.toLowerCase().includes(search.toLowerCase())).map((w, i) => (
              <Card key={i} className="bg-card border border-white/10 shadow-none rounded-sm">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-heading text-lg font-bold tracking-wide uppercase">{w.name}</h3>
                    <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${diffColor(w.difficulty)}`}>{w.difficulty}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{w.description}</p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Dumbbell className="w-3.5 h-3.5" />{w.trainer_name}</div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="w-3.5 h-3.5" />{w.duration_min} min</div>
                  </div>
                  {w.exercises && <div className="flex flex-wrap gap-1.5 mt-3">{w.exercises.split(",").map((ex, ei) => (<span key={ei} className="text-[10px] px-2 py-0.5 bg-secondary rounded-sm font-medium text-muted-foreground">{ex.trim()}</span>))}</div>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Classes */}
        {tab === "classes" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).map((c, i) => (
              <Card key={i} className="bg-card border border-white/10 shadow-none rounded-sm">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-heading text-lg font-bold tracking-wide uppercase">{c.name}</h3>
                    <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${typeColor(c.class_type)}`}>{c.class_type}</Badge>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarDays className="w-3.5 h-3.5" />{c.day_of_week}</div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="w-3.5 h-3.5" />{c.start_time} - {c.end_time}</div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Users className="w-3.5 h-3.5" />{c.enrolled}/{c.capacity}</div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground"><Dumbbell className="w-3.5 h-3.5" />{c.trainer_name}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Plans */}
        {tab === "plans" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map((p, i) => (
              <Card key={i} className="bg-card border border-white/10 shadow-none rounded-sm hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <h3 className="font-heading text-2xl font-bold tracking-tight uppercase">{p.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{p.duration_months} month{p.duration_months > 1 ? "s" : ""}</p>
                  <div className="my-4">
                    <span className="text-4xl font-black font-heading tracking-tighter">₹{p.price}</span>
                    <span className="text-sm text-muted-foreground ml-1">/ {p.duration_months}mo</span>
                  </div>
                  {p.features && <div className="space-y-2">{p.features.split(",").map((f, fi) => (<div key={fi} className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-success" /><span className="text-sm text-muted-foreground">{f.trim()}</span></div>))}</div>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
