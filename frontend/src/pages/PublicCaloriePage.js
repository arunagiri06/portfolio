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
import { Zap, Flame, Calculator, Search, Plus, ArrowLeft } from "lucide-react";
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
    <div data-testid="public-calorie-page" className="min-h-screen bg-background">
      <div className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center"><Zap className="w-5 h-5 text-primary-foreground" /></div>
            <h1 className="font-heading text-lg font-bold tracking-tight uppercase">IronForge Calorie Calculator</h1>
          </div>
          <Button onClick={() => navigate("/portal")} variant="secondary" size="sm" className="font-bold uppercase tracking-wider rounded-sm text-xs">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />Back to Portal
          </Button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* BMR Calculator */}
          <Card className="bg-card border border-white/10 shadow-none rounded-sm">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" />BMR / TDEE Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Age</Label>
                  <Input type="number" value={bmrForm.age} onChange={(e) => setBmrForm({...bmrForm, age: e.target.value})} className="bg-background border-white/10 rounded-sm" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Gender</Label>
                  <Select value={bmrForm.gender} onValueChange={(v) => setBmrForm({...bmrForm, gender: v})}>
                    <SelectTrigger className="bg-background border-white/10 rounded-sm"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight (kg)</Label>
                  <Input type="number" value={bmrForm.weight_kg} onChange={(e) => setBmrForm({...bmrForm, weight_kg: e.target.value})} className="bg-background border-white/10 rounded-sm" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Height (cm)</Label>
                  <Input type="number" value={bmrForm.height_cm} onChange={(e) => setBmrForm({...bmrForm, height_cm: e.target.value})} className="bg-background border-white/10 rounded-sm" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Activity Level</Label>
                <Select value={bmrForm.activity_level} onValueChange={(v) => setBmrForm({...bmrForm, activity_level: v})}>
                  <SelectTrigger className="bg-background border-white/10 rounded-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedentary">Sedentary</SelectItem>
                    <SelectItem value="light">Light (1-3 days/week)</SelectItem>
                    <SelectItem value="moderate">Moderate (3-5 days/week)</SelectItem>
                    <SelectItem value="active">Active (6-7 days/week)</SelectItem>
                    <SelectItem value="very_active">Very Active (2x/day)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={calculate} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider rounded-sm glow-primary">Calculate</Button>
              {results && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 bg-secondary rounded-sm text-center">
                    <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">BMR</p>
                    <p className="text-2xl font-bold font-heading tracking-tighter">{results.bmr}</p>
                    <p className="text-[10px] text-muted-foreground">cal/day</p>
                  </div>
                  <div className="p-3 bg-secondary rounded-sm text-center">
                    <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">TDEE</p>
                    <p className="text-2xl font-bold font-heading tracking-tighter text-primary">{results.tdee}</p>
                    <p className="text-[10px] text-muted-foreground">cal/day</p>
                  </div>
                  <div className="p-3 bg-success/10 rounded-sm text-center">
                    <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight Loss</p>
                    <p className="text-xl font-bold font-heading tracking-tighter text-success">{results.weight_loss}</p>
                  </div>
                  <div className="p-3 bg-warning/10 rounded-sm text-center">
                    <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight Gain</p>
                    <p className="text-xl font-bold font-heading tracking-tighter text-warning">{results.weight_gain}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Food Database */}
          <Card className="bg-card border border-white/10 shadow-none rounded-sm">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase flex items-center gap-2">
                <Flame className="w-5 h-5 text-warning" />Food Calorie Database
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search foods..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-background border-white/10 rounded-sm" />
              </div>
              <div className="max-h-[400px] overflow-y-auto space-y-1">
                {filtered.map((f, i) => (
                  <div key={i} className="flex items-center justify-between py-2 px-3 border border-white/5 rounded-sm">
                    <div>
                      <p className="text-sm font-medium">{f.name}</p>
                      <p className="text-[10px] text-muted-foreground">{f.serving} | P:{f.protein}g C:{f.carbs}g F:{f.fat}g</p>
                    </div>
                    <span className="text-sm font-bold text-warning">{f.calories} cal</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
