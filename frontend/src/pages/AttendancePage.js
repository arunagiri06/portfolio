import { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { ScanLine, UserCheck, LogIn, LogOut, QrCode, Search, Users, Dumbbell } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const QRScannerComponent = ({ onScan, scanning, setScanning }) => {
  const scannerRef = useRef(null);
  const isRunningRef = useRef(false);
  useEffect(() => {
    if (!scanning) return;
    let html5QrCode = null;
    let mounted = true;
    const startScanner = async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (!mounted) return;
        html5QrCode = new Html5Qrcode("qr-reader-att");
        scannerRef.current = html5QrCode;
        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            onScan(decodedText);
            isRunningRef.current = false;
            html5QrCode.stop().catch(() => {});
            setScanning(false);
          },
          () => {}
        );
        isRunningRef.current = true;
      } catch (err) {
        if (mounted) {
          toast.error("Camera not available");
          setScanning(false);
        }
      }
    };
    startScanner();
    return () => {
      mounted = false;
      if (scannerRef.current && isRunningRef.current) {
        isRunningRef.current = false;
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [scanning, onScan, setScanning]);
  if (!scanning) return null;
  return (
    <div className="space-y-3">
      <div id="qr-reader-att" className="w-full max-w-[350px] mx-auto rounded-xl overflow-hidden" />
      <Button data-testid="stop-scan-btn" variant="secondary" onClick={() => setScanning(false)} className="w-full font-bold uppercase tracking-wider rounded-xl">Stop Scanner</Button>
    </div>
  );
};

