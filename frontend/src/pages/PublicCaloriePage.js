import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Zap, Flame, Calculator, Search, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PublicCaloriePage() {
  const navigate = useNavigate();
  const [bmrForm, setBmrForm] = useState({ age: 25, gender: "male", weight_kg: 70, height_cm: 170, activity_level: "moderate" });
  const [results, setResults] = useState(null);
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    axios.get(`${API}/calorie/food-items`).then((res) => setFoods(res.data)).catch(() => {});
  }, []);

  const calculate = async () => {
    try {
      const res = await axios.post(`${API}/calorie/calculate-bmr`, { ...bmrForm, age: Number(bmrForm.age), weight_kg: Number(bmrForm.weight_kg), height_cm: Number(bmrForm.height_cm) });
      setResults(res.data);
    } catch (err) { toast.error("Calculation failed"); }
  };

  const filtered = foods.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div data-testid="public-calorie-page" className="min-h-screen crystal-light-bg">
      {/* Header */}
      <div className="sticky top-0 z-50 border-b border-slate-200/50" style={{ background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(20px)' }}>
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
              <Zap className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <h1 className="font-heading text-lg font-bold tracking-tight uppercase text-slate-900">IronForge Calorie Calculator</h1>
          </div>
          <Button onClick={() => navigate("/portal")} variant="outline" size="sm" className="font-bold uppercase tracking-wider rounded-xl text-xs border-slate-200 text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />Back to Portal
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* BMR Calculator */}
          <div className="glass-light glass-light-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <Calculator className="w-5 h-5 text-sky-500" />
              <h2 className="font-heading text-xl font-bold tracking-wide uppercase text-slate-900">BMR / TDEE Calculator</h2>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Age</Label>
                  <Input type="number" value={bmrForm.age} onChange={(e) => setBmrForm({...bmrForm, age: e.target.value})} className="bg-white border-slate-200 rounded-xl text-slate-900 focus:border-sky-400" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Gender</Label>
                  <Select value={bmrForm.gender} onValueChange={(v) => setBmrForm({...bmrForm, gender: v})}>
                    <SelectTrigger className="bg-white border-slate-200 rounded-xl text-slate-900"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Weight (kg)</Label>
                  <Input type="number" value={bmrForm.weight_kg} onChange={(e) => setBmrForm({...bmrForm, weight_kg: e.target.value})} className="bg-white border-slate-200 rounded-xl text-slate-900 focus:border-sky-400" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Height (cm)</Label>
                  <Input type="number" value={bmrForm.height_cm} onChange={(e) => setBmrForm({...bmrForm, height_cm: e.target.value})} className="bg-white border-slate-200 rounded-xl text-slate-900 focus:border-sky-400" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Activity Level</Label>
                <Select value={bmrForm.activity_level} onValueChange={(v) => setBmrForm({...bmrForm, activity_level: v})}>
                  <SelectTrigger className="bg-white border-slate-200 rounded-xl text-slate-900"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedentary">Sedentary</SelectItem>
                    <SelectItem value="light">Light (1-3 days/week)</SelectItem>
                    <SelectItem value="moderate">Moderate (3-5 days/week)</SelectItem>
                    <SelectItem value="active">Active (6-7 days/week)</SelectItem>
                    <SelectItem value="very_active">Very Active (2x/day)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={calculate} className="w-full bg-gradient-to-r from-sky-500 to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-sky-500/20">Calculate</Button>
              {results && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 bg-sky-50 rounded-xl text-center">
                    <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">BMR</p>
                    <p className="text-2xl font-bold font-heading tracking-tighter text-slate-900">{results.bmr}</p>
                    <p className="text-[10px] text-slate-400">cal/day</p>
                  </div>
                  <div className="p-3 bg-sky-50 rounded-xl text-center">
                    <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">TDEE</p>
                    <p className="text-2xl font-bold font-heading tracking-tighter text-sky-600">{results.tdee}</p>
                    <p className="text-[10px] text-slate-400">cal/day</p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl text-center">
                    <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Weight Loss</p>
                    <p className="text-xl font-bold font-heading tracking-tighter text-emerald-600">{results.weight_loss}</p>
                  </div>
                  <div className="p-3 bg-amber-50 rounded-xl text-center">
                    <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-slate-500">Weight Gain</p>
                    <p className="text-xl font-bold font-heading tracking-tighter text-amber-600">{results.weight_gain}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Food Database */}
          <div className="glass-light glass-light-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <Flame className="w-5 h-5 text-amber-500" />
              <h2 className="font-heading text-xl font-bold tracking-wide uppercase text-slate-900">Food Calorie Database</h2>
            </div>
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input placeholder="Search foods..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white border-slate-200 rounded-xl text-slate-900 focus:border-sky-400" />
              </div>
              <div className="max-h-[400px] overflow-y-auto space-y-1.5">
                {filtered.map((f, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-white border border-slate-100 hover:border-sky-200 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{f.name}</p>
                      <p className="text-[10px] text-slate-400">{f.serving} | P:{f.protein}g C:{f.carbs}g F:{f.fat}g</p>
                    </div>
                    <span className="text-sm font-bold text-amber-500">{f.calories} cal</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
