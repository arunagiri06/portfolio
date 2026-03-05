import { useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Star, Send, CheckCircle, MessageSquare } from "lucide-react";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserFeedbackPage() {
  const [form, setForm] = useState({ member_name: "", email: "", rating: 5, message: "", category: "general" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/feedback`, { ...form, rating: Number(form.rating) });
      setSubmitted(true);
      toast.success("Feedback submitted successfully!");
    } catch {
      toast.error("Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="user-feedback-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Feedback</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">Share your gym experience with us</p>
      </div>

      <div className="max-w-xl">
        {submitted ? (
          <Card className="glass-dark rounded-xl animate-scale-in">
            <CardContent className="p-8 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-emerald-400" strokeWidth={2} />
              </div>
              <h2 className="font-heading text-2xl font-bold tracking-tight uppercase text-foreground">Thank You!</h2>
              <p className="text-sm text-muted-foreground">Your feedback has been submitted successfully.</p>
              <Button
                data-testid="submit-another-btn"
                onClick={() => { setSubmitted(false); setForm({ member_name: "", email: "", rating: 5, message: "", category: "general" }); }}
                variant="outline"
                className="font-bold uppercase tracking-wider rounded-xl border-white/10 hover:bg-white/[0.03]"
              >
                Submit Another
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="glass-dark rounded-xl animate-slide-up" style={{animationDelay: '0.1s'}}>
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-400" strokeWidth={2} />
                Submit Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Your Name</Label>
                  <Input data-testid="user-fb-name" required value={form.member_name} onChange={(e) => setForm({...form, member_name: e.target.value})} placeholder="Enter your name" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Email (optional)</Label>
                  <Input data-testid="user-fb-email" type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="your@email.com" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({...form, category: v})}>
                    <SelectTrigger className="bg-white/[0.03] border-white/10 rounded-xl"><SelectValue /></SelectTrigger>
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
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Rating</Label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} type="button" data-testid={`user-fb-star-${s}`} onClick={() => setForm({...form, rating: s})} className="p-1 transition-transform hover:scale-110">
                        <Star className={`w-7 h-7 ${s <= form.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30"}`} strokeWidth={2} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Your Feedback</Label>
                  <textarea
                    data-testid="user-fb-message"
                    required
                    value={form.message}
                    onChange={(e) => setForm({...form, message: e.target.value})}
                    placeholder="Tell us about your experience..."
                    rows={4}
                    className="w-full px-3 py-2 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-400/20 focus:border-emerald-400/40 resize-none"
                  />
                </div>
                <Button
                  data-testid="user-fb-submit"
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl"
                >
                  {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Send className="w-4 h-4 mr-2" />Submit Feedback</>}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
