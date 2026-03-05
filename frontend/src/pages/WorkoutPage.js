import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Target, Plus, Search, Pencil, Trash2, Clock, Dumbbell, Users } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const DIFFICULTIES = ["beginner", "intermediate", "advanced"];

const emptyForm = {
  name: "", trainer_name: "", exercises: "", duration_min: 30,
  difficulty: "intermediate", description: "", assigned_members: "",
};

export default function WorkoutPage() {
  const [workouts, setWorkouts] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [wRes, tRes] = await Promise.all([
        axios.get(`${API}/workouts`),
        axios.get(`${API}/trainers`),
      ]);
      setWorkouts(wRes.data);
      setTrainers(tRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, duration_min: Number(form.duration_min) };
      if (editing) {
        await axios.put(`${API}/workouts/${editing}`, payload);
        toast.success("Workout updated");
      } else {
        await axios.post(`${API}/workouts`, payload);
        toast.success("Workout created");
      }
      setDialogOpen(false);
      setEditing(null);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      toast.error("Failed to save workout");
    }
  };

  const handleEdit = (w) => {
    setEditing(w.id);
    setForm({
      name: w.name, trainer_name: w.trainer_name, exercises: w.exercises,
      duration_min: w.duration_min, difficulty: w.difficulty,
      description: w.description, assigned_members: w.assigned_members,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/workouts/${id}`);
      toast.success("Workout deleted");
      fetchData();
    } catch (err) {
      toast.error("Failed to delete workout");
    }
  };

  const filtered = workouts.filter(
    (w) => w.name.toLowerCase().includes(search.toLowerCase()) || w.trainer_name.toLowerCase().includes(search.toLowerCase())
  );

  const diffColor = (d) => {
    return d === "beginner" ? "bg-success/10 text-success" : d === "intermediate" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive";
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="workouts-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Workouts</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">Manage workout plans and trainer assignments</p>
        </div>
        <Button data-testid="add-workout-btn" onClick={() => { setEditing(null); setForm(emptyForm); setDialogOpen(true); }} className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
          <Plus className="w-4 h-4 mr-2" strokeWidth={2} />Add Workout
        </Button>
      </div>

      <div className="relative max-w-sm animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="workout-search-input" placeholder="Search workouts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((w, i) => (
          <Card key={w.id} data-testid={`workout-card-${i}`} className="glass-dark rounded-xl hover:border-primary/30 transition-all duration-300">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-heading text-lg font-bold tracking-wide uppercase text-foreground">{w.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{w.description}</p>
                </div>
                <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${diffColor(w.difficulty)}`}>
                  {w.difficulty}
                </Badge>
              </div>
              <div className="space-y-2 mb-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Dumbbell className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Trainer: {w.trainer_name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{w.duration_min} minutes</span>
                </div>
                {w.assigned_members && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>{w.assigned_members}</span>
                  </div>
                )}
              </div>
              {w.exercises && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {w.exercises.split(",").map((ex, ei) => (
                    <span key={ei} className="text-[10px] px-2 py-0.5 bg-secondary rounded-xl font-medium text-muted-foreground">
                      {ex.trim()}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-end gap-1 pt-2 border-t border-white/5">
                <Button data-testid={`edit-workout-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEdit(w)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button data-testid={`delete-workout-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(w.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">No workouts found</div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-testid="workout-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">{editing ? "Edit Workout" : "Create Workout"}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">{editing ? "Update workout details" : "Create a new workout plan"}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Workout Name</Label>
                <Input data-testid="workout-name-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Trainer</Label>
                <Select value={form.trainer_name} onValueChange={(v) => setForm({ ...form, trainer_name: v })}>
                  <SelectTrigger data-testid="workout-trainer-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue placeholder="Select trainer" /></SelectTrigger>
                  <SelectContent>
                    {trainers.map((t) => <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Duration (min)</Label>
                <Input data-testid="workout-duration-input" type="number" value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Difficulty</Label>
                <Select value={form.difficulty} onValueChange={(v) => setForm({ ...form, difficulty: v })}>
                  <SelectTrigger data-testid="workout-diff-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DIFFICULTIES.map((d) => <SelectItem key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Exercises (comma separated)</Label>
              <Input data-testid="workout-exercises-input" value={form.exercises} onChange={(e) => setForm({ ...form, exercises: e.target.value })} placeholder="Squats, Bench Press, Deadlifts" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Assigned Members (comma separated)</Label>
              <Input data-testid="workout-members-input" value={form.assigned_members} onChange={(e) => setForm({ ...form, assigned_members: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Description</Label>
              <Input data-testid="workout-desc-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} data-testid="workout-cancel-btn" className="font-bold uppercase tracking-wider rounded-xl">Cancel</Button>
              <Button type="submit" data-testid="workout-submit-btn" className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">{editing ? "Update" : "Create"} Workout</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
