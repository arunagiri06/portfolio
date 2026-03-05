import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { CalendarDays, Plus, Search, Pencil, Trash2, Clock, Users } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TYPES = ["Strength", "Cardio", "CrossFit", "Yoga", "Combat", "HIIT", "Pilates", "Other"];

const emptyForm = {
  name: "", trainer_name: "", day_of_week: "Monday",
  start_time: "06:00", end_time: "07:00", capacity: 20,
  enrolled: 0, class_type: "Strength", description: "",
};

export default function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [cRes, tRes] = await Promise.all([
        axios.get(`${API}/classes`),
        axios.get(`${API}/trainers`),
      ]);
      setClasses(cRes.data);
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
      const payload = { ...form, capacity: Number(form.capacity), enrolled: Number(form.enrolled) };
      if (editing) {
        await axios.put(`${API}/classes/${editing}`, payload);
        toast.success("Class updated");
      } else {
        await axios.post(`${API}/classes`, payload);
        toast.success("Class added");
      }
      setDialogOpen(false);
      setEditing(null);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      toast.error("Failed to save class");
    }
  };

  const handleEdit = (c) => {
    setEditing(c.id);
    setForm({
      name: c.name, trainer_name: c.trainer_name, day_of_week: c.day_of_week,
      start_time: c.start_time, end_time: c.end_time, capacity: c.capacity,
      enrolled: c.enrolled, class_type: c.class_type, description: c.description,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/classes/${id}`);
      toast.success("Class deleted");
      fetchData();
    } catch (err) {
      toast.error("Failed to delete class");
    }
  };

  const filtered = classes.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.class_type.toLowerCase().includes(search.toLowerCase())
  );

  const typeColor = (t) => {
    const map = {
      Strength: "bg-primary/10 text-primary",
      Cardio: "bg-destructive/10 text-destructive",
      CrossFit: "bg-warning/10 text-warning",
      Yoga: "bg-success/10 text-success",
      Combat: "bg-destructive/10 text-destructive",
      HIIT: "bg-warning/10 text-warning",
    };
    return map[t] || "bg-secondary text-secondary-foreground";
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="classes-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Classes</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">{classes.length} scheduled classes</p>
        </div>
        <Button data-testid="add-class-btn" onClick={() => { setEditing(null); setForm(emptyForm); setDialogOpen(true); }} className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
          <Plus className="w-4 h-4 mr-2" strokeWidth={2} />Add Class
        </Button>
      </div>

      <div className="relative max-w-sm animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="class-search-input" placeholder="Search classes..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
      </div>

      {/* Class Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c, i) => (
          <Card key={c.id} data-testid={`class-card-${i}`} className="glass-dark rounded-xl hover:border-primary/30 transition-all duration-300 animate-slide-up" style={{animationDelay: `${0.05 * i}s`}}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-heading text-lg font-bold tracking-wide uppercase text-foreground">{c.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.trainer_name}</p>
                </div>
                <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${typeColor(c.class_type)}`}>
                  {c.class_type}
                </Badge>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarDays className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{c.day_of_week}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{c.start_time} - {c.end_time}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>{c.enrolled}/{c.capacity} enrolled</span>
                </div>
              </div>
              {/* Capacity bar */}
              <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min((c.enrolled / c.capacity) * 100, 100)}%`,
                    backgroundColor: c.enrolled / c.capacity > 0.8 ? "#FF3B30" : "#007AFF",
                  }}
                />
              </div>
              <div className="flex items-center justify-end gap-1 mt-3">
                <Button data-testid={`edit-class-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEdit(c)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button data-testid={`delete-class-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(c.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">No classes found</div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-testid="class-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">{editing ? "Edit Class" : "Add Class"}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">{editing ? "Update class schedule" : "Create a new class"}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Class Name</Label>
                <Input data-testid="class-name-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Trainer</Label>
                <Select value={form.trainer_name} onValueChange={(v) => setForm({ ...form, trainer_name: v })}>
                  <SelectTrigger data-testid="class-trainer-select" className="bg-background border-white/10 rounded-sm"><SelectValue placeholder="Select trainer" /></SelectTrigger>
                  <SelectContent>
                    {trainers.map((t) => (
                      <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Day</Label>
                <Select value={form.day_of_week} onValueChange={(v) => setForm({ ...form, day_of_week: v })}>
                  <SelectTrigger data-testid="class-day-select" className="bg-background border-white/10 rounded-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DAYS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Type</Label>
                <Select value={form.class_type} onValueChange={(v) => setForm({ ...form, class_type: v })}>
                  <SelectTrigger data-testid="class-type-select" className="bg-background border-white/10 rounded-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Start Time</Label>
                <Input data-testid="class-start-input" type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">End Time</Label>
                <Input data-testid="class-end-input" type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Capacity</Label>
                <Input data-testid="class-capacity-input" type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Enrolled</Label>
                <Input data-testid="class-enrolled-input" type="number" value={form.enrolled} onChange={(e) => setForm({ ...form, enrolled: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Description</Label>
              <Input data-testid="class-desc-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="bg-background border-white/10 rounded-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} data-testid="class-cancel-btn" className="font-bold uppercase tracking-wider rounded-sm">Cancel</Button>
              <Button type="submit" data-testid="class-submit-btn" className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">{editing ? "Update" : "Add"} Class</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
