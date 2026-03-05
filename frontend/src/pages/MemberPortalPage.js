import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Mail,
  CalendarCheck,
  Target,
  Clock,
  LogOut,
  Flame,
  Trophy,
  Activity,
  ChevronRight,
  Dumbbell,
  TrendingUp,
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StatCard = ({ icon: Icon, label, value, subtext, color = "emerald" }) => (
  <div className="glass-dark rounded-xl p-4 border border-white/5 hover:border-emerald-400/20 transition-all">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
      </div>
      <div className={`w-10 h-10 rounded-lg bg-${color}-500/10 flex items-center justify-center`}>
        <Icon className={`w-5 h-5 text-${color}-400`} />
      </div>
    </div>
  </div>
);

const LoginForm = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(`${API}/member/login`, { email: email.trim() });
      localStorage.setItem("member_token", res.data.token);
      onLogin(res.data.member);
      toast.success(`Welcome back, ${res.data.member.name}!`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login failed. Check your email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="member-login-form" className="min-h-[calc(100vh-100px)] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="glass-dark rounded-2xl p-8 border border-white/10 animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-400 to-teal-400 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-4">
              <User className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-heading text-2xl font-bold uppercase tracking-tight">Member Portal</h1>
            <p className="text-sm text-muted-foreground mt-2">Access your attendance history & progress</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  data-testid="member-email-input"
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-white/[0.03] border-white/10 rounded-xl h-12"
                />
              </div>
            </div>
            <Button
              data-testid="member-login-btn"
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold uppercase tracking-wider rounded-xl"
            >
              {loading ? "Signing in..." : "Access My Portal"}
            </Button>
          </form>
          <p className="text-xs text-muted-foreground text-center mt-6">
            Use the email address registered with IronForge
          </p>
        </div>
      </div>
    </div>
  );
};

