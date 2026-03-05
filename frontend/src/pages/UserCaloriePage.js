import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Flame, Calculator, Search, Camera, Upload, Loader2, X } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserCaloriePage() {
  const [tab, setTab] = useState("calculator");
  const [bmrForm, setBmrForm] = useState({ age: 25, gender: "male", weight_kg: 70, height_cm: 170, activity_level: "moderate" });
  const [results, setResults] = useState(null);
  const [foods, setFoods] = useState([]);
  const [foodSearch, setFoodSearch] = useState("");
  const [preview, setPreview] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    axios.get(`${API}/calorie/food-items`).then((r) => setFoods(r.data)).catch(() => {});
  }, []);

  const calculate = async () => {
    try {
      const res = await axios.post(`${API}/calorie/calculate-bmr`, { ...bmrForm, age: Number(bmrForm.age), weight_kg: Number(bmrForm.weight_kg), height_cm: Number(bmrForm.height_cm) });
      setResults(res.data);
    } catch { toast.error("Calculation failed"); }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target.result);
      setScanResult(null);
    };
    reader.readAsDataURL(file);
  };

  const scanFood = async () => {
    if (!preview) return;
    setScanning(true);
    setScanResult(null);
    try {
      const base64 = preview.split(",")[1];
      const res = await axios.post(`${API}/public/analyze-food`, { image_base64: base64 });
      setScanResult(res.data);
      toast.success("Food analysis complete!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Analysis failed");
    } finally {
      setScanning(false);
    }
  };

  const clearScan = () => { setPreview(null); setScanResult(null); };
  const filteredFoods = foods.filter((f) => f.name.toLowerCase().includes(foodSearch.toLowerCase()));

  return (
    <div data-testid="user-calorie-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Calories</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">BMR calculator, food database, and AI food scanner</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 animate-fade-in" style={{animationDelay: '0.1s'}}>
        {[
          { id: "calculator", icon: Calculator, label: "Calculator" },
          { id: "scanner", icon: Camera, label: "Food Scanner" },
          { id: "database", icon: Search, label: "Food Database" },
        ].map((t) => (
          <Button key={t.id} data-testid={`calorie-tab-${t.id}`} onClick={() => setTab(t.id)} className={`font-bold uppercase tracking-wider rounded-xl transition-all ${tab === t.id ? "bg-gradient-to-r from-emerald-400 to-teal-400 text-white shadow-lg shadow-emerald-500/20" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
            <t.icon className="w-4 h-4 mr-2" />{t.label}
          </Button>
        ))}
      </div>

      {/* BMR Calculator */}
      {tab === "calculator" && (
        <div className="max-w-xl animate-slide-up">
          <Card className="glass-dark rounded-xl">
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
              <Button data-testid="bmr-calculate-btn" onClick={calculate} className="w-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl">Calculate</Button>
              {results && (
                <div className="grid grid-cols-2 gap-3 pt-2 animate-scale-in">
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
        </div>
      )}

      {/* AI Food Scanner */}
      {tab === "scanner" && (
        <div className="max-w-2xl animate-slide-up">
          <Card className="glass-dark rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-400" strokeWidth={2} />
                AI Food Scanner
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground">Upload a photo of your food and our AI will estimate the calories and nutritional content.</p>

              {!preview ? (
                <div
                  data-testid="food-upload-area"
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-white/10 rounded-xl p-10 text-center cursor-pointer hover:border-emerald-400/30 transition-colors"
                >
                  <Upload className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground font-medium">Click to upload food image</p>
                  <p className="text-[10px] text-muted-foreground/50 mt-1">JPG, PNG up to 5MB</p>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden">
                    <img src={preview} alt="Food" className="w-full max-h-[300px] object-cover rounded-xl" />
                    <button onClick={clearScan} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <Button
                    data-testid="scan-food-btn"
                    onClick={scanFood}
                    disabled={scanning}
                    className="w-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl"
                  >
                    {scanning ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Analyzing...</> : <><Camera className="w-4 h-4 mr-2" />Scan Food</>}
                  </Button>
                </div>
              )}

              {/* Scan Results */}
              {scanResult && (
                <div className="space-y-3 animate-slide-up">
                  <div className="p-4 bg-emerald-500/10 rounded-xl text-center">
                    <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Total Calories</p>
                    <p className="text-4xl font-black font-heading tracking-tighter text-emerald-400">{scanResult.total_calories}</p>
                    <p className="text-xs text-muted-foreground">kcal</p>
                  </div>
                  {scanResult.items && scanResult.items.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Detected Items</p>
                      {scanResult.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                          <div>
                            <p className="text-sm font-medium text-foreground capitalize">{item.name}</p>
                            <p className="text-[10px] text-muted-foreground">{item.serving} | P:{item.protein}g C:{item.carbs}g F:{item.fat}g</p>
                          </div>
                          <span className="text-sm font-bold text-amber-400">{item.calories} cal</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Food Database */}
      {tab === "database" && (
        <div className="max-w-xl animate-slide-up">
          <Card className="glass-dark rounded-xl">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" strokeWidth={2} />
                Food Calorie Database
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input data-testid="food-db-search" placeholder="Search foods..." value={foodSearch} onChange={(e) => setFoodSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40" />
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
      )}
    </div>
  );
}
