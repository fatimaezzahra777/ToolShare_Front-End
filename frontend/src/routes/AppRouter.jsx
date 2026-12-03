import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute.jsx'
import RoleRedirect from './RoleRedirect.jsx'
import ClientLayout from '../layouts/ClientLayout.jsx'
import ClientStores from '../pages/client/ClientStores.jsx'
import ClientStoreDetail from '../pages/client/ClientStoreDetail.jsx'
import ClientEquipment from '../pages/client/ClientEquipment.jsx'
import ClientEquipmentDetail from '../pages/client/ClientEquipmentDetail.jsx'
import ClientReservations from '../pages/client/ClientReservations.jsx'
import ManagerLayout from '../layouts/ManagerLayout.jsx'
import AdminLayout from '../layouts/AdminLayout.jsx'
import AdminDashboard from '../pages/admin/AdminDashboard.jsx'
import Login from '../pages/auth/Login.jsx'
import NotFound from '../pages/NotFound.jsx'
import Forbidden from '../pages/Forbidden.jsx'
import AdminStores from '../pages/admin/AdminStores.jsx'
import AdminUsers from '../pages/admin/AdminUsers.jsx'
import AdminReservations from '../pages/admin/AdminReservations.jsx'
import ManagerEquipment from '../pages/manager/ManagerEquipment.jsx'
import ManagerReservations from '../pages/manager/ManagerReservations.jsx'

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forbidden" element={<Forbidden />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<RoleRedirect />} />
      </Route>

      <Route element={<ProtectedRoute roles={['UTILISATEUR']} />}>
        <Route path="/client" element={<ClientLayout />}>
          <Route index element={<Navigate to="stores" replace />} />
          <Route path="stores" element={<ClientStores  />} />
          <Route path="stores/:id" element={<ClientStoreDetail />} />
          <Route path="equipment" element={<ClientEquipment />} />
          <Route path="equipment/:id" element={<ClientEquipmentDetail />} />
          <Route path="reservations" element={<ClientReservations />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['GESTIONNAIRE']} />}>
        <Route path="/manager" element={<ManagerLayout />}>
          <Route index element={<Navigate to="equipment" replace />} />
          <Route path="equipment" element={<ManagerEquipment />} />
          <Route path="reservations" element={<ManagerReservations />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="stores" element={<AdminStores />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="reservations" element={<AdminReservations />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
