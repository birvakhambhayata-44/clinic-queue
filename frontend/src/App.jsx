
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

// Components
import ProtectedRoute from "./components/ProtectedRoute";
import RoleBasedRoute from "./components/RoleBasedRoute";

// Layouts
import AuthLayout from "./layouts/AuthLayout";
import AdminLayout from "./layouts/AdminLayout";
import ReceptionistLayout from "./layouts/ReceptionistLayout";
import DoctorLayout from "./layouts/DoctorLayout";
import PatientLayout from "./layouts/PatientLayout";

// Authentication Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import ChangePassword from "./pages/auth/ChangePassword";

// Admin Pages
import AdminDashboard from "./pages/admin/dashboard/Dashboard";

import DoctorList from "./pages/admin/doctors/DoctorList";
import AddDoctor from "./pages/admin/doctors/AddDoctor";
import EditDoctor from "./pages/admin/doctors/EditDoctor";
import DoctorDetails from "./pages/admin/doctors/DoctorDetails";

import ClinicList from "./pages/admin/clinics/ClinicList";
import AddClinic from "./pages/admin/clinics/AddClinic";
import EditClinic from "./pages/admin/clinics/EditClinic";
import ClinicDetails from "./pages/admin/clinics/ClinicDetails";

import ScheduleList from "./pages/admin/schedules/ScheduleList";
import AddSchedule from "./pages/admin/schedules/AddSchedule";
import EditSchedule from "./pages/admin/schedules/EditSchedule";

import ReceptionistList from "./pages/admin/receptionists/ReceptionistList";
import AddReceptionist from "./pages/admin/receptionists/AddReceptionist";
import EditReceptionist from "./pages/admin/receptionists/EditReceptionist";

import AdminPatientList from "./pages/admin/patients/PatientList";
import AdminPatientDetails from "./pages/admin/patients/PatientDetails";

import AdminAppointmentList from "./pages/admin/appointments/AppointmentList";
import AdminAppointmentDetails from "./pages/admin/appointments/AppointmentDetails";

import AdminTokenList from "./pages/admin/tokens/TokenList";
import AdminPaymentList from "./pages/admin/payments/PaymentList";

import DashboardReport from "./pages/admin/reports/DashboardReport";
import AppointmentReport from "./pages/admin/reports/AppointmentReport";
import DoctorReport from "./pages/admin/reports/DoctorReport";
import PaymentReport from "./pages/admin/reports/PaymentReport";

import AdminProfile from "./pages/admin/profile/MyProfile";

// Receptionist Pages
import ReceptionistDashboard from "./pages/receptionist/dashboard/Dashboard";

import ReceptionistPatientList from "./pages/receptionist/patients/PatientList";
import AddPatient from "./pages/receptionist/patients/AddPatient";
import EditPatient from "./pages/receptionist/patients/EditPatient";
import ReceptionistPatientDetails from "./pages/receptionist/patients/PatientDetails";

import ReceptionistAppointmentList from "./pages/receptionist/appointments/AppointmentList";
import BookAppointment from "./pages/receptionist/appointments/BookAppointment";
import EditAppointment from "./pages/receptionist/appointments/EditAppointment";
import ReceptionistAppointmentDetails from "./pages/receptionist/appointments/AppointmentDetails";

import GenerateToken from "./pages/receptionist/tokens/GenerateToken";
import ReceptionistTokenList from "./pages/receptionist/tokens/TokenList";
import QueueManagement from "./pages/receptionist/tokens/QueueManagement";

import CollectPayment from "./pages/receptionist/payments/CollectPayment";
import ReceptionistPaymentHistory from "./pages/receptionist/payments/PaymentHistory";

import ReceptionistProfile from "./pages/receptionist/profile/MyProfile";

// Doctor Pages
import DoctorDashboard from "./pages/doctor/dashboard/Dashboard";
import DoctorProfile from "./pages/doctor/profile/MyProfile";
import MySchedule from "./pages/doctor/schedule/MySchedule";

import MyQueue from "./pages/doctor/queue/MyQueue";
import QueueDetails from "./pages/doctor/queue/QueueDetails";
import CallNextPatient from "./pages/doctor/queue/CallNextPatient";

import DoctorPatientDetails from "./pages/doctor/patients/PatientDetails";

import StartConsultation from "./pages/doctor/consultation/StartConsultation";
import CompleteConsultation from "./pages/doctor/consultation/CompleteConsultation";

import AppointmentHistory from "./pages/doctor/appointments/AppointmentHistory";

// Patient Pages
import PatientDashboard from "./pages/patient/dashboard/Dashboard";
import PatientProfile from "./pages/patient/profile/MyProfile";

import PatientDoctorList from "./pages/patient/doctors/DoctorList";
import PatientDoctorDetails from "./pages/patient/doctors/DoctorDetails";

import PatientBookAppointment from "./pages/patient/appointments/BookAppointment";
import MyAppointments from "./pages/patient/appointments/MyAppointments";
import PatientAppointmentDetails from "./pages/patient/appointments/AppointmentDetails";

import MyToken from "./pages/patient/tokens/MyToken";
import QueueTracking from "./pages/patient/tokens/QueueTracking";