export default function AttendancePage() {
  const [tab, setTab] = useState("member");
  const [attendance, setAttendance] = useState([]);
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [stats, setStats] = useState({});
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [attRes, memRes, trRes, statsRes] = await Promise.all([
        axios.get(`${API}/attendance?date=${selectedDate}&attendance_type=${tab}`),
        axios.get(`${API}/members`),
        axios.get(`${API}/trainers`),
        axios.get(`${API}/attendance/today/count`),
      ]);
      setAttendance(attRes.data);
      setMembers(memRes.data);
      setTrainers(trRes.data);
      setStats(statsRes.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, [selectedDate, tab]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCheckin = async (qrCode) => {
    try {
      const res = await axios.post(`${API}/attendance/checkin`, { qr_code: qrCode, attendance_type: tab });
      toast.success(`Attendance Marked Successfully! ${res.data.member_name} checked in.`);
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.detail || "Check-in failed";
      if (msg.includes("Invalid QR")) {
        toast.error("Invalid QR Code - Only system-generated QR codes are accepted");
      } else {
        toast.error(msg);
      }
    }
  };

  const handleManualCheckin = async (personId) => {
    try {
      await axios.post(`${API}/attendance/checkin`, { member_id: personId, attendance_type: tab });
      toast.success("Checked in!");
      fetchData();
    } catch (err) { toast.error(err.response?.data?.detail || "Check-in failed"); }
  };

  const handleCheckout = async (attendanceId) => {
    try {
      await axios.post(`${API}/attendance/checkout/${attendanceId}`);
      toast.success("Checked out!");
      fetchData();
    } catch (err) { toast.error(err.response?.data?.detail || "Check-out failed"); }
  };

  const people = tab === "trainer" ? trainers.filter(t => t.status === "active") : members.filter(m => m.membership_status === "active");
  const filtered = attendance.filter(a => a.member_name.toLowerCase().includes(search.toLowerCase()));

  if (loading) {
    return <div className="p-8 flex items-center justify-center h-full"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div data-testid="attendance-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">Attendance</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">QR code check-in/out for members and trainers</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Button data-testid="tab-member" onClick={() => setTab("member")} className={`font-bold uppercase tracking-wider rounded-xl transition-all ${tab === "member" ? "bg-gradient-to-r from-primary to-cyan-400 text-white shadow-lg shadow-primary/20" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
          <Users className="w-4 h-4 mr-2" />Members
        </Button>
        <Button data-testid="tab-trainer" onClick={() => setTab("trainer")} className={`font-bold uppercase tracking-wider rounded-xl transition-all ${tab === "trainer" ? "bg-gradient-to-r from-primary to-cyan-400 text-white shadow-lg shadow-primary/20" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
          <Dumbbell className="w-4 h-4 mr-2" />Trainers
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 animate-fade-in" style={{animationDelay: '0.15s'}}>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center"><LogIn className="w-4 h-4 text-primary" /></div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Member Check-ins</p>
              <p className="text-xl font-bold font-heading tracking-tighter">{stats.member_checkins || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-success/10 flex items-center justify-center"><UserCheck className="w-4 h-4 text-success" /></div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Members In Gym</p>
              <p className="text-xl font-bold font-heading tracking-tighter text-success">{stats.members_in_gym || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-warning/10 flex items-center justify-center"><Dumbbell className="w-4 h-4 text-warning" /></div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Trainer Check-ins</p>
              <p className="text-xl font-bold font-heading tracking-tighter">{stats.trainer_checkins || 0}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center"><Dumbbell className="w-4 h-4 text-destructive" /></div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Trainers On Duty</p>
              <p className="text-xl font-bold font-heading tracking-tighter text-warning">{stats.trainers_in_gym || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scanner & Quick Check-in */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-dark rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-primary" />QR Scanner ({tab})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!scanning && (
              <Button data-testid="start-scan-btn" onClick={() => setScanning(true)} className="w-full bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
                <ScanLine className="w-4 h-4 mr-2" />Open Camera Scanner
              </Button>
            )}
            <QRScannerComponent onScan={handleCheckin} scanning={scanning} setScanning={setScanning} />
            <div className="flex gap-2">
              <Input data-testid="manual-qr-input" placeholder="Enter QR code..." value={manualCode} onChange={(e) => setManualCode(e.target.value)} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
              <Button data-testid="manual-checkin-btn" onClick={() => { if (manualCode) { handleCheckin(manualCode); setManualCode(""); } }} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider rounded-xl shrink-0">Check In</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-dark rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-success" />Quick {tab === "trainer" ? "Trainer" : "Member"} Check-in
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {people.map((p, i) => (
                <div key={p.id} data-testid={`person-checkin-${i}`} className="flex items-center justify-between py-2 px-3 border border-white/5 rounded-xl hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm">{p.name.charAt(0)}</div>
                    <div>
                      <p className="text-sm font-medium">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">{p.qr_code || "N/A"}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => { setSelectedPerson(p); setQrDialogOpen(true); }}>
                      <QrCode className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" className="h-7 bg-success/10 text-success hover:bg-success/20 font-bold uppercase tracking-wider rounded-xl text-[10px]" onClick={() => handleManualCheckin(p.id)}>Check In</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Table */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="space-y-1.5">
          <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Date</Label>
          <Input data-testid="attendance-date-filter" type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40 w-[180px]" />
        </div>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input data-testid="attendance-search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
        </div>
      </div>

      <Card className="glass-dark rounded-xl">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Name</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Type</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">QR Code</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Check In</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Check Out</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Status</TableHead>
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((a, i) => (
                <TableRow key={a.id} data-testid={`attendance-row-${i}`} className="border-white/5">
                  <TableCell className="font-medium">{a.member_name}</TableCell>
                  <TableCell><Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${a.attendance_type === "trainer" ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"}`}>{a.attendance_type || "member"}</Badge></TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">{a.qr_code}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(a.check_in).toLocaleTimeString()}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{a.check_out ? new Date(a.check_out).toLocaleTimeString() : "—"}</TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${a.check_out ? "bg-muted text-muted-foreground" : "bg-success/10 text-success"}`}>{a.check_out ? "Out" : "In Gym"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {!a.check_out && (
                      <Button data-testid={`checkout-btn-${i}`} size="sm" className="h-7 bg-destructive/10 text-destructive hover:bg-destructive/20 font-bold uppercase tracking-wider rounded-xl text-[10px]" onClick={() => handleCheckout(a.id)}>
                        <LogOut className="w-3 h-3 mr-1" />Out
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No attendance records</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
        <DialogContent data-testid="qr-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">QR Code</DialogTitle>
            <DialogDescription>Scan this code for check-in</DialogDescription>
          </DialogHeader>
          {selectedPerson && (
            <div className="flex flex-col items-center space-y-4 py-4">
              <div className="bg-white p-4 rounded-xl"><QRCodeSVG value={selectedPerson.qr_code || selectedPerson.id} size={200} /></div>
              <p className="font-heading text-lg font-bold uppercase">{selectedPerson.name}</p>
              <p className="text-sm font-mono text-primary">{selectedPerson.qr_code || "N/A"}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
