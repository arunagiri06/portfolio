import { useEffect, useState } from "react";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Target, Dumbbell, Clock, Search } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserWorkoutsPage() {
  const [workouts, setWorkouts] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios.get(`${API}/public/workouts`).then(r => setWorkouts(r.data)).catch(() => {});
  }, []);

  const diffColor = (d) => d === "beginner" ? "bg-emerald-500/10 text-emerald-400" : d === "intermediate" ? "bg-amber-500/10 text-amber-400" : "bg-red-500/10 text-red-400";
  const filtered = workouts.filter(w => w.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div data-testid="user-workouts-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Workouts</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">Browse available workout programs</p>
      </div>

      <div className="relative max-w-sm animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="user-workout-search" placeholder="Search workouts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((w, i) => (
          <div key={i} data-testid={`user-workout-card-${i}`} className="glass-dark rounded-xl p-5 transition-all duration-300 hover:border-emerald-400/20 animate-slide-up" style={{animationDelay: `${0.05 * i}s`}}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-400" strokeWidth={2} />
                <h3 className="font-heading text-lg font-bold tracking-wide uppercase text-foreground">{w.name}</h3>
              </div>
              <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 rounded-full ${diffColor(w.difficulty)}`}>{w.difficulty}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mb-3">{w.description}</p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5"><Dumbbell className="w-3.5 h-3.5 text-emerald-400/70" />{w.trainer_name}</div>
              <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-emerald-400/70" />{w.duration_min} min</div>
            </div>
            {w.exercises && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {w.exercises.split(",").map((ex, ei) => (
                  <span key={ei} className="text-[10px] px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-full font-medium">{ex.trim()}</span>
                ))}
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-muted-foreground text-sm col-span-2 text-center py-8">No workouts found</p>
        )}
      </div>
    </div>
  );
}