import PatientPaymentHistory from "./pages/patient/payments/PaymentHistory";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />
          <Route
            path="/reset-password/:token"
            element={<ResetPassword />}
          />
        </Route>

        {/* Protected Application Routes */}
        <Route element={<ProtectedRoute />}>
          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <RoleBasedRoute allowedRoles={["admin"]}>
                <AdminLayout />
              </RoleBasedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />

            <Route path="dashboard" element={<AdminDashboard />} />

            <Route path="doctors" element={<DoctorList />} />
            <Route path="doctors/add" element={<AddDoctor />} />
            <Route path="doctors/edit/:id" element={<EditDoctor />} />
            <Route path="doctors/:id" element={<DoctorDetails />} />

            <Route path="clinics" element={<ClinicList />} />
            <Route path="clinics/add" element={<AddClinic />} />
            <Route path="clinics/edit/:id" element={<EditClinic />} />
            <Route path="clinics/:id" element={<ClinicDetails />} />

            <Route path="schedules" element={<ScheduleList />} />
            <Route path="schedules/add" element={<AddSchedule />} />
            <Route path="schedules/edit/:id" element={<EditSchedule />} />

            <Route path="receptionists" element={<ReceptionistList />} />
            <Route path="receptionists/add" element={<AddReceptionist />} />
            <Route
              path="receptionists/edit/:id"
              element={<EditReceptionist />}
            />

            <Route path="patients" element={<AdminPatientList />} />
            <Route
              path="patients/:id"
              element={<AdminPatientDetails />}
            />

            <Route
              path="appointments"
              element={<AdminAppointmentList />}
            />
            <Route
              path="appointments/:id"
              element={<AdminAppointmentDetails />}
            />

            <Route path="tokens" element={<AdminTokenList />} />
            <Route path="payments" element={<AdminPaymentList />} />

            <Route path="reports" element={<DashboardReport />} />
            <Route
              path="reports/appointments"
              element={<AppointmentReport />}
            />
            <Route path="reports/doctors" element={<DoctorReport />} />
            <Route path="reports/payments" element={<PaymentReport />} />

            <Route path="profile" element={<AdminProfile />} />
            <Route
              path="change-password"
              element={<ChangePassword />}
            />
          </Route>

          {/* Receptionist Routes */}
          <Route
            path="/receptionist"
            element={
              <RoleBasedRoute allowedRoles={["receptionist"]}>
                <ReceptionistLayout />
              </RoleBasedRoute>
            }
          >
            <Route index element={<ReceptionistDashboard />} />

            <Route
              path="dashboard"
              element={<ReceptionistDashboard />}
            />

            <Route
              path="patients"
              element={<ReceptionistPatientList />}
            />
            <Route path="patients/add" element={<AddPatient />} />
            <Route path="patients/edit/:id" element={<EditPatient />} />
            <Route
              path="patients/:id"
              element={<ReceptionistPatientDetails />}
            />

            <Route
              path="appointments"
              element={<ReceptionistAppointmentList />}
            />
            <Route
              path="appointments/book"
              element={<BookAppointment />}
            />
            <Route
              path="appointments/edit/:id"
              element={<EditAppointment />}
            />
            <Route
              path="appointments/:id"
              element={<ReceptionistAppointmentDetails />}
            />

            <Route path="tokens/generate" element={<GenerateToken />} />
            <Route path="tokens" element={<ReceptionistTokenList />} />
            <Route
              path="queue"
              element={<QueueManagement />}
            />

            <Route path="payments/collect" element={<CollectPayment />} />
            <Route
              path="payments"
              element={<ReceptionistPaymentHistory />}
            />

            <Route path="profile" element={<ReceptionistProfile />} />
            <Route
              path="change-password"
              element={<ChangePassword />}
            />
          </Route>

          {/* Doctor Routes */}
          <Route
            path="/doctor"
            element={
              <RoleBasedRoute allowedRoles={["doctor"]}>
                <DoctorLayout />
              </RoleBasedRoute>
            }
          >
            <Route index element={<DoctorDashboard />} />

            <Route path="dashboard" element={<DoctorDashboard />} />
            <Route path="profile" element={<DoctorProfile />} />
            <Route path="schedule" element={<MySchedule />} />

            <Route path="queue" element={<MyQueue />} />
            <Route path="queue/:id" element={<QueueDetails />} />
            <Route
              path="queue/call-next"
              element={<CallNextPatient />}
            />

            <Route
              path="patients/:id"
              element={<DoctorPatientDetails />}
            />

            <Route
              path="consultation/start/:id"
              element={<StartConsultation />}
            />
            <Route
              path="consultation/complete/:id"
              element={<CompleteConsultation />}
            />

            <Route
              path="appointments"
              element={<AppointmentHistory />}
            />

            <Route
              path="change-password"
              element={<ChangePassword />}
            />
          </Route>

          {/* Patient Routes */}
          <Route
            path="/patient"
            element={
              <RoleBasedRoute allowedRoles={["patient"]}>
                <PatientLayout />
              </RoleBasedRoute>
            }
          >
            <Route index element={<PatientDashboard />} />

            <Route path="dashboard" element={<PatientDashboard />} />
            <Route path="profile" element={<PatientProfile />} />

            <Route path="doctors" element={<PatientDoctorList />} />
            <Route
              path="doctors/:id"
              element={<PatientDoctorDetails />}
            />

            <Route
              path="appointments/book"
              element={<PatientBookAppointment />}
            />
            <Route
              path="appointments"
              element={<MyAppointments />}
            />
            <Route
              path="appointments/:id"
              element={<PatientAppointmentDetails />}
            />

            <Route path="tokens" element={<MyToken />} />
            <Route
              path="tokens/queue"
              element={<QueueTracking />}
            />

            <Route
              path="payments"
              element={<PatientPaymentHistory />}
            />

            <Route
              path="change-password"
              element={<ChangePassword />}
            />
          </Route>
        </Route>

        {/* Default Routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
