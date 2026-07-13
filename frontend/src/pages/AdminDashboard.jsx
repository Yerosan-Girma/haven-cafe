import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import { HiUsers, HiCalendar, HiShoppingBag, HiStar, HiClock, HiCheckCircle, HiXCircle, HiRefresh } from 'react-icons/hi'
import { Link } from 'react-router-dom'
import { adminAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import SectionTitle from '../components/common/SectionTitle'

const AdminDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentReservations, setRecentReservations] = useState([])
  const [recentUsers, setRecentUsers] = useState([])
  const [potentialConflicts, setPotentialConflicts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const response = await adminAPI.getDashboardStats()
      if (response.data.success) {
        setStats(response.data.stats)
        setRecentReservations(response.data.recentReservations || [])
        setRecentUsers(response.data.recentUsers || [])
        setPotentialConflicts(response.data.potentialConflicts || [])
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const handleRetry = useCallback(() => {
    setRetryCount(prev => prev + 1)
    fetchDashboardData()
  }, [fetchDashboardData])

  const getStatusColor = useCallback((status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700'
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'cancelled':
        return 'bg-red-100 text-red-700'
      case 'completed':
        return 'bg-blue-100 text-blue-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }, [])

  const statCards = useMemo(() => [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: HiUsers,
      color: 'from-blue-500 to-cyan-500',
      link: '/admin/users'
    },
    {
      title: 'Total Reservations',
      value: stats?.totalReservations || 0,
      icon: HiCalendar,
      color: 'from-amber-500 to-orange-500',
      link: '/admin/reservations'
    },
    {
      title: 'Pending Reservations',
      value: stats?.pendingReservations || 0,
      icon: HiClock,
      color: 'from-yellow-500 to-amber-500',
      link: '/admin/reservations'
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: HiShoppingBag,
      color: 'from-purple-500 to-pink-500',
      link: '/admin/orders'
    },
    {
      title: 'Total Reviews',
      value: stats?.totalReviews || 0,
      icon: HiStar,
      color: 'from-green-500 to-emerald-500',
      link: '#'
    },
    {
      title: 'Confirmed Reservations',
      value: stats?.confirmedReservations || 0,
      icon: HiCheckCircle,
      color: 'from-emerald-500 to-teal-500',
      link: '/admin/reservations'
    }
  ], [stats])

  if (loading) {
    return (
      <div className="pt-24 pb-16">
        <div className="container-custom">
          <SectionTitle
            title="Admin Dashboard"
            subtitle="Manage your cafe's users, reservations, and orders"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded w-16"></div>
                  </div>
                  <div className="w-14 h-14 bg-gray-200 rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-32 mb-6"></div>
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-4">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-32"></div>
                  </div>
                  <div className="w-16 h-6 bg-gray-200 rounded-full"></div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-32 mb-6"></div>
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-4">
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-32"></div>
                  </div>
                  <div className="w-16 h-6 bg-gray-200 rounded-full"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="pt-24 pb-16">
        <div className="container-custom">
          <SectionTitle
            title="Admin Dashboard"
            subtitle="Manage your cafe's users, reservations, and orders"
          />
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <HiXCircle className="text-5xl text-red-500 mx-auto mb-4" />
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={handleRetry}
              className="px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center gap-2 mx-auto"
            >
              <HiRefresh />
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-24 pb-16"
    >
      <div className="container-custom">
        <SectionTitle
          title="Admin Dashboard"
          subtitle="Manage your cafe's users, reservations, and orders"
        />

        {/* Conflict Alert */}
        {potentialConflicts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl"
          >
            <h4 className="font-semibold text-red-700 mb-2">⚠️ Potential Scheduling Conflicts</h4>
            <p className="text-sm text-red-600 mb-3">
              {potentialConflicts.length} time slot(s) have more than 3 reservations. Please review and adjust as needed.
            </p>
            <Link to="/admin/reservations" className="text-sm text-red-700 font-medium hover:underline">
              View Reservations →
            </Link>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {statCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <Link key={index} to={stat.link}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm font-medium mb-1">{stat.title}</p>
                      <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                    </div>
                    <div className={`w-14 h-14 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                      <Icon className="text-2xl text-white" />
                    </div>
                  </div>
                </motion.div>
              </Link>
            )
          })}
        </div>

        {/* Recent Reservations & Users */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Reservations */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading font-bold text-xl text-gray-800">Recent Reservations</h3>
              <Link to="/admin/reservations" className="text-amber-600 hover:text-amber-700 font-medium text-sm">
                View All
              </Link>
            </div>
            <div className="space-y-4">
              {recentReservations.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No reservations yet</p>
              ) : (
                recentReservations.slice(0, 5).map((reservation) => (
                  <div key={reservation._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{reservation.name}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(reservation.date).toLocaleDateString()} at {reservation.time}
                      </p>
                      <p className="text-sm text-gray-500">{reservation.guests} guests</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(reservation.status)}`}>
                      {reservation.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </motion.div>

          {/* Recent Users */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading font-bold text-xl text-gray-800">Recent Users</h3>
              <Link to="/admin/users" className="text-amber-600 hover:text-amber-700 font-medium text-sm">
                View All
              </Link>
            </div>
            <div className="space-y-4">
              {recentUsers.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No users yet</p>
              ) : (
                recentUsers.slice(0, 5).map((user) => (
                  <div key={user._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      user.role === 'staff' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default React.memo(AdminDashboard)
