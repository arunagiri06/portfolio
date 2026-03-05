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
import { ClipboardList, Plus, Pencil, Trash2, Check } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const emptyForm = {
  name: "", duration_months: 1, price: 0, features: "", status: "active",
};

export default function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/plans`);
      setPlans(res.data);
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
      const payload = { ...form, duration_months: Number(form.duration_months), price: Number(form.price) };
      if (editing) {
        await axios.put(`${API}/plans/${editing}`, payload);
        toast.success("Plan updated");
      } else {
        await axios.post(`${API}/plans`, payload);
        toast.success("Plan created");
      }
      setDialogOpen(false);
      setEditing(null);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      toast.error("Failed to save plan");
    }
  };

  const handleEdit = (p) => {
    setEditing(p.id);
    setForm({
      name: p.name, duration_months: p.duration_months,
      price: p.price, features: p.features, status: p.status,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/plans/${id}`);
      toast.success("Plan deleted");
      fetchData();
    } catch (err) {
      toast.error("Failed to delete plan");
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="plans-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Plans</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">Manage membership plans</p>
        </div>
        <Button data-testid="add-plan-btn" onClick={() => { setEditing(null); setForm(emptyForm); setDialogOpen(true); }} className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
          <Plus className="w-4 h-4 mr-2" strokeWidth={2} />Add Plan
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((p, i) => (
          <Card key={p.id} data-testid={`plan-card-${i}`} className="glass-dark rounded-xl hover:border-primary/30 transition-all duration-300 relative overflow-hidden animate-slide-up" style={{animationDelay: `${0.1 * i}s`}}>
            {i === 2 && (
              <div className="absolute top-3 right-3">
                <Badge className="bg-primary/20 text-primary text-[10px] uppercase tracking-wider font-bold border-0">Popular</Badge>
              </div>
            )}
            <CardContent className="p-6">
              <div className="mb-4">
                <h3 className="font-heading text-2xl font-bold tracking-tight uppercase text-foreground">{p.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {p.duration_months} month{p.duration_months > 1 ? "s" : ""}
                </p>
              </div>
              <div className="mb-6">
                <span className="text-4xl font-black font-heading tracking-tighter text-foreground">₹{p.price}</span>
                <span className="text-sm text-muted-foreground ml-1">/ {p.duration_months}mo</span>
              </div>
              {p.features && (
                <div className="space-y-2 mb-6">
                  {p.features.split(",").map((f, fi) => (
                    <div key={fi} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-success" strokeWidth={2} />
                      <span className="text-sm text-muted-foreground">{f.trim()}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${p.status === "active" ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
                  {p.status}
                </Badge>
                <div className="flex items-center gap-1">
                  <Button data-testid={`edit-plan-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEdit(p)}>
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button data-testid={`delete-plan-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(p.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {plans.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">No plans found. Create one to get started.</div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-testid="plan-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">{editing ? "Edit Plan" : "Create Plan"}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">{editing ? "Update plan details" : "Create a new membership plan"}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Plan Name</Label>
                <Input data-testid="plan-name-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Duration (Months)</Label>
                <Input data-testid="plan-duration-input" type="number" min="1" value={form.duration_months} onChange={(e) => setForm({ ...form, duration_months: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Price (₹)</Label>
                <Input data-testid="plan-price-input" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger data-testid="plan-status-select" className="bg-background border-white/10 rounded-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Features (comma separated)</Label>
              <Input data-testid="plan-features-input" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder="Gym access, Locker, Pool" className="bg-background border-white/10 rounded-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} data-testid="plan-cancel-btn" className="font-bold uppercase tracking-wider rounded-sm">Cancel</Button>
              <Button type="submit" data-testid="plan-submit-btn" className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">{editing ? "Update" : "Create"} Plan</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
