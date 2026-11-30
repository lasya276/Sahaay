import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../layouts/AppLayout.jsx';
import AppointmentsPage from '../pages/AppointmentsPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import MedicinesPage from '../pages/MedicinesPage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';
import GuardianDashboard from '../pages/GuardianDashboard.jsx';

function AppRoutes() {
  return (
    <Routes>
      {/* Elderly App Routes (Nested inside AppLayout with bottom navigation) */}
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/medicines" element={<MedicinesPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      {/* Dedicated Guardian Dashboard Route (Own layout, no elderly bottom nav) */}
      <Route path="/guardian-demo" element={<GuardianDashboard />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;

