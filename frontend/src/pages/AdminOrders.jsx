import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HiSearch, HiFilter, HiPencil, HiTrash } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'
import { adminAPI } from '../utils/api'

const AdminOrders = () => {
  const [orders, setOrders] = useState([])
  const [filteredOrders, setFilteredOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [newPaymentStatus, setNewPaymentStatus] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [])

  useEffect(() => {
    filterOrders()
  }, [searchTerm, statusFilter, typeFilter, orders])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getAllOrders()
      if (response.data.success) {
        setOrders(response.data.orders)
        setFilteredOrders(response.data.orders)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  const filterOrders = () => {
    let filtered = [...orders]

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (order) =>
          order.orderNumber?.toLowerCase().includes(term) ||
          order.contactPhone?.toLowerCase().includes(term) ||
          order.user?.name?.toLowerCase().includes(term) ||
          order.customerName?.toLowerCase().includes(term)
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((order) => order.orderStatus === statusFilter)
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter((order) => order.orderType === typeFilter)
    }

    setFilteredOrders(filtered)
  }

  const handleDeleteOrder = async () => {
    if (!selectedOrder) return

    try {
      await adminAPI.deleteOrder(selectedOrder._id)
      setOrders(orders.filter((order) => order._id !== selectedOrder._id))
      setShowDeleteModal(false)
      setSelectedOrder(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete order')
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return

    try {
      const response = await adminAPI.updateOrderStatus(
        selectedOrder._id,
        newStatus,
        newPaymentStatus
      )
      if (response.data.success) {
        setOrders(
          orders.map((order) =>
            order._id === selectedOrder._id ? response.data.order : order
          )
        )
        setShowStatusModal(false)
        setSelectedOrder(null)
        setNewStatus('')
        setNewPaymentStatus('')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update order status')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700'
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'preparing':
        return 'bg-blue-100 text-blue-700'
      case 'ready':
        return 'bg-purple-100 text-purple-700'
      case 'delivered':
        return 'bg-teal-100 text-teal-700'
      case 'completed':
        return 'bg-gray-100 text-gray-700'
      case 'cancelled':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'takeaway':
        return 'bg-orange-100 text-orange-700'
      case 'delivery':
        return 'bg-green-100 text-green-700'
      case 'dine-in':
        return 'bg-blue-100 text-blue-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getTypeLabel = (type) => {
    switch (type) {
      case 'takeaway':
        return 'Take Away'
      case 'delivery':
        return 'Delivery'
      case 'dine-in':
        return 'Dine In'
      default:
        return type
    }
  }

  if (loading) {
    return (
      <div className="pt-28 pb-16">
        <div className="container-custom">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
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
      className="pt-28 pb-16"
    >
      <div className="container-custom px-4">
        <SectionTitle
          as="h1"
          title="Order Management"
          subtitle="Manage and track all customer orders"
        />

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <HiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by order #, name, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div className="relative">
              <HiFilter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="preparing">Preparing</option>
                <option value="ready">Ready</option>
                <option value="delivered">Delivered</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="relative">
              <HiFilter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none"
              >
                <option value="all">All Types</option>
                <option value="takeaway">Take Away</option>
                <option value="delivery">Delivery</option>
                <option value="dine-in">Dine In</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Type</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Order #</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Customer</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Items</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Payment</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Total</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                      No orders found
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(order.orderType)}`}>
                          {getTypeLabel(order.orderType)}
                        </span>
                        {order.tableNumber && (
                          <p className="text-xs text-gray-500 mt-1">Table #{order.tableNumber}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm font-medium text-amber-600">
                          {order.orderNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-800">
                            {order.user?.name || order.customerName || 'Guest'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.user?.email || order.customerEmail || ''}
                          </p>
                          <p className="text-xs text-gray-500">{order.contactPhone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">
                          {order.orderItems?.map((item, idx) => (
                            <div key={item._id || idx}>
                              {item.quantity}× {item.name}
                              {item.specialInstructions ? (
                                <span className="text-xs text-gray-400 block">
                                  {item.specialInstructions}
                                </span>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs">
                        <p className="font-semibold capitalize text-gray-700">{order.paymentMethod}</p>
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded-full font-medium capitalize ${
                            order.paymentStatus === 'paid'
                              ? 'bg-green-100 text-green-700'
                              : order.paymentStatus === 'refunded'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                        {order.paymentDetails?.transactionId && (
                          <p className="font-mono text-[10px] text-gray-400 mt-1">
                            {order.paymentDetails.transactionId}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-800 font-medium">
                        ${order.total !== undefined ? Number(order.total).toFixed(2) : 'TBD'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                        {(order.autoApproved || order.paymentStatus === 'paid') && (
                          <p className="text-[11px] font-medium text-emerald-700 mt-1">
                            Auto-Approved
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(order)
                              setNewStatus(order.orderStatus)
                              setNewPaymentStatus(order.paymentStatus || 'pending')
                              setShowStatusModal(true)
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Update Status"
                          >
                            <HiPencil className="text-lg" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(order)
                              setShowDeleteModal(true)
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Order"
                          >
                            <HiTrash className="text-lg" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      <AnimatePresence>
        {showStatusModal && selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowStatusModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-md w-full mx-4"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4">Update Order Status</h2>
              <p className="text-gray-600 mb-4">Update status for {selectedOrder.orderNumber}</p>

              <label className="block text-sm font-medium text-gray-700 mb-1">Order Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 mb-4"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="preparing">Preparing</option>
                <option value="ready">Ready</option>
                <option value="delivered">Delivered</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Status</label>
              <select
                value={newPaymentStatus}
                onChange={(e) => setNewPaymentStatus(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 mb-6"
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowStatusModal(false)
                    setSelectedOrder(null)
                    setNewStatus('')
                    setNewPaymentStatus('')
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdateStatus}
                  className="px-6 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors"
                >
                  Update
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 max-w-md w-full mx-4"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-4">Delete Order</h2>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete order {selectedOrder.orderNumber}? This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false)
                    setSelectedOrder(null)
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteOrder}
                  className="px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default AdminOrders
