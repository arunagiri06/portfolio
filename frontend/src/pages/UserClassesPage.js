import { useEffect, useState } from "react";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CalendarDays, Dumbbell, Clock, Users, Search } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserClassesPage() {
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios.get(`${API}/public/classes`).then(r => setClasses(r.data)).catch(() => {});
  }, []);

  const typeColor = (t) => {
    const map = { Strength: "bg-primary/10 text-primary", Cardio: "bg-red-500/10 text-red-400", CrossFit: "bg-amber-500/10 text-amber-400", Yoga: "bg-emerald-500/10 text-emerald-400" };
    return map[t] || "bg-secondary text-muted-foreground";
  };
  const filtered = classes.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div data-testid="user-classes-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Classes</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">Browse available gym classes</p>
      </div>

      <div className="relative max-w-sm animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="user-class-search" placeholder="Search classes..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c, i) => (
          <div key={i} data-testid={`user-class-card-${i}`} className="glass-dark rounded-xl p-5 transition-all duration-300 hover:border-emerald-400/20 animate-slide-up" style={{animationDelay: `${0.05 * i}s`}}>
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-heading text-lg font-bold tracking-wide uppercase text-foreground">{c.name}</h3>
              <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 rounded-full ${typeColor(c.class_type)}`}>{c.class_type}</Badge>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><CalendarDays className="w-3.5 h-3.5 text-emerald-400/70" />{c.day_of_week}</div>
              <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-emerald-400/70" />{c.start_time} - {c.end_time}</div>
              <div className="flex items-center gap-2"><Users className="w-3.5 h-3.5 text-emerald-400/70" />{c.enrolled}/{c.capacity} enrolled</div>
              <div className="flex items-center gap-2"><Dumbbell className="w-3.5 h-3.5 text-emerald-400/70" />{c.trainer_name}</div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-muted-foreground text-sm col-span-3 text-center py-8">No classes found</p>
        )}
      </div>
    </div>
  );
}
