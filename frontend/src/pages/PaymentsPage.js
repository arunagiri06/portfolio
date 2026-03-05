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
import { CreditCard, Plus, Search, Trash2, DollarSign } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const emptyForm = {
  member_name: "", amount: 0, payment_date: "",
  payment_method: "cash", plan_name: "", status: "paid", notes: "",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [payRes, memRes, planRes] = await Promise.all([
        axios.get(`${API}/payments`),
        axios.get(`${API}/members`),
        axios.get(`${API}/plans`),
      ]);
      setPayments(payRes.data);
      setMembers(memRes.data);
      setPlans(planRes.data);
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
      const payload = { ...form, amount: Number(form.amount) };
      await axios.post(`${API}/payments`, payload);
      toast.success("Payment recorded");
      setDialogOpen(false);
      setForm(emptyForm);
      fetchData();
    } catch (err) {
      toast.error("Failed to record payment");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/payments/${id}`);
      toast.success("Payment deleted");
      fetchData();
    } catch (err) {
      toast.error("Failed to delete payment");
    }
  };

  const filtered = payments.filter(
    (p) => p.member_name.toLowerCase().includes(search.toLowerCase()) || p.plan_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPaid = payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);

  const statusColor = (s) =>
    s === "paid"
      ? "bg-success/10 text-success"
      : s === "pending"
      ? "bg-warning/10 text-warning"
      : "bg-destructive/10 text-destructive";

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="payments-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Payments</h1>
          <p className="text-sm font-medium text-muted-foreground mt-1">{payments.length} transactions recorded</p>
        </div>
        <Button data-testid="add-payment-btn" onClick={() => { setForm(emptyForm); setDialogOpen(true); }} className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
          <Plus className="w-4 h-4 mr-2" strokeWidth={2} />Record Payment
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-success" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Total Collected</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-success">₹{totalPaid.toLocaleString('en-IN')}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-primary" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Transactions</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">{payments.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-warning" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Avg Transaction</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">
                ₹{payments.length > 0 ? (totalPaid / payments.length).toFixed(2) : "0"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="payment-search-input" placeholder="Search payments..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
      </div>

      <Card className="glass-dark rounded-xl overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Member</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Plan</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Amount</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Method</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Date</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p, i) => (
                <TableRow key={p.id} data-testid={`payment-row-${i}`} className="border-white/5">
                  <TableCell className="font-medium">{p.member_name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.plan_name}</TableCell>
                  <TableCell className="text-sm font-bold text-success">₹{p.amount.toFixed(2)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground capitalize">{p.payment_method}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{p.payment_date}</TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${statusColor(p.status)}`}>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button data-testid={`delete-payment-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(p.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No payments found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-testid="payment-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">Record Payment</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">Add a new payment transaction</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Member</Label>
                <Select value={form.member_name} onValueChange={(v) => setForm({ ...form, member_name: v })}>
                  <SelectTrigger data-testid="payment-member-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue placeholder="Select member" /></SelectTrigger>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Plan</Label>
                <Select value={form.plan_name} onValueChange={(v) => {
                  const plan = plans.find((p) => p.name === v);
                  setForm({ ...form, plan_name: v, amount: plan ? plan.price : form.amount });
                }}>
                  <SelectTrigger data-testid="payment-plan-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue placeholder="Select plan" /></SelectTrigger>
                  <SelectContent>
                    {plans.map((p) => (
                      <SelectItem key={p.id} value={p.name}>{p.name} - ₹{p.price}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Amount (₹)</Label>
                <Input data-testid="payment-amount-input" type="number" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Date</Label>
                <Input data-testid="payment-date-input" type="date" value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Method</Label>
                <Select value={form.payment_method} onValueChange={(v) => setForm({ ...form, payment_method: v })}>
                  <SelectTrigger data-testid="payment-method-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger data-testid="payment-status-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Notes</Label>
              <Input data-testid="payment-notes-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)} data-testid="payment-cancel-btn" className="font-bold uppercase tracking-wider rounded-xl">Cancel</Button>
              <Button type="submit" data-testid="payment-submit-btn" className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">Record Payment</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
