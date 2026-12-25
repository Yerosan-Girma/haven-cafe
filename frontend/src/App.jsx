import React, { useEffect, Suspense, lazy } from 'react'
import { Routes, Route, useLocation, Navigate, Link } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

import Layout from './components/layout/Layout'
import { useAuth } from './context/AuthContext'
import Home from './pages/Home'

const Menu = lazy(() => import('./pages/Menu'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Services = lazy(() => import('./pages/Services'))
const Reservation = lazy(() => import('./pages/Reservation'))
const TakeAway = lazy(() => import('./pages/TakeAway'))
const HomeDelivery = lazy(() => import('./pages/HomeDelivery'))
const Catering = lazy(() => import('./pages/Catering'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const MyAccount = lazy(() => import('./pages/MyAccount'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const AdminMenu = lazy(() => import('./pages/AdminMenu'))
const AdminUsers = lazy(() => import('./pages/AdminUsers'))
const AdminReservations = lazy(() => import('./pages/AdminReservations'))
const AdminOrders = lazy(() => import('./pages/AdminOrders'))
const AdminContacts = lazy(() => import('./pages/AdminContacts'))

const ProtectedRoute = ({ children, requireStaff = false }) => {
  const { user, isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requireStaff && user?.role !== 'admin' && user?.role !== 'staff') {
    return <Navigate to="/" replace />
  }

  return children
}

const NotFound = () => (
  <div className="pt-32 pb-20 text-center px-4">
    <h1 className="text-5xl font-heading font-bold gradient-text mb-4">404</h1>
    <p className="text-gray-600 text-lg mb-8">
      We couldn&apos;t find that page. Would you like to browse our menu instead?
    </p>
    <div className="flex justify-center gap-4">
      <Link
        to="/"
        className="px-6 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700"
      >
        Back to Home
      </Link>
      <Link
        to="/menu"
        className="px-6 py-3 border border-amber-600 text-amber-600 rounded-full font-semibold hover:bg-amber-50"
      >
        Browse Menu
      </Link>
    </div>
  </div>
)

function App() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Suspense
          fallback={
            <div className="flex justify-center items-center min-h-screen">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500" />
            </div>
          }
        >
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/services" element={<Services />} />
            <Route path="/reservation" element={<Reservation />} />
            <Route path="/take-away" element={<TakeAway />} />
            <Route path="/home-delivery" element={<HomeDelivery />} />
            <Route path="/catering" element={<Catering />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <MyAccount />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireStaff>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/menu"
              element={
                <ProtectedRoute requireStaff>
                  <AdminMenu />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requireStaff>
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reservations"
              element={
                <ProtectedRoute requireStaff>
                  <AdminReservations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute requireStaff>
                  <AdminOrders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/contacts"
              element={
                <ProtectedRoute requireStaff>
                  <AdminContacts />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </Layout>
  )
}

export default App
