import { useEffect, useState } from "react";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Target, Dumbbell, Clock, Search } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const WORKOUT_IMAGES = {
  "Full Body": "https://images.unsplash.com/photo-1584827387179-355517d8a5fb?w=400&h=250&fit=crop",
  "Cardio": "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=400&h=250&fit=crop",
  "Yoga": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=250&fit=crop",
  "CrossFit": "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=250&fit=crop",
  "default": "https://images.unsplash.com/photo-1584827386916-b5351d3ba34b?w=400&h=250&fit=crop",
};

const getWorkoutImage = (name) => {
  for (const key of Object.keys(WORKOUT_IMAGES)) {
    if (key !== "default" && name.toLowerCase().includes(key.toLowerCase())) return WORKOUT_IMAGES[key];
  }
  return WORKOUT_IMAGES.default;
};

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
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden h-[160px] animate-fade-in">
        <img src="https://images.pexels.com/photos/1552103/pexels-photo-1552103.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=400&w=900" alt="Workout" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-transparent" />
        <div className="absolute bottom-5 left-6">
          <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-white drop-shadow-lg">Workouts</h1>
          <p className="text-sm text-white/60 mt-1">Browse available workout programs</p>
        </div>
      </div>

      <div className="relative max-w-sm animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="user-workout-search" placeholder="Search workouts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((w, i) => (
          <div key={i} data-testid={`user-workout-card-${i}`} className="glass-dark rounded-xl overflow-hidden transition-all duration-300 hover:border-emerald-400/20 hover:scale-[1.01] animate-slide-up" style={{animationDelay: `${0.05 * i}s`}}>
            {/* Workout image */}
            <div className="relative h-[140px]">
              <img src={getWorkoutImage(w.name)} alt={w.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                <h3 className="font-heading text-xl font-bold tracking-wide uppercase text-white drop-shadow">{w.name}</h3>
                <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 rounded-full ${diffColor(w.difficulty)}`}>{w.difficulty}</Badge>
              </div>
            </div>
            {/* Details */}
            <div className="p-4">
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
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-muted-foreground text-sm col-span-2 text-center py-8">No workouts found</p>
        )}
      </div>
    </div>
  );
}
