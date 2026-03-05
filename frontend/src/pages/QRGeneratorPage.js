import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";
import { QRCodeSVG, QRCodeCanvas } from "qrcode.react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { QrCode, Plus, Search, Pencil, Trash2, Download, Users, Image, FileText } from "lucide-react";
import { downloadQRAsPNG, downloadQRAsPDF } from "../utils/qrDownload";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function QRGeneratorPage() {
  const [entries, setEntries] = useState([]);
  const [search, setSearch] = useState("");
  const [singleName, setSingleName] = useState("");
  const [singleType, setSingleType] = useState("member");
  const [bulkNames, setBulkNames] = useState("");
  const [bulkType, setBulkType] = useState("member");
  const [editDialog, setEditDialog] = useState(false);
  const [editForm, setEditForm] = useState({ id: "", name: "", entry_type: "member" });
  const [qrDialog, setQrDialog] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/qr-registry`);
      setEntries(res.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSingleCreate = async () => {
    if (!singleName.trim()) return;
    try {
      await axios.post(`${API}/qr-registry`, { name: singleName.trim(), entry_type: singleType });
      toast.success("QR code generated!");
      setSingleName("");
      fetchData();
    } catch (err) { toast.error("Failed to generate"); }
  };

  const handleBulkCreate = async () => {
    if (!bulkNames.trim()) return;
    try {
      const res = await axios.post(`${API}/qr-registry/bulk`, { names: bulkNames, entry_type: bulkType });
      toast.success(`${res.data.created} QR codes generated!`);
      setBulkNames("");
      fetchData();
    } catch (err) { toast.error("Failed to generate"); }
  };

  const handleEdit = async () => {
    try {
      await axios.put(`${API}/qr-registry/${editForm.id}`, { name: editForm.name, entry_type: editForm.entry_type });
      toast.success("Updated!");
      setEditDialog(false);
      fetchData();
    } catch (err) { toast.error("Failed to update"); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/qr-registry/${id}`);
      toast.success("Deleted!");
      fetchData();
    } catch (err) { toast.error("Failed to delete"); }
  };

  const handleDownloadPNG = (entry, containerId) => {
    const ok = downloadQRAsPNG(containerId, entry.name, entry.qr_code);
    if (ok) toast.success("QR image saved!");
    else toast.error("Download failed");
  };

  const handleDownloadPDF = (entry, containerId) => {
    const ok = downloadQRAsPDF(containerId, entry.name, entry.qr_code);
    if (ok) toast.success("PDF document saved!");
    else toast.error("PDF generation failed");
  };

  const filtered = entries.filter(e => e.name.toLowerCase().includes(search.toLowerCase()));
  const memberCount = entries.filter(e => e.entry_type === "member").length;
  const trainerCount = entries.filter(e => e.entry_type === "trainer").length;

  if (loading) {
    return <div className="p-8 flex items-center justify-center h-full"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div data-testid="qr-generator-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">QR Generator</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">Create and manage QR codes for members and trainers</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in" style={{animationDelay: '0.1s'}}>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Total QR Codes</p>
            <p className="text-2xl font-bold font-heading tracking-tighter">{entries.length}</p>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Members</p>
            <p className="text-2xl font-bold font-heading tracking-tighter text-primary">{memberCount}</p>
          </CardContent>
        </Card>
        <Card className="glass-dark rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Trainers</p>
            <p className="text-2xl font-bold font-heading tracking-tighter text-warning">{trainerCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Generator Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="glass-dark rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" />Single QR
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Name</Label>
              <Input data-testid="single-name-input" value={singleName} onChange={(e) => setSingleName(e.target.value)} placeholder="Enter person name" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Type</Label>
              <Select value={singleType} onValueChange={setSingleType}>
                <SelectTrigger data-testid="single-type-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="trainer">Trainer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button data-testid="generate-single-btn" onClick={handleSingleCreate} className="w-full bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl crystal-glow">
              <Plus className="w-4 h-4 mr-2" />Generate QR Code
            </Button>
          </CardContent>
        </Card>

        <Card className="glass-dark rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase flex items-center gap-2">
              <Users className="w-5 h-5 text-success" />Bulk QR Generator
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Names (one per line)</Label>
              <textarea
                data-testid="bulk-names-input"
                value={bulkNames}
                onChange={(e) => setBulkNames(e.target.value)}
                placeholder={"John Smith\nJane Doe\nMike Johnson"}
                rows={5}
                className="w-full px-3 py-2 bg-background border border-white/10 rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Type</Label>
              <Select value={bulkType} onValueChange={setBulkType}>
                <SelectTrigger data-testid="bulk-type-select" className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="trainer">Trainer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button data-testid="generate-bulk-btn" onClick={handleBulkCreate} className="w-full bg-success/10 text-success hover:bg-success/20 font-bold uppercase tracking-wider rounded-xl">
              <Users className="w-4 h-4 mr-2" />Generate All
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input data-testid="qr-search-input" placeholder="Search QR entries..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
      </div>

      {/* QR Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((entry, i) => (
          <Card key={entry.id} data-testid={`qr-entry-${i}`} className="glass-dark rounded-xl hover:border-primary/30 transition-all">
            <CardContent className="p-4 flex flex-col items-center">
              <div
                id={`qr-card-${entry.id}`}
                className="bg-white p-3 rounded-xl mb-3 cursor-pointer"
                onClick={() => { setSelectedEntry(entry); setQrDialog(true); }}
              >
                <QRCodeCanvas value={entry.qr_code} size={120} level="H" bgColor="#ffffff" fgColor="#0f172a" />
              </div>
              <p className="font-heading text-sm font-bold uppercase text-center">{entry.name}</p>
              <p className="text-[10px] font-mono text-primary mt-1">{entry.qr_code}</p>
              <Badge className={`mt-2 text-[10px] uppercase tracking-wider font-bold border-0 ${entry.entry_type === "trainer" ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"}`}>{entry.entry_type}</Badge>
              <div className="flex gap-1 mt-3">
                <Button
                  data-testid={`download-png-${i}`}
                  variant="ghost" size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-emerald-400"
                  title="Save as Image"
                  onClick={() => handleDownloadPNG(entry, `qr-card-${entry.id}`)}
                >
                  <Image className="w-3 h-3" />
                </Button>
                <Button
                  data-testid={`download-pdf-${i}`}
                  variant="ghost" size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-blue-400"
                  title="Save as PDF"
                  onClick={() => handleDownloadPDF(entry, `qr-card-${entry.id}`)}
                >
                  <FileText className="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => { setEditForm({ id: entry.id, name: entry.name, entry_type: entry.entry_type }); setEditDialog(true); }}>
                  <Pencil className="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(entry.id)}>
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground">No QR codes generated yet. Create one above.</div>}
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent data-testid="edit-qr-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">Edit QR Entry</DialogTitle>
            <DialogDescription>Update name or type</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Name</Label>
              <Input data-testid="edit-qr-name" value={editForm.name} onChange={(e) => setEditForm({...editForm, name: e.target.value})} className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold tracking-[0.15em] uppercase text-muted-foreground">Type</Label>
              <Select value={editForm.entry_type} onValueChange={(v) => setEditForm({...editForm, entry_type: v})}>
                <SelectTrigger className="bg-white/[0.03] border-white/10 rounded-xl focus:border-primary/40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="trainer">Trainer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditDialog(false)} className="font-bold uppercase tracking-wider rounded-xl">Cancel</Button>
              <Button data-testid="save-edit-qr" onClick={handleEdit} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase tracking-wider rounded-xl">Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* QR View Dialog with Download */}
      <Dialog open={qrDialog} onOpenChange={setQrDialog}>
        <DialogContent data-testid="qr-view-dialog" className="glass-dark border-primary/10 rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold tracking-wide uppercase">QR Code</DialogTitle>
            <DialogDescription>View and download QR code</DialogDescription>
          </DialogHeader>
          {selectedEntry && (
            <div className="flex flex-col items-center space-y-4 py-4">
              <div id="qr-dialog-canvas" className="bg-white p-6 rounded-xl">
                <QRCodeCanvas value={selectedEntry.qr_code} size={250} level="H" bgColor="#ffffff" fgColor="#0f172a" />
              </div>
              <p className="font-heading text-xl font-bold uppercase">{selectedEntry.name}</p>
              <p className="text-sm font-mono text-primary">{selectedEntry.qr_code}</p>
              <Badge className={`text-xs uppercase tracking-wider font-bold border-0 ${selectedEntry.entry_type === "trainer" ? "bg-warning/10 text-warning" : "bg-primary/10 text-primary"}`}>{selectedEntry.entry_type}</Badge>

              <div className="flex gap-2 w-full pt-2">
                <Button
                  data-testid="dialog-download-png-btn"
                  onClick={() => handleDownloadPNG(selectedEntry, "qr-dialog-canvas")}
                  className="flex-1 bg-gradient-to-r from-primary to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl text-xs"
                >
                  <Image className="w-4 h-4 mr-1.5" />
                  Save Image
                </Button>
                <Button
                  data-testid="dialog-download-pdf-btn"
                  onClick={() => handleDownloadPDF(selectedEntry, "qr-dialog-canvas")}
                  variant="outline"
                  className="flex-1 font-bold uppercase tracking-wider rounded-xl border-primary/30 text-primary hover:bg-primary/10 text-xs"
                >
                  <FileText className="w-4 h-4 mr-1.5" />
                  Save PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
