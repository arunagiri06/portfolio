import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  UserCheck,
  Dumbbell,
  CalendarDays,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ScanLine,
  Target,
  MessageSquare,
  CreditCard,
  Flame,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const COLORS = ["#38bdf8", "#f43f5e", "#f97316"];
const PIE_COLORS = ["#38bdf8", "#34d399", "#f97316", "#f43f5e"];

const StatCard = ({ icon: Icon, label, value, trend, color = "primary", delay = 0 }) => (
  <div className={`animate-fade-in stagger-${delay}`}>
    <Card className="glass-dark stat-glass rounded-xl relative noise-overlay overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground mb-1.5">
              {label}
            </p>
            <p className="text-3xl font-bold font-heading tracking-tighter text-foreground">
              {value}
            </p>
            {trend && (
              <div className="flex items-center gap-1 mt-1.5">
                <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                <span className="text-[10px] font-semibold text-emerald-400">{trend}</span>
              </div>
            )}
          </div>
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              color === "primary"
                ? "bg-primary/10 text-primary"
                : color === "success"
                ? "bg-emerald-500/10 text-emerald-400"
                : color === "warning"
                ? "bg-amber-500/10 text-amber-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={2} />
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-dark rounded-lg px-3 py-2">
        <p className="text-xs font-bold text-foreground">{label}</p>
        <p className="text-xs text-primary font-medium">
          {payload[0].value} members
        </p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [attendance, setAttendance] = useState({});
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, attRes, fbRes] = await Promise.all([
          axios.get(`${API}/dashboard/stats`),
          axios.get(`${API}/attendance/today/count`),
          axios.get(`${API}/feedback`),
        ]);
        setStats(statsRes.data);
        setAttendance(attRes.data);
        setFeedback(fbRes.data.slice(0, 3));
      } catch (e) {
        console.error("Failed to fetch stats", e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full crystal-dark-bg" data-testid="dashboard-loading">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div data-testid="dashboard-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen relative">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[15%] w-[400px] h-[400px] bg-primary/[0.03] rounded-full blur-[100px] crystal-orb" />
        <div className="absolute bottom-[20%] right-[10%] w-[300px] h-[300px] bg-violet-500/[0.03] rounded-full blur-[80px] crystal-orb-2" />
        <div className="absolute top-[60%] left-[50%] w-[250px] h-[250px] bg-emerald-500/[0.02] rounded-full blur-[80px] crystal-orb-3" />
      </div>

      <div className="relative z-10 space-y-6">
        {/* Hero Banner */}
        <div className="relative rounded-2xl overflow-hidden h-[180px] animate-fade-in">
          <img
            src="https://images.pexels.com/photos/1552103/pexels-photo-1552103.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
            alt="Gym"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent" />
          <div className="absolute bottom-6 left-6">
            <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-white drop-shadow-lg">
              Dashboard
            </h1>
            <p className="text-sm font-medium text-white/60 mt-1">
              Complete overview of your gym operations
            </p>
          </div>
          {/* Live indicator */}
          <div className="absolute top-4 right-4 flex items-center gap-2 glass-dark px-3 py-1.5 rounded-full">
            <div className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Live</span>
          </div>
        </div>

        {/* Main Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard icon={Users} label="Members" value={stats.total_members} trend="+12%" color="primary" delay={1} />
          <StatCard icon={UserCheck} label="Active" value={stats.active_members} color="success" delay={2} />
          <StatCard icon={DollarSign} label="Revenue" value={`₹${stats.total_revenue.toLocaleString('en-IN')}`} trend="+8%" color="warning" delay={3} />
          <StatCard icon={CalendarDays} label="Classes" value={stats.total_classes} color="primary" delay={4} />
          <StatCard icon={ScanLine} label="Check-ins" value={(attendance.member_checkins || 0) + (attendance.trainer_checkins || 0)} color="success" delay={5} />
          <StatCard icon={MessageSquare} label="Feedback" value={feedback.length} color="warning" delay={6} />
        </div>

        {/* Attendance Quick View */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in stagger-3">
          <Card className="glass-dark rounded-xl overflow-hidden">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <ScanLine className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Member Check-ins</p>
                <p className="text-lg font-bold font-heading tracking-tighter">{attendance.member_checkins || 0}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-dark rounded-xl overflow-hidden">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <UserCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] uppercase text-muted-foreground">In Gym Now</p>
                <p className="text-lg font-bold font-heading tracking-tighter text-emerald-400">{attendance.members_in_gym || 0}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-dark rounded-xl overflow-hidden">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Dumbbell className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Trainer Check-ins</p>
                <p className="text-lg font-bold font-heading tracking-tighter">{attendance.trainer_checkins || 0}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-dark rounded-xl overflow-hidden">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <Dumbbell className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Trainers On Duty</p>
                <p className="text-lg font-bold font-heading tracking-tighter text-amber-400">{attendance.trainers_in_gym || 0}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Plan Distribution Chart */}
          <Card className="lg:col-span-2 glass-dark rounded-xl animate-fade-in stagger-4">
            <CardHeader className="pb-2">
              <CardTitle className="font-heading text-lg font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" strokeWidth={2} />
                Plan Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={stats.plan_distribution}>
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#64748b", fontSize: 11, fontFamily: "'Barlow Condensed'" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {stats.plan_distribution.map((_, index) => (
                      <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Membership Status Pie */}
          <Card className="glass-dark rounded-xl animate-fade-in stagger-5">
            <CardHeader className="pb-2">
              <CardTitle className="font-heading text-lg font-bold tracking-wide uppercase text-foreground">
                Membership Status
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie
                    data={stats.membership_status}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {stats.membership_status.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(15, 23, 42, 0.9)",
                      backdropFilter: "blur(12px)",
                      border: "1px solid rgba(56, 189, 248, 0.15)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex gap-4 mt-1">
                {stats.membership_status.map((item, i) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: COLORS[i] }}
                    />
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {item.name} ({item.value})
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Recent Members */}
          <Card className="glass-dark rounded-xl animate-fade-in stagger-5">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-lg font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" strokeWidth={2} />
                Recent Members
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {stats.recent_members.map((m, i) => (
                <div
                  key={i}
                  data-testid={`recent-member-${i}`}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/[0.02] transition-colors border-b border-white/[0.03] last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary font-heading font-bold text-sm ring-1 ring-primary/10">
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{m.name}</p>
                      <p className="text-[10px] text-muted-foreground">{m.email}</p>
                    </div>
                  </div>
                  <Badge
                    className={`text-[9px] uppercase tracking-wider font-bold border-0 rounded-full px-2 ${
                      m.membership_status === "active"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : m.membership_status === "expired"
                        ? "bg-red-500/10 text-red-400"
                        : "bg-amber-500/10 text-amber-400"
                    }`}
                  >
                    {m.membership_status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Payments */}
          <Card className="glass-dark rounded-xl animate-fade-in stagger-6">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-lg font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-400" strokeWidth={2} />
                Recent Payments
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {stats.recent_payments.map((p, i) => (
                <div
                  key={i}
                  data-testid={`recent-payment-${i}`}
                  className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/[0.02] transition-colors border-b border-white/[0.03] last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">{p.member_name}</p>
                    <p className="text-[10px] text-muted-foreground">{p.plan_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-400">₹{p.amount}</p>
                    <p className="text-[9px] text-muted-foreground uppercase">{p.payment_method}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Recent Feedback */}
        {feedback.length > 0 && (
          <Card className="glass-dark rounded-xl animate-fade-in stagger-6">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-lg font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-violet-400" strokeWidth={2} />
                Recent Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {feedback.map((f, i) => (
                  <div key={i} className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-primary/20 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold">{f.member_name}</p>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Flame key={s} className={`w-3 h-3 ${s <= f.rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{f.message}</p>
                    <Badge className={`mt-2 text-[9px] uppercase tracking-wider font-bold border-0 rounded-full ${
                      f.status === "new" ? "bg-primary/10 text-primary" : f.status === "replied" ? "bg-emerald-500/10 text-emerald-400" : "bg-muted text-muted-foreground"
                    }`}>{f.status}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
