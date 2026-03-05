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
import { Dumbbell, Plus, Search, Pencil, Trash2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const emptyForm = {
  name: "", email: "", phone: "", specialization: "",
  experience_years: 0, salary: 0, status: "active", bio: "",
};

export default function TrainersPage() {
  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/trainers`);
      setTrainers(res.data);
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
      const payload = { ...form, experience_years: Number(form.experience_years), salary: Number(form.salary) };
      if (editing) {
        await axios.put(`${API}/trainers/${editing}`, payload);
        toast.success("Trainer updated");
      } else {
        await axios.post(`${API}/trainers`, payload);
        toast.success("Trainer added");
      }
      setDialogOpen(false);
      setEditing(null);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      toast.error("Failed to save trainer");
    }
  };

  const handleEdit = (t) => {
    setEditing(t.id);
    setForm({
      name: t.name, email: t.email, phone: t.phone,
      specialization: t.specialization, experience_years: t.experience_years,
      salary: t.salary, status: t.status, bio: t.bio,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/trainers/${id}`);
      toast.success("Trainer deleted");
      fetchData();
    } catch (err) {
      toast.error("Failed to delete trainer");
    }
  };

  const filtered = trainers.filter(
    (t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.specialization.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="trainers-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Trainers</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">{trainers.length} trainers on staff</p>
        </div>
        <Button data-testid="add-trainer-btn" onClick={() => { setEditing(null); setForm(emptyForm); setDialogOpen(true); }} className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
          <Plus className="w-4 h-4 mr-2" strokeWidth={2} />Add Trainer
        </Button>
      </div>

      <div className="relative max-w-sm animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="trainer-search-input" placeholder="Search trainers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
      </div>

      <Card className="glass-dark rounded-xl overflow-hidden animate-slide-up" style={{animationDelay: '0.15s'}}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Name</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Specialization</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Experience</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Salary</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t, i) => (
                <TableRow key={t.id} data-testid={`trainer-row-${i}`} className="border-white/5">
                  <TableCell>
                    <div>
                      <p className="font-medium">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{t.specialization}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{t.experience_years} yrs</TableCell>
                  <TableCell className="text-sm font-medium">₹{t.salary.toLocaleString('en-IN')}</TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${t.status === "active" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
                      {t.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button data-testid={`edit-trainer-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEdit(t)}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button data-testid={`delete-trainer-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(t.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No trainers found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-testid="trainer-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">{editing ? "Edit Trainer" : "Add Trainer"}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">{editing ? "Update trainer details" : "Add a new trainer"}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Name</Label>
                <Input data-testid="trainer-name-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Email</Label>
                <Input data-testid="trainer-email-input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Phone</Label>
                <Input data-testid="trainer-phone-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Specialization</Label>
                <Input data-testid="trainer-spec-input" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Experience (Years)</Label>
                <Input data-testid="trainer-exp-input" type="number" value={form.experience_years} onChange={(e) => setForm({ ...form, experience_years: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Salary</Label>
                <Input data-testid="trainer-salary-input" type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger data-testid="trainer-status-select" className="bg-background border-white/10 rounded-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Bio</Label>
                <Input data-testid="trainer-bio-input" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} data-testid="trainer-cancel-btn" className="font-bold uppercase tracking-wider rounded-sm">Cancel</Button>
              <Button type="submit" data-testid="trainer-submit-btn" className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">{editing ? "Update" : "Add"} Trainer</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
