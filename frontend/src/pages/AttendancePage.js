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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ScanLine, UserCheck, UserX, LogIn, LogOut, QrCode, Search } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const QRScannerComponent = ({ onScan, scanning, setScanning }) => {
  const videoRef = useRef(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!scanning) return;
    let html5QrCode = null;
    const startScanner = async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        html5QrCode = new Html5Qrcode("qr-reader");
        scannerRef.current = html5QrCode;
        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            onScan(decodedText);
            html5QrCode.stop().catch(() => {});
            setScanning(false);
          },
          () => {}
        );
      } catch (err) {
        console.error("Scanner error:", err);
        toast.error("Camera access denied or not available");
        setScanning(false);
      }
    };
    startScanner();
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [scanning, onScan, setScanning]);

  if (!scanning) return null;

  return (
    <div className="space-y-3">
      <div id="qr-reader" className="w-full max-w-[350px] mx-auto rounded-sm overflow-hidden" />
      <Button data-testid="stop-scan-btn" variant="secondary" onClick={() => setScanning(false)} className="w-full font-bold uppercase tracking-wider rounded-sm">
        Stop Scanner
      </Button>
    </div>
  );
};

export default function AttendancePage() {
  const [attendance, setAttendance] = useState([]);
  const [members, setMembers] = useState([]);
  const [todayStats, setTodayStats] = useState({ total_checkins: 0, currently_in_gym: 0 });
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [attRes, memRes, statsRes] = await Promise.all([
        axios.get(`${API}/attendance?date=${selectedDate}`),
        axios.get(`${API}/members`),
        axios.get(`${API}/attendance/today/count`),
      ]);
      setAttendance(attRes.data);
      setMembers(memRes.data);
      setTodayStats(statsRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCheckin = async (qrCode) => {
    try {
      await axios.post(`${API}/attendance/checkin`, { qr_code: qrCode });
      toast.success("Check-in successful!");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Check-in failed");
    }
  };

  const handleManualCheckin = async (memberId) => {
    try {
      await axios.post(`${API}/attendance/checkin`, { member_id: memberId });
      toast.success("Check-in successful!");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Check-in failed");
    }
  };

  const handleCheckout = async (attendanceId) => {
    try {
      await axios.post(`${API}/attendance/checkout/${attendanceId}`);
      toast.success("Check-out successful!");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Check-out failed");
    }
  };

  const showQR = (member) => {
    setSelectedMember(member);
    setQrDialogOpen(true);
  };

  const filtered = attendance.filter(
    (a) => a.member_name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div data-testid="attendance-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">
          Attendance
        </h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">
          QR code scanner and check-in/check-out tracking
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-sm bg-primary/10 flex items-center justify-center">
              <LogIn className="w-5 h-5 text-primary" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Today Check-ins</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">{todayStats.total_checkins}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-sm bg-success/10 flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-success" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Currently In Gym</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-success">{todayStats.currently_in_gym}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-sm bg-warning/10 flex items-center justify-center">
              <ScanLine className="w-5 h-5 text-warning" strokeWidth={2} />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Total Members</p>
              <p className="text-2xl font-bold font-heading tracking-tighter text-foreground">{members.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scanner & Manual Check-in */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Scanner */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-primary" strokeWidth={2} />
              QR Scanner
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!scanning && (
              <Button data-testid="start-scan-btn" onClick={() => setScanning(true)} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider rounded-sm glow-primary">
                <ScanLine className="w-4 h-4 mr-2" />Open Camera Scanner
              </Button>
            )}
            <QRScannerComponent onScan={handleCheckin} scanning={scanning} setScanning={setScanning} />
            <div className="flex gap-2">
              <Input
                data-testid="manual-qr-input"
                placeholder="Enter QR code manually..."
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                className="bg-background border-white/10 rounded-sm"
              />
              <Button data-testid="manual-checkin-btn" onClick={() => { if (manualCode) { handleCheckin(manualCode); setManualCode(""); } }} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider rounded-sm shrink-0">
                Check In
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Manual Member Check-in */}
        <Card className="bg-card border border-white/10 shadow-none rounded-sm">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-success" strokeWidth={2} />
              Quick Check-in
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {members.filter(m => m.membership_status === "active").map((m, i) => (
                <div key={m.id} data-testid={`member-checkin-${i}`} className="flex items-center justify-between py-2 px-3 border border-white/5 rounded-sm hover:border-primary/30 transition-colors duration-200">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-sm bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-sm">
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{m.name}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">{m.qr_code}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button data-testid={`show-qr-${i}`} variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => showQR(m)}>
                      <QrCode className="w-3.5 h-3.5" />
                    </Button>
                    <Button data-testid={`quick-checkin-${i}`} size="sm" className="h-7 bg-success/10 text-success hover:bg-success/20 font-bold uppercase tracking-wider rounded-sm text-[10px]" onClick={() => handleManualCheckin(m.id)}>
                      Check In
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Date Filter & Attendance Table */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="space-y-1.5">
          <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Date</Label>
          <Input
            data-testid="attendance-date-filter"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-card border-white/10 rounded-sm w-[180px]"
          />
        </div>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input data-testid="attendance-search" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-card border-white/10 rounded-sm" />
        </div>
      </div>

      <Card className="bg-card border border-white/10 shadow-none rounded-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="font-heading text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Member</TableHead>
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
                  <TableCell className="text-xs font-mono text-muted-foreground">{a.qr_code}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(a.check_in).toLocaleTimeString()}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{a.check_out ? new Date(a.check_out).toLocaleTimeString() : "—"}</TableCell>
                  <TableCell>
                    <Badge className={`text-[10px] uppercase tracking-wider font-bold border-0 ${a.check_out ? "bg-muted text-muted-foreground" : "bg-success/10 text-success"}`}>
                      {a.check_out ? "Checked Out" : "In Gym"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {!a.check_out && (
                      <Button data-testid={`checkout-btn-${i}`} size="sm" className="h-7 bg-destructive/10 text-destructive hover:bg-destructive/20 font-bold uppercase tracking-wider rounded-sm text-[10px]" onClick={() => handleCheckout(a.id)}>
                        <LogOut className="w-3 h-3 mr-1" />Check Out
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No attendance records for this date</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* QR Code Dialog */}
      <Dialog open={qrDialogOpen} onOpenChange={setQrDialogOpen}>
        <DialogContent data-testid="qr-dialog" className="bg-card border-white/10 rounded-sm max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">Member QR Code</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">Scan this code for check-in</DialogDescription>
          </DialogHeader>
          {selectedMember && (
            <div className="flex flex-col items-center space-y-4 py-4">
              <div className="bg-white p-4 rounded-sm">
                <QRCodeSVG value={selectedMember.qr_code} size={200} />
              </div>
              <div className="text-center">
                <p className="font-heading text-lg font-bold uppercase">{selectedMember.name}</p>
                <p className="text-sm font-mono text-primary">{selectedMember.qr_code}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