const MemberDashboard = ({ member, onLogout }) => {
  const [stats, setStats] = useState(null);
  const [attendance, setAttendance] = useState({ records: [], stats: {} });
  const [workoutLogs, setWorkoutLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuthHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("member_token")}` });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, attRes, logsRes] = await Promise.all([
          axios.get(`${API}/member/stats`, { headers: getAuthHeader() }),
          axios.get(`${API}/member/attendance`, { headers: getAuthHeader() }),
          axios.get(`${API}/member/workout-logs`, { headers: getAuthHeader() }),
        ]);
        setStats(statsRes.data);
        setAttendance(attRes.data);
        setWorkoutLogs(logsRes.data);
      } catch (err) {
        if (err.response?.status === 401) {
          onLogout();
          toast.error("Session expired. Please login again.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("member_token");
    onLogout();
    toast.success("Logged out successfully");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statusColor = member.membership_status === "active" ? "emerald" : member.membership_status === "frozen" ? "amber" : "red";

  return (
    <div data-testid="member-dashboard" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <User className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold uppercase tracking-tight">{member.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 rounded-full bg-${statusColor}-500/10 text-${statusColor}-400`}>
                {member.membership_status}
              </Badge>
              <span className="text-xs text-muted-foreground">{member.membership_plan || "No Plan"}</span>
            </div>
          </div>
        </div>
        <Button
          data-testid="member-logout-btn"
          onClick={handleLogout}
          variant="outline"
          className="border-white/10 hover:bg-white/5 gap-2"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <StatCard icon={CalendarCheck} label="Total Visits" value={stats?.total_visits || 0} subtext="All time" />
        <StatCard icon={Flame} label="This Month" value={stats?.this_month_visits || 0} subtext="Gym visits" color="amber" />
        <StatCard icon={Trophy} label="Streak" value={`${attendance.stats?.current_streak || 0} days`} subtext="Keep it up!" color="purple" />
        <StatCard icon={Dumbbell} label="Workouts" value={stats?.total_workouts || 0} subtext={`${stats?.total_workout_minutes || 0} min total`} color="blue" />
      </div>

      {/* Weekly Activity Chart */}
      {stats?.weekly_activity && (
        <div className="glass-dark rounded-xl p-5 border border-white/5 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider">Weekly Activity</h2>
          </div>
          <div className="flex items-end justify-between gap-2 h-[100px]">
            {stats.weekly_activity.map((day, i) => {
              const maxVal = Math.max(...stats.weekly_activity.map(d => d.visits + d.workouts), 1);
              const height = ((day.visits + day.workouts) / maxVal) * 100;
              const isToday = i === 6;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col items-center" style={{ height: "80px" }}>
                    <div
                      className={`w-full max-w-[40px] rounded-t-lg transition-all ${isToday ? "bg-gradient-to-t from-emerald-500 to-teal-400" : "bg-emerald-500/30"}`}
                      style={{ height: `${Math.max(height, 4)}%` }}
                    />
                  </div>
                  <span className={`text-[10px] uppercase ${isToday ? "text-emerald-400 font-bold" : "text-muted-foreground"}`}>
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Two Column Layout */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Attendance */}
        <div className="glass-dark rounded-xl p-5 border border-white/5 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
              <h2 className="font-heading text-sm font-bold uppercase tracking-wider">Recent Attendance</h2>
            </div>
            <span className="text-xs text-muted-foreground">{attendance.records.length} records</span>
          </div>
          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2 scrollbar-thin">
            {attendance.records.slice(0, 10).map((record, i) => (
              <div
                key={i}
                data-testid={`attendance-record-${i}`}
                className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02] border border-white/5 hover:border-emerald-400/20 transition-all"
              >
                <div>
                  <p className="text-sm font-medium">{record.date}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(record.check_in).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    {record.check_out && ` - ${new Date(record.check_out).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                  </p>
                </div>
                <Badge className={`text-[9px] uppercase ${record.check_out ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>
                  {record.check_out ? "Completed" : "In Gym"}
                </Badge>
              </div>
            ))}
            {attendance.records.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No attendance records yet</p>
            )}
          </div>
        </div>

        {/* Member Info */}
        <div className="glass-dark rounded-xl p-5 border border-white/5 animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-emerald-400" />
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider">Profile Info</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: "Email", value: member.email },
              { label: "Phone", value: member.phone },
              { label: "Join Date", value: member.join_date },
              { label: "Plan", value: member.membership_plan || "None" },
              { label: "Height", value: member.height_cm ? `${member.height_cm} cm` : "-" },
              { label: "Weight", value: member.weight_kg ? `${member.weight_kg} kg` : "-" },
              { label: "Blood Group", value: member.blood_group || "-" },
              { label: "Fitness Goal", value: member.fitness_goal || "-" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">{item.label}</span>
                <span className="text-sm font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Workout Logs */}
      {workoutLogs.length > 0 && (
        <div className="glass-dark rounded-xl p-5 border border-white/5 animate-fade-in" style={{ animationDelay: "0.5s" }}>
          <div className="flex items-center gap-2 mb-4">
            <Dumbbell className="w-4 h-4 text-emerald-400" />
            <h2 className="font-heading text-sm font-bold uppercase tracking-wider">Workout History</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {workoutLogs.slice(0, 6).map((log, i) => (
              <div
                key={i}
                data-testid={`workout-log-${i}`}
                className="p-3 rounded-lg bg-white/[0.02] border border-white/5 hover:border-emerald-400/20 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold">{log.workout_name}</span>
                  <span className="text-xs text-muted-foreground">{new Date(log.completed_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {log.duration_min} min
                  </span>
                  {log.notes && <span>{log.notes}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default function MemberPortalPage() {
  const [member, setMember] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("member_token");
    if (token) {
      axios
        .get(`${API}/member/profile`, { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => setMember(res.data))
        .catch(() => localStorage.removeItem("member_token"))
        .finally(() => setChecking(false));
    } else {
      setChecking(false);
    }
  }, []);

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen crystal-dark-bg">
        <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="member-portal-page" className="crystal-dark-bg min-h-screen">
      {member ? (
        <MemberDashboard member={member} onLogout={() => setMember(null)} />
      ) : (
        <LoginForm onLogin={setMember} />
      )}
    </div>
  );
}
