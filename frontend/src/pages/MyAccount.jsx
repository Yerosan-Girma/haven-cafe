import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiShoppingBag, HiCalendar, HiCreditCard, HiXCircle, HiRefresh } from 'react-icons/hi'
import toast from 'react-hot-toast'
import SectionTitle from '../components/common/SectionTitle'
import { orderAPI, reservationAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'

const MyAccount = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [ordersRes, reservationsRes] = await Promise.all([
        orderAPI.getMyOrders(),
        reservationAPI.getMyReservations(),
      ])
      if (ordersRes.data.success) setOrders(ordersRes.data.data || [])
      if (reservationsRes.data.success) setReservations(reservationsRes.data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your account history')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSimulatePay = async (orderId) => {
    setBusyId(orderId)
    try {
      const { data } = await orderAPI.simulatePayment(orderId, {
        paymentMethod: 'card',
        paymentSimulation: {
          cardBrand: 'Visa',
          cardLast4: '4242',
          scenario: 'approve',
        },
      })
      if (data.success) {
        setOrders((prev) => prev.map((o) => (o._id === orderId ? data.data : o)))
        toast.success(`Payment simulated for ${data.data.orderNumber}`)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment simulation failed')
    } finally {
      setBusyId(null)
    }
  }

  const handleCancelOrder = async (orderId) => {
    setBusyId(orderId)
    try {
      const { data } = await orderAPI.cancel(orderId)
      if (data.success) {
        setOrders((prev) => prev.map((o) => (o._id === orderId ? data.data : o)))
        toast.success('Order cancelled')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel order')
    } finally {
      setBusyId(null)
    }
  }

  const handleCancelReservation = async (resId) => {
    setBusyId(resId)
    try {
      const { data } = await reservationAPI.update(resId, { status: 'cancelled' })
      if (data.success) {
        setReservations((prev) => prev.map((r) => (r._id === resId ? data.data : r)))
        toast.success('Reservation cancelled')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel reservation')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-28 pb-16"
    >
      <div className="container-custom px-4 max-w-5xl mx-auto">
        <SectionTitle
          as="h1"
          title={`Welcome, ${user?.name?.split(' ')[0] || 'Guest'}`}
          subtitle="Track your orders, simulate payments, and manage reservations"
        />

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm transition-all ${
              activeTab === 'orders'
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg'
                : 'bg-white text-gray-700 shadow hover:bg-amber-50'
            }`}
          >
            <HiShoppingBag /> My Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reservations')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm transition-all ${
              activeTab === 'reservations'
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg'
                : 'bg-white text-gray-700 shadow hover:bg-amber-50'
            }`}
          >
            <HiCalendar /> My Reservations ({reservations.length})
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-red-600">
            <span>{error}</span>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-1 px-3 py-1 bg-red-600 text-white rounded-lg text-sm"
            >
              <HiRefresh /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600" />
          </div>
        ) : activeTab === 'orders' ? (
          orders.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
              <HiShoppingBag className="text-6xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg mb-6">You haven&apos;t placed any orders yet.</p>
              <Link
                to="/menu"
                className="inline-block px-6 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const canPay =
                  order.orderStatus !== 'cancelled' &&
                  order.paymentStatus !== 'paid' &&
                  order.paymentStatus !== 'refunded'
                const canCancel = !['delivered', 'completed', 'cancelled'].includes(order.orderStatus)

                return (
                  <div key={order._id} className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4 mb-4">
                      <div>
                        <span className="font-mono font-bold text-amber-600 text-lg">
                          {order.orderNumber}
                        </span>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {new Date(order.createdAt).toLocaleString()} ·{' '}
                          <span className="capitalize">{order.orderType}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {(order.autoApproved || order.paymentStatus === 'paid') && (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                            Auto-Approved · No Approval Needed
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-full text-xs font-semibold capitalize bg-amber-100 text-amber-800">
                          Order: {order.orderStatus}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                            order.paymentStatus === 'paid'
                              ? 'bg-green-100 text-green-700'
                              : order.paymentStatus === 'refunded'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          Payment: {order.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-sm text-gray-700 mb-4">
                      {order.orderItems?.map((item, idx) => (
                        <div key={item._id || idx} className="flex justify-between">
                          <span>
                            {item.quantity}× {item.name}
                            {item.specialInstructions ? ` (${item.specialInstructions})` : ''}
                          </span>
                          <span className="font-medium">
                            ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.paymentDetails?.transactionId && (
                      <p className="text-xs font-mono text-gray-500 mb-3">
                        Transaction: {order.paymentDetails.transactionId}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-gray-100">
                      <span className="text-lg font-bold text-gray-800">
                        Total: <span className="gradient-text">${Number(order.total).toFixed(2)}</span>
                      </span>

                      <div className="flex flex-wrap gap-2">
                        {canPay && (
                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() => handleSimulatePay(order._id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-xl text-xs font-semibold hover:bg-green-700 disabled:opacity-50"
                          >
                            <HiCreditCard /> Simulate Card Pay
                          </button>
                        )}
                        {canCancel && (
                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() => handleCancelOrder(order._id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 border border-red-300 text-red-600 rounded-xl text-xs font-semibold hover:bg-red-50 disabled:opacity-50"
                          >
                            <HiXCircle /> Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )
        ) : reservations.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
            <HiCalendar className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg mb-6">You have no reservations yet.</p>
            <Link
              to="/reservation"
              className="inline-block px-6 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700"
            >
              Book a Table
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((res) => {
              const canCancel = ['pending', 'confirmed'].includes(res.status)
              return (
                <div
                  key={res._id}
                  className="bg-white rounded-2xl shadow-lg p-6 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono font-bold text-amber-600">
                        {res.confirmationNumber}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-amber-50 text-amber-700">
                        {res.serviceType}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">
                      {new Date(res.date).toISOString().slice(0, 10)} at {res.time} · {res.guests} guest(s)
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold capitalize bg-gray-100 text-gray-700">
                      {res.status}
                    </span>
                    {canCancel && (
                      <button
                        type="button"
                        disabled={busyId === res._id}
                        onClick={() => handleCancelReservation(res._id)}
                        className="px-4 py-2 border border-red-300 text-red-600 rounded-xl text-xs font-semibold hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default MyAccount
