import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { Sidebar } from "@/components/Sidebar";
import { UserSidebar } from "@/components/UserSidebar";
import ModuleSelectPage from "@/pages/ModuleSelectPage";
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
import UserWorkoutsPage from "@/pages/UserWorkoutsPage";
import UserClassesPage from "@/pages/UserClassesPage";
import UserCaloriePage from "@/pages/UserCaloriePage";
import UserFeedbackPage from "@/pages/UserFeedbackPage";
import UserQRPage from "@/pages/UserQRPage";
import MemberPortalPage from "@/pages/MemberPortalPage";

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
          <Route index element={<DashboardPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="trainers" element={<TrainersPage />} />
          <Route path="classes" element={<ClassesPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="workouts" element={<WorkoutPage />} />
          <Route path="calories" element={<CaloriePage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="feedback" element={<FeedbackPage />} />
          <Route path="qr-generator" element={<QRGeneratorPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
};

const UserLayout = () => {
  return (
    <div className="app-layout">
      <UserSidebar />
      <main className="main-content">
        <Routes>
          <Route index element={<Navigate to="/user/workouts" replace />} />
          <Route path="workouts" element={<UserWorkoutsPage />} />
          <Route path="classes" element={<UserClassesPage />} />
          <Route path="calories" element={<UserCaloriePage />} />
          <Route path="feedback" element={<UserFeedbackPage />} />
          <Route path="qr-code" element={<UserQRPage />} />
          <Route path="portal" element={<MemberPortalPage />} />
          <Route path="*" element={<Navigate to="/user/workouts" replace />} />
        </Routes>
      </main>
    </div>
  );
};

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<ModuleSelectPage />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/admin" replace /> : <LoginPage />} />
      <Route path="/admin/*" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>} />
      <Route path="/user/*" element={<UserLayout />} />
      <Route path="/member-feedback" element={<MemberFeedbackPage />} />
      <Route path="/portal" element={<PublicPortalPage />} />
      <Route path="/public-calories" element={<PublicCaloriePage />} />
      <Route path="/payment-success" element={<PaymentSuccessPage />} />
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
