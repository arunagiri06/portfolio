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

const COLORS = ["#007AFF", "#FF3B30", "#FF9500"];
const PIE_COLORS = ["#007AFF", "#CCFF00", "#FF9500", "#FF3B30"];

const StatCard = ({ icon: Icon, label, value, trend, color = "primary" }) => (
  <Card className="stat-card bg-card border border-white/10 shadow-none rounded-sm relative noise-overlay">
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-muted-foreground mb-2">
            {label}
          </p>
          <p className="text-3xl font-bold font-heading tracking-tighter text-foreground">
            {value}
          </p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <ArrowUpRight className="w-3 h-3 text-success" />
              <span className="text-xs font-medium text-success">{trend}</span>
            </div>
          )}
        </div>
        <div
          className={`w-10 h-10 rounded-sm flex items-center justify-center ${
            color === "primary"
              ? "bg-primary/10 text-primary"
              : color === "success"
              ? "bg-success/10 text-success"
              : color === "warning"
              ? "bg-warning/10 text-warning"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          <Icon className="w-5 h-5" strokeWidth={2} />
        </div>
      </div>
    </CardContent>
  </Card>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-white/10 rounded-sm px-3 py-2 shadow-lg">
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${API}/dashboard/stats`);
        setStats(res.data);
      } catch (e) {
        console.error("Failed to fetch stats", e);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full" data-testid="dashboard-loading">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div data-testid="dashboard-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="relative rounded-sm overflow-hidden h-[180px] animate-fade-in">
        <img
          src="https://images.pexels.com/photos/1552103/pexels-photo-1552103.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
          alt="Gym"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="absolute bottom-6 left-6">
          <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">
            Dashboard
          </h1>
          <p className="text-sm font-medium text-white/70 mt-1">
            Overview of your gym performance
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="animate-fade-in stagger-1">
          <StatCard
            icon={Users}
            label="Total Members"
            value={stats.total_members}
            trend="+12% this month"
            color="primary"
          />
        </div>
        <div className="animate-fade-in stagger-2">
          <StatCard
            icon={UserCheck}
            label="Active Members"
            value={stats.active_members}
            color="success"
          />
        </div>
        <div className="animate-fade-in stagger-3">
          <StatCard
            icon={DollarSign}
            label="Total Revenue"
            value={`₹${stats.total_revenue.toLocaleString('en-IN')}`}
            trend="+8% this month"
            color="warning"
          />
        </div>
        <div className="animate-fade-in stagger-4">
          <StatCard
            icon={CalendarDays}
            label="Active Classes"
            value={stats.total_classes}
            color="primary"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Plan Distribution Chart */}
        <Card className="lg:col-span-2 bg-card border border-white/10 shadow-none rounded-sm animate-fade-in stagger-3">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" strokeWidth={2} />
              Plan Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.plan_distribution}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "'Barlow Condensed'" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#A1A1AA", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {stats.plan_distribution.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Membership Status Pie */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm animate-fade-in stagger-4">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground">
              Membership Status
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={200}>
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
                    backgroundColor: "#121212",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "2px",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
              {stats.membership_status.map((item, i) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[i] }}
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {item.name} ({item.value})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Recent Members */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm animate-fade-in stagger-4">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" strokeWidth={2} />
              Recent Members
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recent_members.map((m, i) => (
              <div
                key={i}
                data-testid={`recent-member-${i}`}
                className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-sm bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm">
                    {m.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.email}</p>
                  </div>
                </div>
                <Badge
                  className={`text-[10px] uppercase tracking-wider font-bold border-0 ${
                    m.membership_status === "active"
                      ? "bg-success/10 text-success"
                      : m.membership_status === "expired"
                      ? "bg-destructive/10 text-destructive"
                      : "bg-warning/10 text-warning"
                  }`}
                >
                  {m.membership_status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm animate-fade-in stagger-5">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-warning" strokeWidth={2} />
              Recent Payments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recent_payments.map((p, i) => (
              <div
                key={i}
                data-testid={`recent-payment-${i}`}
                className="flex items-center justify-between py-2 border-b border-white/5 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{p.member_name}</p>
                  <p className="text-xs text-muted-foreground">{p.plan_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-success">₹{p.amount}</p>
                  <p className="text-[10px] text-muted-foreground uppercase">{p.payment_method}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
