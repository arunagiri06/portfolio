import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Zap, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("checking");
  const [details, setDetails] = useState(null);
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      return;
    }
    let attempts = 0;
    const poll = async () => {
      try {
        const res = await axios.get(`${API}/stripe/status/${sessionId}`);
        setDetails(res.data);
        if (res.data.payment_status === "paid") {
          setStatus("success");
          return;
        } else if (res.data.status === "expired") {
          setStatus("failed");
          return;
        }
        attempts++;
        if (attempts < 5) {
          setTimeout(poll, 2000);
        } else {
          setStatus("timeout");
        }
      } catch {
        setStatus("error");
      }
    };
    poll();
  }, [sessionId]);

  return (
    <div data-testid="payment-success-page" className="min-h-screen crystal-light-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[20%] left-[30%] w-[400px] h-[400px] bg-sky-300/20 rounded-full blur-[100px] crystal-orb" />
        <div className="absolute bottom-[20%] right-[20%] w-[300px] h-[300px] bg-emerald-300/15 rounded-full blur-[80px] crystal-orb-2" />
      </div>
      <div className="glass-light rounded-2xl w-full max-w-md p-8 text-center space-y-5 relative z-10 animate-scale-in shadow-xl">
        <div className="flex justify-center">
          <div className="w-14 h-14 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg shadow-sky-500/20">
            <Zap className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
        </div>

        {status === "checking" && (
          <div className="space-y-3 animate-fade-in">
            <Loader2 className="w-12 h-12 text-sky-500 animate-spin mx-auto" />
            <h2 className="font-heading text-2xl font-bold tracking-tight uppercase text-slate-900">Processing Payment</h2>
            <p className="text-sm text-slate-500">Please wait while we confirm your payment...</p>
          </div>
        )}
        {status === "success" && (
          <div className="space-y-3 animate-slide-up">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-9 h-9 text-emerald-500" />
            </div>
            <h2 className="font-heading text-2xl font-bold tracking-tight uppercase text-emerald-700">Payment Successful!</h2>
            <p className="text-sm text-slate-500">Your membership plan has been activated.</p>
            {details && (
              <p className="text-lg font-bold text-slate-900">₹{(details.amount_total / 100).toLocaleString('en-IN')}</p>
            )}
          </div>
        )}
        {(status === "failed" || status === "error" || status === "timeout") && (
          <div className="space-y-3 animate-slide-up">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <XCircle className="w-9 h-9 text-red-500" />
            </div>
            <h2 className="font-heading text-2xl font-bold tracking-tight uppercase text-red-700">Payment {status === "timeout" ? "Pending" : "Failed"}</h2>
            <p className="text-sm text-slate-500">{status === "timeout" ? "Payment is still processing. Please check back later." : "Something went wrong with your payment."}</p>
          </div>
        )}

        <Button
          data-testid="back-to-portal-btn"
          onClick={() => navigate("/portal")}
          className="bg-gradient-to-r from-sky-500 to-cyan-400 text-white hover:opacity-90 font-bold uppercase tracking-wider rounded-xl shadow-lg shadow-sky-500/20"
        >
          Back to Portal
        </Button>
      </div>
    </div>
  );
}
