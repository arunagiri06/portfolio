import { useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QrCode, Download, CheckCircle, Loader2, FileText, Image } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "sonner";
import { downloadQRAsPNG, downloadQRAsPDF } from "../utils/qrDownload";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserQRPage() {
  const [name, setName] = useState("");
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API}/public/generate-qr`, { name: name.trim() });
      setQrData(res.data);
      toast.success("QR Code generated!");
    } catch {
      toast.error("Failed to generate QR code");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPNG = () => {
    const ok = downloadQRAsPNG("member-qr-canvas", qrData.name, qrData.qr_code);
    if (ok) toast.success("QR image saved! Check your downloads/gallery.");
    else toast.error("Download failed. Try again.");
  };

  const handleDownloadPDF = () => {
    const ok = downloadQRAsPDF("member-qr-canvas", qrData.name, qrData.qr_code);
    if (ok) toast.success("PDF document saved!");
    else toast.error("PDF generation failed. Try again.");
  };

  return (
    <div data-testid="user-qr-page" className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6 crystal-dark-bg min-h-screen">
      <div className="animate-slide-up">
        <h1 className="font-heading text-4xl sm:text-5xl font-black tracking-tighter uppercase text-foreground">QR Code</h1>
        <p className="text-sm font-medium text-muted-foreground mt-1">Generate your member QR code for gym check-in</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Generator Form */}
        <Card className="glass-dark rounded-xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground flex items-center gap-2">
              <QrCode className="w-5 h-5 text-emerald-400" strokeWidth={2} />
              Generate QR Code
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground">Your Name</Label>
                <Input
                  data-testid="qr-name-input"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="bg-white/[0.03] border-white/10 rounded-xl focus:border-emerald-400/40"
                />
              </div>
              <Button
                data-testid="qr-generate-btn"
                type="submit"
                disabled={loading || !name.trim()}
                className="w-full bg-gradient-to-r from-emerald-400 to-teal-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <QrCode className="w-4 h-4 mr-2" />}
                Generate QR Code
              </Button>
            </form>

            <div className="mt-6 p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <h3 className="text-xs font-bold text-muted-foreground mb-2">How it works:</h3>
              <div className="space-y-2 text-xs text-muted-foreground/70">
                <p>1. Enter your full name above</p>
                <p>2. Click "Generate QR Code"</p>
                <p>3. Your unique QR code will appear</p>
                <p>4. Download as Image (for gallery) or PDF (for documents)</p>
                <p>5. Show it at the gym entrance for check-in</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* QR Code Result */}
        <Card className="glass-dark rounded-xl animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <CardHeader className="pb-3">
            <CardTitle className="font-heading text-xl font-bold tracking-wide uppercase text-foreground">
              Your QR Code
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            {qrData ? (
              <div className="text-center space-y-4 animate-scale-in">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-emerald-400 font-medium">QR Code Generated</span>
                </div>
                <div id="member-qr-canvas" className="bg-white rounded-2xl p-6 inline-block shadow-xl">
                  <QRCodeCanvas
                    value={qrData.qr_code}
                    size={200}
                    level="H"
                    includeMargin={false}
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-bold text-foreground">{qrData.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{qrData.qr_code}</p>
                  <p className="text-[10px] text-muted-foreground">ID: {qrData.qr_id}</p>
                </div>

                {/* Download Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 w-full max-w-xs mx-auto pt-2">
                  <Button
                    data-testid="qr-download-png-btn"
                    onClick={handleDownloadPNG}
                    className="flex-1 bg-gradient-to-r from-emerald-400 to-teal-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl text-xs"
                  >
                    <Image className="w-4 h-4 mr-1.5" />
                    Save Image
                  </Button>
                  <Button
                    data-testid="qr-download-pdf-btn"
                    onClick={handleDownloadPDF}
                    variant="outline"
                    className="flex-1 font-bold uppercase tracking-wider rounded-xl border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10 text-xs"
                  >
                    <FileText className="w-4 h-4 mr-1.5" />
                    Save PDF
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground/50 pt-1">
                  Image saves to gallery/photos. PDF saves as a printable document.
                </p>
              </div>
            ) : (
              <div className="text-center py-12">
                <QrCode className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
                <p className="text-sm text-muted-foreground/50">Your QR code will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
