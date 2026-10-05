import { Navigate, Route, Routes } from "react-router";
import LoginPage from "../pages/auth/LoginPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import PatientsPage from "../pages/patients/PatientsPage";
import AddPatientPage from "../pages/patients/AddPatientPage";
import PatientDetailsPage from "../pages/patients/PatientDetailsPage";
import EditPatientPage from "../pages/patients/EditPatientPage";
import AppointmentsPage from "../pages/appointments/AppointmentsPage";
import AddAppointmentPage from "../pages/appointments/AddAppointmentPage";
import AppointmentDetailsPage from "../pages/appointments/AppointmentDetailsPage";
import EditAppointmentPage from "../pages/appointments/EditAppointmentPage";
import TreatmentsPage from "../pages/treatments/TreatmentsPage";
import AddTreatmentPage from "../pages/treatments/AddTreatmentPage";
import ViewTreatmentPage from "../pages/treatments/ViewTreatmentPage";
import EditTreatmentPage from "../pages/treatments/EditTreatmentPage";
import PatientTreatmentHistoryPage from "../pages/treatments/PatientTreatmentHistoryPage";
import DentalChartPatientsPage from "../pages/dentalChart/DentalChartPatientsPage";
import DentalChartPage from "../pages/dentalChart/DentalChartPage";
import PrescriptionsPage from "../pages/prescriptions/PrescriptionsPage";
import MedicalDocumentsPage from "../pages/documents/MedicalDocumentsPage";
import UsersPage from "../pages/users/UsersPage";
import NotFoundPage from "../pages/NotFoundPage";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../components/layouts/DashboardLayout";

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
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/appointments/add" element={<AddAppointmentPage />} />
          <Route path="/appointments/:id" element={<AppointmentDetailsPage />} />
          <Route path="/appointments/:id/edit" element={<EditAppointmentPage />} />
          <Route path="/treatments/add" element={<AddTreatmentPage />} />
          <Route path="/treatments/:id/edit" element={<EditTreatmentPage />} />
          <Route path="/treatments/:id" element={<ViewTreatmentPage />} />
          <Route path="/treatments" element={<TreatmentsPage />} />
          <Route path="/patients/:id/treatments" element={<PatientTreatmentHistoryPage />} />
          <Route path="/dental-chart"  element={<DentalChartPatientsPage />} />
          <Route path="/patients/:id/dental-chart"  element={<DentalChartPage />} />
          <Route path="/prescriptions" element={<PrescriptionsPage />} />
          <Route path="/documents" element={<MedicalDocumentsPage />} />
          <Route path="/users" element={<UsersPage />} />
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
