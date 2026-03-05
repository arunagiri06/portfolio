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
import { Flame, Calculator, Search } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserCaloriePage() {
  const [bmrForm, setBmrForm] = useState({ age: 25, gender: "male", weight_kg: 70, height_cm: 170, activity_level: "moderate" });
  const [results, setResults] = useState(null);
  const [foods, setFoods] = useState([]);
  const [foodSearch, setFoodSearch] = useState("");

  useEffect(() => {
    axios.get(`${API}/calorie/food-items`).then((res) => setFoods(res.data)).catch(() => {});
  }, []);

  const calculate = async () => {
    try {
      const res = await axios.post(`${API}/calorie/calculate-bmr`, { ...bmrForm, age: Number(bmrForm.age), weight_kg: Number(bmrForm.weight_kg), height_cm: Number(bmrForm.height_cm) });
      setResults(res.data);
    } catch { toast.error("Calculation failed"); }
  };

  const filteredFoods = foods.filter((f) => f.name.toLowerCase().includes(foodSearch.toLowerCase()));

  return (
    <div data-testid="user-calorie-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Calorie Calculator</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">BMR/TDEE calculator and food calorie tracker</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BMR Calculator */}
        <Card className="glass-dark rounded-xl animate-slide-up" style={{animationDelay: '0.1s'}}>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" strokeWidth={2} />
              BMR / TDEE Calculator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Age</Label>
                <Input type="number" value={bmrForm.age} onChange={(e) => setBmrForm({...bmrForm, age: e.target.value})} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Gender</Label>
                <Select value={bmrForm.gender} onValueChange={(v) => setBmrForm({...bmrForm, gender: v})}>
                  <SelectTrigger className="bg-white/[0.03] border-white/10 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight (kg)</Label>
                <Input type="number" value={bmrForm.weight_kg} onChange={(e) => setBmrForm({...bmrForm, weight_kg: e.target.value})} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Height (cm)</Label>
                <Input type="number" value={bmrForm.height_cm} onChange={(e) => setBmrForm({...bmrForm, height_cm: e.target.value})} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Activity Level</Label>
              <Select value={bmrForm.activity_level} onValueChange={(v) => setBmrForm({...bmrForm, activity_level: v})}>
                <SelectTrigger className="bg-white/[0.03] border-white/10 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sedentary">Sedentary</SelectItem>
                  <SelectItem value="light">Light (1-3 days/week)</SelectItem>
                  <SelectItem value="moderate">Moderate (3-5 days/week)</SelectItem>
                  <SelectItem value="active">Active (6-7 days/week)</SelectItem>
                  <SelectItem value="very_active">Very Active (2x/day)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={calculate} className="w-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl">Calculate</Button>
            {results && (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-emerald-500/10 rounded-xl text-center">
                  <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">BMR</p>
                  <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">{results.bmr}</p>
                  <p className="text-[10px] text-muted-foreground">cal/day</p>
                </div>
                <div className="p-3 bg-emerald-500/10 rounded-xl text-center">
                  <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">TDEE</p>
                  <p className="text-2xl font-bold font-heading tracking-tighter text-emerald-400">{results.tdee}</p>
                  <p className="text-[10px] text-muted-foreground">cal/day</p>
                </div>
                <div className="p-3 bg-primary/10 rounded-xl text-center">
                  <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight Loss</p>
                  <p className="text-xl font-bold font-heading tracking-tighter text-primary">{results.weight_loss}</p>
                </div>
                <div className="p-3 bg-amber-500/10 rounded-xl text-center">
                  <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight Gain</p>
                  <p className="text-xl font-bold font-heading tracking-tighter text-amber-400">{results.weight_gain}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Food Database */}
        <Card className="glass-dark rounded-xl animate-slide-up" style={{animationDelay: '0.15s'}}>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400" strokeWidth={2} />
              Food Calorie Database
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search foods..." value={foodSearch} onChange={(e) => setFoodSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
            </div>
            <div className="max-h-[440px] overflow-y-auto space-y-1.5">
              {filteredFoods.map((f, i) => (
                <div key={i} className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                  <div>
                    <p className="text-sm font-medium text-foreground">{f.name}</p>
                    <p className="text-[10px] text-muted-foreground">{f.serving} | P:{f.protein}g C:{f.carbs}g F:{f.fat}g</p>
                  </div>
                  <span className="text-sm font-bold text-amber-400">{f.calories} cal</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
