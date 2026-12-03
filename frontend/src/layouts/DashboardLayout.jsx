import { Outlet } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar.jsx'

export default function DashboardLayout({ role, links }) {
  return (
    <div className="app-layout">
      <Sidebar role={role} links={links} />
      <main className="main-content"><Outlet /></main>
    </div>
  )
}
