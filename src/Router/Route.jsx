import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "../App";

// Shared Shell & Public Views
import Landingpage from "../shared/Landingpage";
import FeedbackPage from "../shared/FeedbackPage";
import DashboardLayout from "../shared/DashboardLayout";

// Rimon Kumar Das — Auth, RBAC, Health Vault & Emergency Card
import Login from "../modules/vault-auth/Login";
import Register from "../modules/vault-auth/Register";
import ProtectedRoute from "../modules/vault-auth/ProtectedRoute";
import HealthVaultPage from "../modules/vault-auth/HealthVaultPage";
import ProfilePage from "../modules/vault-auth/ProfilePage";

// Nibir Ahmed — AI Triage & Patient Dashboard
import PatientDashboard from "../modules/triage/PatientDashboard";
import DiagnosisPage from "../modules/triage/DiagnosisPage";

// Nahid Hasan Nibir — Telemedicine, Doctor Directory, Booking, Chat & Prescriptions
import DoctorListPage from "../modules/telemedicine/DoctorListPage";
import DoctorProfilePage from "../modules/telemedicine/DoctorProfilePage";
import AppointmentsPage from "../modules/telemedicine/AppointmentsPage";
import ChatPage from "../modules/telemedicine/ChatPage";
import DoctorDashboard from "../modules/telemedicine/DoctorDashboard";
import DoctorAppointmentsPage from "../modules/telemedicine/DoctorAppointmentsPage";
import DoctorChatPage from "../modules/telemedicine/DoctorChatPage";
import PrescriptionPage from "../modules/telemedicine/PrescriptionPage";
import DoctorSettingsPage from "../modules/telemedicine/DoctorSettingsPage";

// MD Tanvir Hossain Rumon — Admin Governance, Reports & Blog CMS
import AdminDashboard from "../modules/admin/AdminDashboard";
import DoctorVerificationPage from "../modules/admin/DoctorVerificationPage";
import UserDirectoryPage from "../modules/admin/UserDirectoryPage";
import BlogManagerPage from "../modules/admin/BlogManagerPage";
import AdminReportsPage from "../modules/admin/AdminReportsPage";
import AdminSettingsPage from "../modules/admin/AdminSettingsPage";

const router = createBrowserRouter([
  {
    path: "/",
    Component: App,
    children: [
      { index: true, Component: Landingpage },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "feedback", element: <FeedbackPage standalone /> },

      // Patient Routes
      {
        path: "patient",
        element: <ProtectedRoute allowedRoles={["patient"]} />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { index: true, element: <Navigate to="/patient/dashboard" replace /> },
              { path: "dashboard", Component: PatientDashboard },
              { path: "diagnosis", Component: DiagnosisPage },
              { path: "doctors", Component: DoctorListPage },
              { path: "doctors/:id", Component: DoctorProfilePage },
              { path: "appointments", Component: AppointmentsPage },
              { path: "chat", Component: ChatPage },
              { path: "chat/:id", Component: ChatPage },
              { path: "vault", Component: HealthVaultPage },
              { path: "profile", Component: ProfilePage },
              { path: "feedback", Component: FeedbackPage },
            ],
          },
        ],
      },

      // Doctor Routes
      {
        path: "doctor",
        element: <ProtectedRoute allowedRoles={["doctor"]} />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { index: true, element: <Navigate to="/doctor/dashboard" replace /> },
              { path: "dashboard", Component: DoctorDashboard },
              { path: "appointments", Component: DoctorAppointmentsPage },
              { path: "chat", Component: DoctorChatPage },
              { path: "chat/:id", Component: DoctorChatPage },
              { path: "prescriptions", Component: PrescriptionPage },
              { path: "settings", Component: DoctorSettingsPage },
              { path: "feedback", Component: FeedbackPage },
            ],
          },
        ],
      },

      // Admin Routes
      {
        path: "admin",
        element: <ProtectedRoute allowedRoles={["admin"]} />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { index: true, element: <Navigate to="/admin/dashboard" replace /> },
              { path: "dashboard", Component: AdminDashboard },
              { path: "verifications", Component: DoctorVerificationPage },
              { path: "users", Component: UserDirectoryPage },
              { path: "blogs", Component: BlogManagerPage },
              { path: "reports", Component: AdminReportsPage },
              { path: "settings", Component: AdminSettingsPage },
            ],
          },
        ],
      },

      // Fallback
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export default router;
