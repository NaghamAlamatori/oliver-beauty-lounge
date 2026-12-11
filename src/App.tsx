import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { CalendarPage } from "@/pages/CalendarPage";
import { NewAppointmentPage } from "@/pages/NewAppointmentPage";
import { AppointmentDetailsPage } from "@/pages/AppointmentDetailsPage";
import { EditAppointmentPage } from "@/pages/EditAppointmentPage";
import { NewOffDayPage } from "@/pages/NewOffDayPage";
import { EditOffDayPage } from "@/pages/EditOffDayPage";
import { ClientsPage } from "@/pages/ClientsPage";
import { ClientProfilePage } from "@/pages/ClientProfilePage";
import { StaffPage } from "@/pages/StaffPage";
import { StaffProfilePage } from "@/pages/StaffProfilePage";
import { ServicesPage } from "@/pages/ServicesPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";

export function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<CalendarPage />} />
        <Route path="/appointments/new" element={<NewAppointmentPage />} />
        <Route path="/appointments/:id" element={<AppointmentDetailsPage />} />
        <Route
          path="/appointments/:id/edit"
          element={<EditAppointmentPage />}
        />
        <Route path="/off-days/new" element={<NewOffDayPage />} />
        <Route path="/off-days/:id/edit" element={<EditOffDayPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/clients/:id" element={<ClientProfilePage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/staff/:id" element={<StaffProfilePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
