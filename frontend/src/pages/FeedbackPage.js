import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { MessageSquare, Star, Trash2, Reply, Search } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StarRating = ({ value }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <Star
        key={s}
        className={`w-3.5 h-3.5 ${s <= value ? "text-warning fill-warning" : "text-muted-foreground"}`}
        strokeWidth={2}
      />
    ))}
  </div>
);

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState([]);
  const [search, setSearch] = useState("");
  const [replyDialog, setReplyDialog] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/feedback`);
      setFeedback(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`${API}/feedback/${id}?status=${status}`);
      toast.success("Status updated");
      fetchData();
    } catch (err) {
      toast.error("Failed to update");
    }
  };

  const handleReply = async () => {
    if (!selectedFeedback || !replyText) return;
    try {
      await axios.put(`${API}/feedback/${selectedFeedback.id}?admin_reply=${encodeURIComponent(replyText)}&status=replied`);
      toast.success("Reply sent");
      setReplyDialog(false);
      setReplyText("");
      fetchData();
    } catch (err) {
      toast.error("Failed to reply");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/feedback/${id}`);
      toast.success("Feedback deleted");
      fetchData();
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  const filtered = feedback.filter(
    (f) => f.member_name.toLowerCase().includes(search.toLowerCase()) || f.message.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (s) =>
    s === "new" ? "bg-primary/10 text-primary" : s === "replied" ? "bg-success/10 text-success" : s === "resolved" ? "bg-muted text-muted-foreground" : "bg-warning/10 text-warning";

  const stats = {
    total: feedback.length,
    new: feedback.filter((f) => f.status === "new").length,
    replied: feedback.filter((f) => f.status === "replied").length,
    avgRating: feedback.length > 0 ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : "0",
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="feedback-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">
          Feedback
        </h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">
          Member feedback and reviews
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Total</p>
            <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">{stats.total}</p>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">New</p>
            <p className="text-2xl font-bold font-heading tracking-tighter text-primary">{stats.new}</p>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Replied</p>
            <p className="text-2xl font-bold font-heading tracking-tighter text-success">{stats.replied}</p>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Avg Rating</p>
            <p className="text-2xl font-bold font-heading tracking-tighter text-warning">{stats.avgRating}</p>
          </CardContent>
        </Card>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="feedback-search" placeholder="Search feedback..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
      </div>

      <Card className="glass-dark rounded-xl">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Member</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Rating</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Category</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Message</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((f, i) => (
                <TableRow key={f.id} data-testid={`feedback-row-${i}`} className="border-white/5">
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{f.member_name}</p>
                      <p className="text-[10px] text-muted-foreground">{f.email}</p>
                    </div>
                  </TableCell>
                  <TableCell><StarRating value={f.rating} /></TableCell>
                  <TableCell className="text-sm capitalize text-muted-foreground">{f.category}</TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-[250px]">
                    <p className="truncate">{f.message}</p>
                    {f.admin_reply && (
                      <p className="text-[10px] text-success mt-1 truncate">Reply: {f.admin_reply}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${statusColor(f.status)}`}>
                      {f.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button data-testid={`reply-feedback-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => { setSelectedFeedback(f); setReplyText(f.admin_reply || ""); setReplyDialog(true); }}>
                        <Reply className="w-3.5 h-3.5" />
                      </Button>
                      <Button data-testid={`delete-feedback-${i}`} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(f.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No feedback yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Reply Dialog */}
      <Dialog open={replyDialog} onOpenChange={setReplyDialog}>
        <DialogContent data-testid="reply-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">Reply to Feedback</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {selectedFeedback && `From ${selectedFeedback.member_name}: "${selectedFeedback.message}"`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Admin Reply</Label>
              <Input data-testid="reply-text-input" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Type your reply..." className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setReplyDialog(false)} className="font-bold uppercase tracking-wider rounded-xl">Cancel</Button>
              <Button data-testid="send-reply-btn" onClick={handleReply} className="bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">Send Reply</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
