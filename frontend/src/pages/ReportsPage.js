import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import {
  BarChart3, DollarSign, Users, CalendarDays, TrendingUp,
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const COLORS = ["#007AFF", "#CCFF00", "#FF9500", "#FF3B30", "#A855F7"];

const ChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-white/10 rounded-sm px-3 py-2 shadow-lg">
        <p className="text-xs font-bold text-foreground">{label}</p>
        <p className="text-xs text-primary font-medium">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function ReportsPage() {
  const [financial, setFinancial] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [members, setMembers] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [fRes, aRes, mRes] = await Promise.all([
        axios.get(`${API}/reports/financial`),
        axios.get(`${API}/reports/attendance`),
        axios.get(`${API}/reports/members`),
      ]);
      setFinancial(fRes.data);
      setAttendance(aRes.data);
      setMembers(mRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="reports-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">
          Reports
        </h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">
          Analytics on gym performance, engagement, and financial health
        </p>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card border border-white/10 shadow-none rounded-sm stat-card">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-sm bg-success/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-success" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-success">
                ₹{financial?.total_revenue?.toLocaleString('en-IN') || 0}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border border-white/10 shadow-none rounded-sm stat-card">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-sm bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Active Members</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">{members?.active || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border border-white/10 shadow-none rounded-sm stat-card">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-sm bg-warning/10 flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-warning" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Attendance Records</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">{attendance?.total_records || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Plan */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" strokeWidth={2} />
              Revenue by Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            {financial?.by_plan?.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={financial.by_plan}>
                  <XAxis dataKey="name" tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "'Barlow Condensed'" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#A1A1AA", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="amount" radius={[2, 2, 0, 0]}>
                    {financial.by_plan.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">No revenue data yet</p>
            )}
          </CardContent>
        </Card>

        {/* Revenue by Method */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-warning" strokeWidth={2} />
              Revenue by Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            {financial?.by_method?.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={financial.by_method} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="amount" strokeWidth={0}>
                      {financial.by_method.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#121212", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "2px", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 mt-2 justify-center">
                  {financial.by_method.map((item, i) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-xs font-medium text-muted-foreground capitalize">{item.name} (₹{item.amount.toLocaleString('en-IN')})</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">No payment data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Member Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gender Distribution */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" strokeWidth={2} />
              Gender Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            {members?.by_gender?.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={members.by_gender} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" strokeWidth={0}>
                      {members.by_gender.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#121212", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "2px", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex gap-4 mt-2">
                  {members.by_gender.map((item, i) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-xs font-medium text-muted-foreground">{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">No member data</p>
            )}
          </CardContent>
        </Card>

        {/* Membership Status */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-warning" strokeWidth={2} />
              Membership Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Active</span>
                  <span className="font-bold text-success">{members?.active || 0}</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-success rounded-full" style={{ width: `${members?.total ? (members.active / members.total) * 100 : 0}%` }} />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Expired</span>
                  <span className="font-bold text-destructive">{members?.expired || 0}</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-destructive rounded-full" style={{ width: `${members?.total ? (members.expired / members.total) * 100 : 0}%` }} />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Frozen</span>
                  <span className="font-bold text-warning">{members?.frozen || 0}</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-warning rounded-full" style={{ width: `${members?.total ? (members.frozen / members.total) * 100 : 0}%` }} />
                </div>
              </div>
              <div className="pt-3 border-t border-white/5">
                <div className="flex justify-between">
                  <span className="text-sm font-bold text-muted-foreground">Total Members</span>
                  <span className="text-lg font-bold font-heading tracking-tighter">{members?.total || 0}</span>
                </div>
              </div>
              {members?.by_plan?.length > 0 && (
                <div className="pt-3 border-t border-white/5 space-y-2">
                  <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">By Plan</p>
                  {members.by_plan.map((p, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{p.name}</span>
                      <Badge className="bg-primary/10 text-primary text-[10px] uppercase tracking-wider font-bold border-0">{p.value}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily Attendance Chart */}
      {attendance?.daily_attendance?.length > 0 && (
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardHeader className="pb-2">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-primary" strokeWidth={2} />
              Daily Attendance (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={[...attendance.daily_attendance].reverse()}>
                <XAxis dataKey="date" tick={{ fill: "#A1A1AA", fontSize: 10, fontFamily: "'Barlow Condensed'" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#A1A1AA", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" fill="#007AFF" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
