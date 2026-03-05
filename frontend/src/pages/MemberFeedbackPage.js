import { useState } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Zap, Star, Send, CheckCircle } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function MemberFeedbackPage() {
  const [form, setForm] = useState({ member_name: "", email: "", rating: 5, message: "", category: "general" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post(`${API}/feedback`, { ...form, rating: Number(form.rating) });
      setSubmitted(true);
    } catch (err) {
      setError("Failed to submit feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card border border-white/10 shadow-none rounded-sm animate-fade-in">
          <CardContent className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8 text-success" strokeWidth={2} />
            </div>
            <h2 className="font-heading text-2xl font-bold tracking-tight uppercase text-foreground">Thank You!</h2>
            <p className="text-sm text-muted-foreground">Your feedback has been submitted successfully.</p>
            <Button data-testid="submit-another-btn" onClick={() => { setSubmitted(false); setForm({ member_name: "", email: "", rating: 5, message: "", category: "general" }); }} variant="secondary" className="font-bold uppercase tracking-wider rounded-sm">
              Submit Another
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div data-testid="member-feedback-page" className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-primary rounded-full blur-[128px]" />
      </div>

      <Card className="w-full max-w-md bg-card border border-white/10 shadow-none rounded-sm relative z-10 animate-fade-in">
        <CardContent className="p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-12 h-12 bg-primary rounded-sm flex items-center justify-center mb-3">
              <Zap className="w-6 h-6 text-primary-foreground" strokeWidth={2} />
            </div>
            <h1 className="font-heading text-2xl font-black tracking-tighter uppercase text-foreground">IronForge</h1>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mt-1">Member Feedback</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-sm">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Your Name</Label>
              <Input data-testid="fb-name-input" required value={form.member_name} onChange={(e) => setForm({ ...form, member_name: e.target.value })} placeholder="Enter your name" className="bg-background border-white/10 rounded-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Email (optional)</Label>
              <Input data-testid="fb-email-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" className="bg-background border-white/10 rounded-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger data-testid="fb-category-select" className="bg-background border-white/10 rounded-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="equipment">Equipment</SelectItem>
                  <SelectItem value="trainers">Trainers</SelectItem>
                  <SelectItem value="cleanliness">Cleanliness</SelectItem>
                  <SelectItem value="classes">Classes</SelectItem>
                  <SelectItem value="suggestion">Suggestion</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Rating</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" data-testid={`fb-star-${s}`} onClick={() => setForm({ ...form, rating: s })} className="p-1 transition-transform hover:scale-110">
                    <Star className={`w-7 h-7 ${s <= form.rating ? "text-warning fill-warning" : "text-muted-foreground"}`} strokeWidth={2} />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Your Feedback</Label>
              <textarea
                data-testid="fb-message-input"
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about your experience..."
                rows={4}
                className="w-full px-3 py-2 bg-background border border-white/10 rounded-sm text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <Button data-testid="fb-submit-btn" type="submit" disabled={loading} className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider rounded-sm glow-primary">
              {loading ? <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" /> : <><Send className="w-4 h-4 mr-2" />Submit Feedback</>}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
