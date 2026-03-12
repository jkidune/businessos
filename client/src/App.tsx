import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { supabase } from '@/lib/supabase'

import LoginPage     from '@/pages/LoginPage'
import SignupPage    from '@/pages/SignupPage'
import DashboardPage from '@/pages/DashboardPage'
import InventoryPage from '@/pages/InventoryPage'
import PurchasesPage from '@/pages/PurchasesPage'
import POSPage       from '@/pages/POSPage'
import MarketingPage from '@/pages/MarketingPage'

import AppLayout      from '@/components/layout/AppLayout'
import ProtectedRoute from '@/components/auth/ProtectedRoute'

export default function App() {
  const { refreshSession, setUser } = useAuthStore()

  useEffect(() => {
    refreshSession()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) refreshSession()
      else setUser(null)
    })
    return () => subscription.unsubscribe()
  }, [refreshSession, setUser])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"  element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/"          element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/purchases" element={<PurchasesPage />} />
            <Route path="/pos"       element={<POSPage />} />
            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/marketing" element={<MarketingPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
