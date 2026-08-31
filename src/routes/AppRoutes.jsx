import { Navigate, Route, Routes } from "react-router";
import LoginPage from "../pages/auth/LoginPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import PatientsPage from "../pages/patients/PatientsPage";
import AddPatientPage from "../pages/patients/AddPatientPage";
import PatientDetailsPage from "../pages/patients/PatientDetailsPage";
import EditPatientPage from "../pages/patients/EditPatientPage";
import NotFoundPage from "../pages/NotFoundPage";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";

function AppRoutes() {
  return (
    <Routes>
      {/* Public login route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected application */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/patients/add" element={<AddPatientPage />} />
          <Route path="/patients/:id" element={<PatientDetailsPage />} />
          <Route path="/patients/:id/edit" element={<EditPatientPage />} />
        </Route>
      </Route>

      {/* Redirect homepage to dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Catch unknown URLs */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
