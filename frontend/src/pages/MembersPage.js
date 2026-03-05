import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users, Plus, Search, Pencil, Trash2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  gender: "Male",
  join_date: "",
  membership_plan: "",
  membership_status: "active",
  emergency_contact: "",
  notes: "",
  height_cm: "",
  weight_kg: "",
  blood_group: "",
  medical_conditions: "",
  fitness_goal: "",
};

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [mRes, pRes] = await Promise.all([
        axios.get(`${API}/members`),
        axios.get(`${API}/plans`),
      ]);
      setMembers(mRes.data);
      setPlans(pRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Convert numeric fields from empty strings to 0
      const submitData = {
        ...form,
        height_cm: form.height_cm === "" ? 0 : parseFloat(form.height_cm) || 0,
        weight_kg: form.weight_kg === "" ? 0 : parseFloat(form.weight_kg) || 0,
      };
      if (editing) {
        await axios.put(`${API}/members/${editing}`, submitData);
        toast.success("Member updated");
      } else {
        await axios.post(`${API}/members`, submitData);
        toast.success("Member added");
      }
      setDialogOpen(false);
      setEditing(null);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      toast.error("Failed to save member");
    }
  };

  const handleEdit = (member) => {
    setEditing(member.id);
    setForm({
      name: member.name,
      email: member.email,
      phone: member.phone,
      gender: member.gender,
      join_date: member.join_date,
      membership_plan: member.membership_plan,
      membership_status: member.membership_status,
      emergency_contact: member.emergency_contact,
      notes: member.notes,
      height_cm: member.height_cm || "",
      weight_kg: member.weight_kg || "",
      blood_group: member.blood_group || "",
      medical_conditions: member.medical_conditions || "",
      fitness_goal: member.fitness_goal || "",
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/members/${id}`);
      toast.success("Member deleted");
      fetchData();
    } catch (err) {
      toast.error("Failed to delete member");
    }
  };

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (s) =>
    s === "active"
      ? "bg-success/10 text-success"
      : s === "expired"
      ? "bg-destructive/10 text-destructive"
      : "bg-warning/10 text-warning";

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="members-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">
            Members
          </h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">
            {members.length} total members
          </p>
        </div>
        <Button
          data-testid="add-member-btn"
          onClick={() => {
            setEditing(null);
            setForm(emptyForm);
            setDialogOpen(true);
          }}
          className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow"
        >
          <Plus className="w-4 h-4 mr-2" strokeWidth={2} />
          Add Member
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          data-testid="member-search-input"
          placeholder="Search members..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"
        />
      </div>

      {/* Table */}
      <Card className="glass-dark rounded-xl overflow-hidden animate-slide-up" style={{animationDelay: '0.15s'}}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Name</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Email</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Phone</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Plan</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m, i) => (
                <TableRow key={m.id} data-testid={`member-row-${i}`} className="border-white/5">
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{m.email}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{m.phone}</TableCell>
                  <TableCell className="text-sm">{m.membership_plan || "—"}</TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${statusColor(m.membership_status)}`}>
                      {m.membership_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        data-testid={`edit-member-${i}`}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-primary"
                        onClick={() => handleEdit(m)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        data-testid={`delete-member-${i}`}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDelete(m.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No members found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-testid="member-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">
              {editing ? "Edit Member" : "Add Member"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {editing ? "Update member information" : "Add a new gym member"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Name</Label>
                <Input data-testid="member-name-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Email</Label>
                <Input data-testid="member-email-input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Phone</Label>
                <Input data-testid="member-phone-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Gender</Label>
                <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                  <SelectTrigger data-testid="member-gender-select" className="bg-background border-white/10 rounded-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Join Date</Label>
                <Input data-testid="member-joindate-input" type="date" value={form.join_date} onChange={(e) => setForm({ ...form, join_date: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Plan</Label>
                <Select value={form.membership_plan} onValueChange={(v) => setForm({ ...form, membership_plan: v })}>
                  <SelectTrigger data-testid="member-plan-select" className="bg-background border-white/10 rounded-sm">
                    <SelectValue placeholder="Select plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((p) => (
                      <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</Label>
                <Select value={form.membership_status} onValueChange={(v) => setForm({ ...form, membership_status: v })}>
                  <SelectTrigger data-testid="member-status-select" className="bg-background border-white/10 rounded-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="frozen">Frozen</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Emergency Contact</Label>
                <Input data-testid="member-emergency-input" value={form.emergency_contact} onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Height (cm)</Label>
                <Input data-testid="member-height-input" type="number" value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight (kg)</Label>
                <Input data-testid="member-weight-input" type="number" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} className="bg-background border-white/10 rounded-sm" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Blood Group</Label>
                <Select value={form.blood_group || "none"} onValueChange={(v) => setForm({ ...form, blood_group: v === "none" ? "" : v })}>
                  <SelectTrigger data-testid="member-blood-select" className="bg-background border-white/10 rounded-sm"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Select</SelectItem>
                    <SelectItem value="A+">A+</SelectItem><SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem><SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem><SelectItem value="AB-">AB-</SelectItem>
                    <SelectItem value="O+">O+</SelectItem><SelectItem value="O-">O-</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Fitness Goal</Label>
                <Input data-testid="member-goal-input" value={form.fitness_goal} onChange={(e) => setForm({ ...form, fitness_goal: e.target.value })} placeholder="e.g. Weight loss, Muscle gain" className="bg-background border-white/10 rounded-sm" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Medical Conditions</Label>
              <Input data-testid="member-medical-input" value={form.medical_conditions} onChange={(e) => setForm({ ...form, medical_conditions: e.target.value })} className="bg-background border-white/10 rounded-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Notes</Label>
              <Input data-testid="member-notes-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="bg-background border-white/10 rounded-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} data-testid="member-cancel-btn" className="font-bold uppercase tracking-wider rounded-sm">
                Cancel
              </Button>
              <Button type="submit" data-testid="member-submit-btn" className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
                {editing ? "Update" : "Add"} Member
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
