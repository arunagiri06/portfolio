import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { Sidebar } from "@/components/Sidebar";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import MembersPage from "@/pages/MembersPage";
import TrainersPage from "@/pages/TrainersPage";
import ClassesPage from "@/pages/ClassesPage";
import PlansPage from "@/pages/PlansPage";
import PaymentsPage from "@/pages/PaymentsPage";
import AttendancePage from "@/pages/AttendancePage";
import WorkoutPage from "@/pages/WorkoutPage";
import CaloriePage from "@/pages/CaloriePage";
import ReportsPage from "@/pages/ReportsPage";
import FeedbackPage from "@/pages/FeedbackPage";
import MemberFeedbackPage from "@/pages/MemberFeedbackPage";
import QRGeneratorPage from "@/pages/QRGeneratorPage";
import PublicPortalPage from "@/pages/PublicPortalPage";
import PublicCaloriePage from "@/pages/PublicCaloriePage";
import PaymentSuccessPage from "@/pages/PaymentSuccessPage";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen bg-background"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const AdminLayout = () => {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/trainers" element={<TrainersPage />} />
          <Route path="/classes" element={<ClassesPage />} />
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/workouts" element={<WorkoutPage />} />
          <Route path="/calories" element={<CaloriePage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="/qr-generator" element={<QRGeneratorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/member-feedback" element={<MemberFeedbackPage />} />
      <Route path="/portal" element={<PublicPortalPage />} />
      <Route path="/public-calories" element={<PublicCaloriePage />} />
      <Route path="/payment-success" element={<PaymentSuccessPage />} />
      <Route path="/*" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster theme="dark" position="top-right" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
