import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Flame, Calculator, Search, Plus, Trash2, Activity, Camera, Loader2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const BMRCalculator = () => {
  const [bmrForm, setBmrForm] = useState({
    age: 25, gender: "male", weight_kg: 70, height_cm: 170, activity_level: "moderate",
  });
  const [results, setResults] = useState(null);

  const calculate = async () => {
    try {
      const res = await axios.post(`${API}/calorie/calculate-bmr`, {
        ...bmrForm, age: Number(bmrForm.age), weight_kg: Number(bmrForm.weight_kg), height_cm: Number(bmrForm.height_cm),
      });
      setResults(res.data);
    } catch (err) {
      toast.error("Calculation failed");
    }
  };

  return (
    <Card className="glass-dark rounded-xl">
      <CardHeader className="pb-3">
        <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" strokeWidth={2} />
          BMR / TDEE Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Age</Label>
            <Input data-testid="bmr-age-input" type="number" value={bmrForm.age} onChange={(e) => setBmrForm({ ...bmrForm, age: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Gender</Label>
            <Select value={bmrForm.gender} onValueChange={(v) => setBmrForm({ ...bmrForm, gender: v })}>
              <SelectTrigger data-testid="bmr-gender-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight (kg)</Label>
            <Input data-testid="bmr-weight-input" type="number" value={bmrForm.weight_kg} onChange={(e) => setBmrForm({ ...bmrForm, weight_kg: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Height (cm)</Label>
            <Input data-testid="bmr-height-input" type="number" value={bmrForm.height_cm} onChange={(e) => setBmrForm({ ...bmrForm, height_cm: e.target.value })} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
          </div>
          <div className="space-y-1.5 col-span-2">
            <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Activity Level</Label>
            <Select value={bmrForm.activity_level} onValueChange={(v) => setBmrForm({ ...bmrForm, activity_level: v })}>
              <SelectTrigger data-testid="bmr-activity-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sedentary">Sedentary (little/no exercise)</SelectItem>
                <SelectItem value="light">Light (1-3 days/week)</SelectItem>
                <SelectItem value="moderate">Moderate (3-5 days/week)</SelectItem>
                <SelectItem value="active">Active (6-7 days/week)</SelectItem>
                <SelectItem value="very_active">Very Active (2x/day)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button data-testid="calculate-bmr-btn" onClick={calculate} className="w-full bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
          Calculate
        </Button>
        {results && (
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-secondary rounded-xl text-center">
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">BMR</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">{results.bmr}</p>
              <p className="text-[10px] text-muted-foreground">cal/day</p>
            </div>
            <div className="p-3 bg-secondary rounded-xl text-center">
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">TDEE</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-primary">{results.tdee}</p>
              <p className="text-[10px] text-muted-foreground">cal/day</p>
            </div>
            <div className="p-3 bg-success/10 rounded-xl text-center">
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight Loss</p>
              <p className="text-xl font-bold font-heading tracking-tighter text-success">{results.weight_loss}</p>
              <p className="text-[10px] text-muted-foreground">cal/day (-500)</p>
            </div>
            <div className="p-3 bg-warning/10 rounded-xl text-center">
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Weight Gain</p>
              <p className="text-xl font-bold font-heading tracking-tighter text-warning">{results.weight_gain}</p>
              <p className="text-[10px] text-muted-foreground">cal/day (+500)</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const PhotoAnalyzer = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target.result.split(",")[1];
      setPreview(ev.target.result);
      setAnalyzing(true);
      setResults(null);
      try {
        const res = await axios.post(`${API}/calorie/analyze-photo`, { image_base64: base64 });
        setResults(res.data);
      } catch (err) {
        toast.error(err.response?.data?.detail || "Analysis failed");
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <Card className="glass-dark rounded-xl">
      <CardHeader className="pb-3">
        <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" strokeWidth={2} />
          AI Food Scanner
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-primary/30 transition-colors">
          <input
            data-testid="food-photo-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            id="food-photo"
          />
          <label htmlFor="food-photo" className="cursor-pointer space-y-2 block">
            {preview ? (
              <img src={preview} alt="Food" className="w-full h-40 object-cover rounded-xl" />
            ) : (
              <>
                <Camera className="w-10 h-10 text-muted-foreground mx-auto" strokeWidth={1.5} />
                <p className="text-sm text-muted-foreground">Click to upload food photo</p>
                <p className="text-[10px] text-muted-foreground">JPEG, PNG, WEBP supported</p>
              </>
            )}
          </label>
        </div>
        {analyzing && (
          <div className="flex items-center justify-center gap-2 py-4">
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
            <span className="text-sm text-muted-foreground">Analyzing food...</span>
          </div>
        )}
        {results && results.items && results.items.length > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Detected Foods</p>
              <span className="text-lg font-bold font-heading tracking-tighter text-warning">{results.total_calories} cal</span>
            </div>
            {results.items.map((item, i) => (
              <div key={i} data-testid={`detected-food-${i}`} className="flex items-center justify-between py-2 px-3 bg-secondary/50 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-foreground">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {item.serving} | P:{item.protein}g C:{item.carbs}g F:{item.fat}g
                  </p>
                </div>
                <span className="text-sm font-bold text-warning">{item.calories} cal</span>
              </div>
            ))}
          </div>
        )}
        {results && results.raw_response && (
          <p className="text-xs text-muted-foreground">{results.raw_response}</p>
        )}
      </CardContent>
    </Card>
  );
};

const FoodDatabase = () => {
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("calorie_cart") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    axios.get(`${API}/calorie/food-items`).then((res) => setFoods(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem("calorie_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (food) => {
    setCart([...cart, { ...food, qty: 1 }]);
    toast.success(`Added ${food.name}`);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const totalCalories = cart.reduce((sum, item) => sum + item.calories * item.qty, 0);

  const saveLog = async () => {
    if (cart.length === 0) return;
    try {
      await axios.post(`${API}/calorie/logs`, {
        member_name: "Admin",
        date: new Date().toISOString().split("T")[0],
        items: cart.map((c) => `${c.name} x${c.qty}`).join(", "),
        total_calories: totalCalories,
      });
      toast.success("Calorie log saved!");
      setCart([]);
      localStorage.removeItem("calorie_cart");
    } catch (err) {
      toast.error("Failed to save log");
    }
  };

  const filtered = foods.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <Card className="glass-dark rounded-xl">
        <CardHeader className="pb-3">
          <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
            <Flame className="w-5 h-5 text-warning" strokeWidth={2} />
            Food Calorie Database
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input data-testid="food-search-input" placeholder="Search foods..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
          </div>
          <div className="max-h-[300px] overflow-y-auto space-y-1">
            {filtered.map((f, i) => (
              <div key={i} data-testid={`food-item-${i}`} className="flex items-center justify-between py-2 px-3 border border-white/5 rounded-xl hover:border-primary/30 transition-colors duration-200">
                <div>
                  <p className="text-sm font-medium text-foreground">{f.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {f.serving} | P:{f.protein}g C:{f.carbs}g F:{f.fat}g
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-warning">{f.calories} cal</span>
                  <Button data-testid={`add-food-${i}`} size="sm" className="h-7 bg-primary/10 text-primary hover:bg-primary/20 font-bold rounded-xl text-[10px]" onClick={() => addToCart(f)}>
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daily Intake Cart */}
      <Card className="glass-dark rounded-xl">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <Activity className="w-5 h-5 text-success" strokeWidth={2} />
              Today's Intake
            </CardTitle>
            <span className="text-2xl font-bold font-heading tracking-tighter text-warning">{totalCalories} cal</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {cart.map((item, i) => (
            <div key={i} data-testid={`cart-item-${i}`} className="flex items-center justify-between py-1.5 px-3 bg-secondary/50 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{item.name}</span>
                <Input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) => {
                    const newCart = [...cart];
                    newCart[i].qty = Math.max(1, Number(e.target.value));
                    setCart(newCart);
                  }}
                  className="w-14 h-7 text-xs bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40 text-center"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-warning">{item.calories * item.qty} cal</span>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(i)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>
          ))}
          {cart.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">Add foods from above to track</p>}
          {cart.length > 0 && (
            <Button data-testid="save-calorie-log-btn" onClick={saveLog} className="w-full mt-2 bg-success/10 text-success hover:bg-success/20 font-bold uppercase tracking-wider rounded-xl">
              Save Daily Log
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default function CaloriePage() {
  const [logs, setLogs] = useState([]);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/calorie/logs`);
      setLogs(res.data);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const deleteLog = async (id) => {
    try {
      await axios.delete(`${API}/calorie/logs/${id}`);
      toast.success("Log deleted");
      fetchLogs();
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  return (
    <div data-testid="calorie-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">
          Calorie Calculator
        </h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">
          BMR/TDEE calculator and food calorie tracker
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <BMRCalculator />
          <PhotoAnalyzer />
        </div>
        <FoodDatabase />
      </div>

      {/* Calorie Logs */}
      {logs.length > 0 && (
        <Card className="glass-dark rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground">
              Calorie Logs
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Date</TableHead>
                  <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Items</TableHead>
                  <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Total Calories</TableHead>
                  <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((l, i) => (
                  <TableRow key={l.id} data-testid={`calorie-log-${i}`} className="border-white/5">
                    <TableCell className="text-sm">{l.date}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[300px] truncate">{l.items}</TableCell>
                    <TableCell className="text-sm font-bold text-warning">{l.total_calories} cal</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteLog(l.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
