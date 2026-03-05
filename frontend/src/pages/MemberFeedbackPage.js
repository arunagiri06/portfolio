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
      <div className="min-h-screen crystal-light-bg flex items-center justify-center p-4">
        <div className="glass-light rounded-2xl w-full max-w-md p-8 text-center space-y-4 animate-fade-in shadow-xl">
          <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-emerald-500" strokeWidth={2} />
          </div>
          <h2 className="font-heading text-2xl font-bold tracking-tight uppercase text-slate-900">Thank You!</h2>
          <p className="text-sm text-slate-500">Your feedback has been submitted successfully.</p>
          <Button data-testid="submit-another-btn" onClick={() => { setSubmitted(false); setForm({ member_name: "", email: "", rating: 5, message: "", category: "general" }); }} variant="outline" className="font-bold uppercase tracking-wider rounded-xl border-slate-200 text-slate-600 hover:text-slate-900">
            Submit Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="member-feedback-page" className="min-h-screen crystal-light-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Crystal orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[20%] left-[20%] w-[400px] h-[400px] bg-sky-300/20 rounded-full blur-[100px] crystal-orb" />
        <div className="absolute bottom-[20%] right-[20%] w-[300px] h-[300px] bg-violet-300/15 rounded-full blur-[80px] crystal-orb-2" />
      </div>

      <div className="glass-light rounded-2xl w-full max-w-md relative z-10 animate-fade-in shadow-xl">
        <div className="p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl flex items-center justify-center mb-3 shadow-lg shadow-sky-500/20">
              <Zap className="w-7 h-7 text-white" strokeWidth={2.5} />
            </div>
            <h1 className="font-heading text-2xl font-black tracking-tighter uppercase text-slate-900">IronForge</h1>
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-sky-500 mt-1">Member Feedback</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Your Name</Label>
              <Input data-testid="fb-name-input" required value={form.member_name} onChange={(e) => setForm({ ...form, member_name: e.target.value })} placeholder="Enter your name" className="bg-white border-slate-200 rounded-xl text-slate-900 focus:border-sky-400" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Email (optional)</Label>
              <Input data-testid="fb-email-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" className="bg-white border-slate-200 rounded-xl text-slate-900 focus:border-sky-400" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger data-testid="fb-category-select" className="bg-white border-slate-200 rounded-xl text-slate-900"><SelectValue /></SelectTrigger>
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
              <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Rating</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" data-testid={`fb-star-${s}`} onClick={() => setForm({ ...form, rating: s })} className="p-1 transition-transform hover:scale-110">
                    <Star className={`w-7 h-7 ${s <= form.rating ? "text-amber-400 fill-amber-400" : "text-slate-300"}`} strokeWidth={2} />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Your Feedback</Label>
              <textarea
                data-testid="fb-message-input"
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about your experience..."
                rows={4}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-200 focus:border-sky-400 resize-none"
              />
            </div>
            <Button data-testid="fb-submit-btn" type="submit" disabled={loading} className="w-full h-11 bg-gradient-to-r from-sky-500 to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-sky-500/20">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Send className="w-4 h-4 mr-2" />Submit Feedback</>}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
