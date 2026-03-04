import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { Sidebar } from "@/components/Sidebar";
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

function App() {
  return (
    <BrowserRouter>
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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <Toaster theme="dark" position="top-right" richColors />
    </BrowserRouter>
  );
}

export default App;
