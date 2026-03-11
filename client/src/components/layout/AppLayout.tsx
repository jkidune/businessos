import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-cream font-sans">
      <Sidebar />
      <main className="ml-[220px] flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
