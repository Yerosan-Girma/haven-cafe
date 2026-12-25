import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { HiCalendar, HiUser, HiMail, HiPhone, HiTrash, HiPencil, HiSearch, HiFilter, HiEye } from 'react-icons/hi'
import { Link } from 'react-router-dom'
import { adminAPI } from '../utils/api'
import SectionTitle from '../components/common/SectionTitle'

const AdminReservations = () => {
  const [reservations, setReservations] = useState([])
  const [filteredReservations, setFilteredReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [selectedReservation, setSelectedReservation] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [adminNotes, setAdminNotes] = useState('')

  useEffect(() => {
    fetchReservations()
  }, [])

  useEffect(() => {
    filterReservations()
  }, [searchTerm, statusFilter, serviceFilter, reservations])

  const fetchReservations = async () => {
    try {
      setLoading(true)
      const response = await adminAPI.getAllReservations()
      if (response.data.success) {
        setReservations(response.data.reservations)
        setFilteredReservations(response.data.reservations)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reservations')
    } finally {
      setLoading(false)
    }
  }

  const filterReservations = () => {
    let filtered = [...reservations]

    if (searchTerm) {
      filtered = filtered.filter(res =>
        res.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        res.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        res.confirmationNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(res => res.status === statusFilter)
    }

    if (serviceFilter !== 'all') {
      filtered = filtered.filter(res => res.serviceType === serviceFilter)
    }

    setFilteredReservations(filtered)
  }

  const handleDeleteReservation = async () => {
    if (!selectedReservation) return

    try {
      await adminAPI.deleteReservation(selectedReservation._id)
      setReservations(reservations.filter(res => res._id !== selectedReservation._id))
      setShowDeleteModal(false)
      setSelectedReservation(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete reservation')
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedReservation || !newStatus) return

    try {
      const response = await adminAPI.updateReservationStatus(selectedReservation._id, newStatus, adminNotes)
      if (response.data.success) {
        setReservations(reservations.map(res =>
          res._id === selectedReservation._id ? response.data.reservation : res
        ))
        setShowStatusModal(false)
        setSelectedReservation(null)
        setNewStatus('')
        setAdminNotes('')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update reservation status')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700'
      case 'pending':
        return 'bg-yellow-100 text-yellow-700'
      case 'cancelled':
        return 'bg-red-100 text-red-700'
      case 'completed':
        return 'bg-blue-100 text-blue-700'
      case 'no-show':
        return 'bg-gray-100 text-gray-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getServiceTypeLabel = (serviceType) => {
    switch (serviceType) {
      case 'dine-in':
        return 'Dine In'
      case 'take-away':
        return 'Take Away'
      case 'home-delivery':
        return 'Home Delivery'
      case 'catering':
        return 'Catering'
      case 'private-events':
        return 'Private Events'
      default:
        return serviceType
    }
  }

  const getServiceTypeColor = (serviceType) => {
    switch (serviceType) {
      case 'dine-in':
        return 'bg-blue-100 text-blue-700'
      case 'take-away':
        return 'bg-orange-100 text-orange-700'
      case 'home-delivery':
        return 'bg-green-100 text-green-700'
      case 'catering':
        return 'bg-purple-100 text-purple-700'
      case 'private-events':
        return 'bg-pink-100 text-pink-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  if (loading) {
    return (
      <div className="pt-24 pb-16">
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
      className="pt-24 pb-16"
    >
      <div className="container-custom">
        <SectionTitle
          as="h1"
          title="Reservation Management"
          subtitle="Manage and control all table reservations"
        />

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
            {error}
          </div>
        )}

        {/* Search and Filter */}
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <HiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, or confirmation number..."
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
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no-show">No Show</option>
              </select>
            </div>
            <div className="relative">
              <HiFilter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 appearance-none"
              >
                <option value="all">All Services</option>
                <option value="dine-in">Dine In</option>
                <option value="take-away">Take Away</option>
                <option value="home-delivery">Home Delivery</option>
                <option value="catering">Catering</option>
                <option value="private-events">Private Events</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reservations Table */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Service</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Confirmation</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Customer</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Date & Time</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Details</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredReservations.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                      No reservations found
                    </td>
                  </tr>
                ) : (
                  filteredReservations.map((reservation) => (
                    <tr key={reservation._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getServiceTypeColor(reservation.serviceType)}`}>
                          {getServiceTypeLabel(reservation.serviceType)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm font-medium text-amber-600">
                          {reservation.confirmationNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-800">{reservation.name}</p>
                          <p className="text-sm text-gray-500">{reservation.email}</p>
                          <p className="text-sm text-gray-500">{reservation.phone}</p>
                          {reservation.user && (
                            <p className="text-xs text-purple-600 mt-1">Registered User</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-gray-800 font-medium">
                            {new Date(reservation.date).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-500">{reservation.time}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-gray-800 font-medium">{reservation.guests} guests</p>
                          <p className="text-xs text-gray-500 capitalize">{(reservation.tablePreference || 'no-preference').replace('-', ' ')}</p>
                          {reservation.specialRequests && (
                            <p className="text-xs text-amber-600 mt-1 truncate max-w-[150px]" title={reservation.specialRequests}>
                              {reservation.specialRequests}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(reservation.status)}`}>
                            {reservation.status}
                          </span>
                          {reservation.occasion !== 'none' && (
                            <p className="text-xs text-amber-600 mt-1 capitalize">{reservation.occasion}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setSelectedReservation(reservation)
                              setNewStatus(reservation.status)
                              setAdminNotes(reservation.adminNotes || '')
                              setShowStatusModal(true)
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Update Status"
                          >
                            <HiPencil className="text-lg" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedReservation(reservation)
                              setShowDeleteModal(true)
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Reservation"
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

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full mx-4"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-4">Delete Reservation</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete reservation {selectedReservation?.confirmationNumber} for {selectedReservation?.name}? This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => {
                    setShowDeleteModal(false)
                    setSelectedReservation(null)
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteReservation}
                  className="px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Status Update Modal */}
        {showStatusModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full mx-4"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-4">Update Reservation Status</h3>
              <p className="text-gray-600 mb-4">
                Update status for {selectedReservation?.confirmationNumber}
              </p>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 mb-4"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no-show">No Show</option>
              </select>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes (optional)
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  placeholder="Add any notes about this reservation..."
                />
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => {
                    setShowStatusModal(false)
                    setSelectedReservation(null)
                    setNewStatus('')
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateStatus}
                  className="px-6 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors"
                >
                  Update
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default AdminReservations
