import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, Lock, User, Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-testid="login-page"
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, hsl(220, 25%, 5%) 0%, hsl(220, 20%, 8%) 50%, hsl(220, 25%, 5%) 100%)',
      }}
    >
      {/* Crystal orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-[20%] w-[500px] h-[500px] bg-primary/[0.06] rounded-full blur-[120px] crystal-orb" />
        <div className="absolute bottom-[15%] right-[15%] w-[400px] h-[400px] bg-violet-500/[0.05] rounded-full blur-[100px] crystal-orb-2" />
        <div className="absolute top-[50%] left-[60%] w-[300px] h-[300px] bg-emerald-500/[0.04] rounded-full blur-[80px] crystal-orb-3" />
      </div>

      <Card className="w-full max-w-md glass-dark rounded-2xl relative z-10 animate-fade-in border-primary/10">
        <CardContent className="p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-cyan-400 rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-primary/20">
              <Zap className="w-9 h-9 text-white" strokeWidth={2.5} />
            </div>
            <h1 className="font-heading text-3xl font-black tracking-tighter uppercase text-foreground">
              IronForge
            </h1>
            <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-primary/50 mt-1">
              Admin Login
            </p>
          </div>

          {/* Error */}
          {error && (
            <div data-testid="login-error" className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
              <p className="text-sm text-red-400 font-medium">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">
                Username
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  data-testid="login-username-input"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="pl-9 bg-white/[0.03] border-white/10 rounded-xl h-11 focus:border-primary/40 focus:ring-primary/20"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  data-testid="login-password-input"
                  required
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="pl-9 pr-10 bg-white/[0.03] border-white/10 rounded-xl h-11 focus:border-primary/40 focus:ring-primary/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button
              data-testid="login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow transition-all"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/5 text-center space-y-3">
            <p className="text-[9px] text-muted-foreground/50 tracking-wider uppercase">
              Secured Admin Access Only
            </p>
            <button
              data-testid="login-back-home"
              onClick={() => navigate("/")}
              className="flex items-center gap-1.5 mx-auto text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Module Selection
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
