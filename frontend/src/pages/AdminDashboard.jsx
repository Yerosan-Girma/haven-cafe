import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  HiUsers,
  HiCalendar,
  HiShoppingBag,
  HiCollection,
  HiClock,
  HiMail,
  HiXCircle,
  HiRefresh,
  HiCurrencyDollar,
  HiBell,
  HiCheckCircle,
} from 'react-icons/hi'
import { Link } from 'react-router-dom'
import { adminAPI } from '../utils/api'
import SectionTitle from '../components/common/SectionTitle'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [recentReservations, setRecentReservations] = useState([])
  const [recentUsers, setRecentUsers] = useState([])
  const [potentialConflicts, setPotentialConflicts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acknowledgingId, setAcknowledgingId] = useState(null)

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const response = await adminAPI.getDashboardStats()
      if (response.data.success) {
        setStats(response.data.stats)
        setRecentOrders(response.data.recentOrders || [])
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

  const handleAcknowledgeOrder = useCallback(async (orderId) => {
    setAcknowledgingId(orderId)
    try {
      const response = await adminAPI.acknowledgeOrder(orderId)
      if (response.data.success) {
        setRecentOrders((prev) =>
          prev.map((o) => (o._id === orderId ? response.data.order : o))
        )
        setStats((prev) =>
          prev
            ? {
                ...prev,
                unacknowledgedPaidOrders: Math.max(0, (prev.unacknowledgedPaidOrders || 1) - 1),
              }
            : prev
        )
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to acknowledge order notification')
    } finally {
      setAcknowledgingId(null)
    }
  }, [])

  useEffect(() => {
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

  const statCards = useMemo(
    () => [
      {
        title: 'Menu Items',
        value: stats?.totalMenuItems || 0,
        icon: HiCollection,
        color: 'from-amber-500 to-orange-500',
        link: '/admin/menu',
      },
      {
        title: 'Total Orders',
        value: stats?.totalOrders || 0,
        icon: HiShoppingBag,
        color: 'from-purple-500 to-pink-500',
        link: '/admin/orders',
      },
      {
        title: 'Order Revenue',
        value: `$${Number(stats?.totalRevenue || 0).toFixed(2)}`,
        icon: HiCurrencyDollar,
        color: 'from-emerald-500 to-teal-500',
        link: '/admin/orders',
      },
      {
        title: 'Total Reservations',
        value: stats?.totalReservations || 0,
        icon: HiCalendar,
        color: 'from-blue-500 to-indigo-500',
        link: '/admin/reservations',
      },
      {
        title: 'Pending Reservations',
        value: stats?.pendingReservations || 0,
        icon: HiClock,
        color: 'from-yellow-500 to-amber-500',
        link: '/admin/reservations',
      },
      {
        title: 'Total Users',
        value: stats?.totalUsers || 0,
        icon: HiUsers,
        color: 'from-cyan-500 to-blue-500',
        link: '/admin/users',
      },
      {
        title: 'Unread Messages',
        value: stats?.unreadContacts || 0,
        icon: HiMail,
        color: 'from-rose-500 to-red-500',
        link: '/admin/contacts',
      },
    ],
    [stats]
  )

  if (loading) {
    return (
      <div className="pt-28 pb-16">
        <div className="container-custom px-4">
          <SectionTitle
            as="h1"
            title="Admin Dashboard"
            subtitle="Manage your café's menu, users, reservations, and orders"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="pt-28 pb-16">
        <div className="container-custom px-4">
          <SectionTitle
            as="h1"
            title="Admin Dashboard"
            subtitle="Manage your café's menu, users, reservations, and orders"
          />
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <HiXCircle className="text-5xl text-red-500 mx-auto mb-4" />
            <p className="text-red-600 mb-4">{error}</p>
            <button
              type="button"
              onClick={fetchDashboardData}
              className="px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors inline-flex items-center gap-2"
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
      className="pt-28 pb-16 overflow-x-hidden"
    >
      <div className="container-custom px-4">
        <SectionTitle
          as="h1"
          title="Admin Dashboard"
          subtitle="Manage your café's menu, users, reservations, and orders"
        />

        {potentialConflicts.length > 0 && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl">
            <h2 className="font-semibold text-red-700 mb-2">⚠️ Potential Scheduling Conflicts</h2>
            <p className="text-sm text-red-600 mb-3">
              {potentialConflicts.length} time slot(s) today have more than 3 reservations.
            </p>
            <Link to="/admin/reservations" className="text-sm text-red-700 font-medium hover:underline">
              View Reservations →
            </Link>
          </div>
        )}

        {(stats?.unacknowledgedPaidOrders || 0) > 0 && (
          <div className="mb-8 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                <HiBell className="text-xl" />
              </div>
              <div className="min-w-0">
                <h2 className="font-semibold text-emerald-900">
                  {stats.unacknowledgedPaidOrders} Paid Customer Order(s) — Auto-Approved
                </h2>
                <p className="text-sm text-emerald-800">
                  Paid orders are automatically approved for fulfillment without admin approval. Review the announced items below and fulfill as ordered.
                </p>
              </div>
            </div>
            <Link
              to="/admin/orders"
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors flex-shrink-0"
            >
              Open Order Queue →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {statCards.map((stat) => {
            const Icon = stat.icon
            return (
              <Link key={stat.title} to={stat.link}>
                <motion.div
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

        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-heading font-bold text-xl text-gray-800 flex items-center gap-2">
                <HiBell className="text-amber-600" /> Order Announcements
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Paid customer orders are auto-approved without manual approval — fulfill items as ordered.
              </p>
            </div>
            <Link to="/admin/orders" className="text-amber-600 hover:text-amber-700 font-medium text-sm">
              Manage All Orders →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No customer orders announced yet</p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => {
                const isPaidAutoApproved = order.autoApproved || order.paymentStatus === 'paid'
                const customerDisplay = order.user?.name || order.customerName || 'Guest Customer'
                return (
                  <div
                    key={order._id}
                    className={`p-4 rounded-xl border ${
                      isPaidAutoApproved && !order.adminAcknowledged
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono font-bold text-amber-700 text-sm">
                            {order.orderNumber}
                          </span>
                          <span className="font-semibold text-gray-800 text-sm">
                            {customerDisplay}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium capitalize bg-white border border-gray-200 text-gray-700">
                            {order.orderType}
                          </span>
                          {isPaidAutoApproved ? (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                              Paid · Auto-Approved (No Approval Needed)
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                              Cash · Payment Pending
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 break-words">
                          {order.orderItems
                            ?.map((item) =>
                              item.specialInstructions && order.isCustomOrder
                                ? item.specialInstructions
                                : `${item.quantity}× ${item.name}`
                            )
                            .join(', ')}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Phone: {order.contactPhone}
                          {order.tableNumber ? ` · Table #${order.tableNumber}` : ''}
                          {order.scheduledTime ? ` · Scheduled: ${order.scheduledTime}` : ''}
                          {order.total !== undefined ? ` · Total: $${Number(order.total).toFixed(2)}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {order.adminAcknowledged ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium bg-gray-200 text-gray-700">
                            <HiCheckCircle /> Announced &amp; Seen
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={acknowledgingId === order._id}
                            onClick={() => handleAcknowledgeOrder(order._id)}
                            className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-semibold hover:bg-amber-700 transition-colors disabled:opacity-50"
                          >
                            {acknowledgingId === order._id ? 'Saving...' : 'Acknowledge'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-bold text-xl text-gray-800">Recent Reservations</h2>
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
                        {new Date(reservation.date).toISOString().slice(0, 10)} at {reservation.time}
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
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-bold text-xl text-gray-800">Recent Users</h2>
              <Link to="/admin/users" className="text-amber-600 hover:text-amber-700 font-medium text-sm">
                View All
              </Link>
            </div>
            <div className="space-y-4">
              {recentUsers.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No users yet</p>
              ) : (
                recentUsers.slice(0, 5).map((u) => (
                  <div key={u._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{u.name}</p>
                      <p className="text-sm text-gray-500">{u.email}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        u.role === 'admin'
                          ? 'bg-purple-100 text-purple-700'
                          : u.role === 'staff'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default React.memo(AdminDashboard)
