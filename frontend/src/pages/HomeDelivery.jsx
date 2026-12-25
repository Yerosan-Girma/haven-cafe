import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { HiShoppingBag, HiClock, HiPhone, HiLocationMarker, HiCheckCircle } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'
import { orderAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'

const HomeDelivery = () => {
  const { user, isAuthenticated } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    deliveryTime: '',
    deliveryAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
    },
    orderItems: '',
    specialInstructions: '',
    paymentMethod: 'cash',
    simScenario: 'approve',
  })

  const [submittedOrder, setSubmittedOrder] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }))
    }
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.deliveryTime ||
      !formData.orderItems.trim() ||
      !formData.deliveryAddress.street.trim() ||
      !formData.deliveryAddress.city.trim() ||
      !formData.deliveryAddress.state.trim() ||
      !formData.deliveryAddress.zipCode.trim()
    ) {
      setError('Please fill in all required fields')
      setIsSubmitting(false)
      return
    }

    try {
      const orderData = {
        orderType: 'delivery',
        name: formData.name.trim(),
        email: formData.email.trim(),
        contactPhone: formData.phone.trim(),
        deliveryTime: formData.deliveryTime,
        deliveryAddress: formData.deliveryAddress,
        orderItems: formData.orderItems.trim(),
        specialInstructions: formData.specialInstructions.trim(),
        paymentMethod: formData.paymentMethod,
        estimatedTime: 45,
      }

      if (formData.paymentMethod !== 'cash') {
        orderData.paymentSimulation = {
          cardBrand: formData.paymentMethod === 'online' ? 'Online Wallet' : 'Visa',
          cardLast4: formData.simScenario === 'decline' ? '0002' : '4242',
          scenario: formData.simScenario,
        }
      }

      const response = await orderAPI.create(orderData)
      if (response.data.success) {
        setSubmittedOrder(response.data.data)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
    setError('')
  }

  const handleAddressChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      deliveryAddress: {
        ...prev.deliveryAddress,
        [e.target.name]: e.target.value,
      },
    }))
    setError('')
  }

  if (submittedOrder) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="pt-28 pb-16 min-h-screen flex items-center justify-center"
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="text-center bg-white rounded-3xl p-10 shadow-2xl max-w-md mx-4"
        >
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <HiCheckCircle className="text-5xl text-green-500" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-gray-800 mb-4">
            Order Placed!
          </h1>
          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 mb-4">
            <p className="text-sm text-gray-600 mb-1">Order Number:</p>
            <p className="text-xl font-mono font-bold text-amber-600">
              {submittedOrder.orderNumber}
            </p>
            <p className="text-xs text-gray-600 mt-2 capitalize">
              Payment Status: <strong>{submittedOrder.paymentStatus}</strong>
            </p>
            {(submittedOrder.autoApproved || submittedOrder.paymentStatus === 'paid') && (
              <p className="text-xs font-semibold text-emerald-700 mt-1">
                Auto-Approved (No Admin Approval Needed) — Dispatching as ordered
              </p>
            )}
          </div>
          <p className="text-gray-600 mb-6">
            {submittedOrder.autoApproved || submittedOrder.paymentStatus === 'paid'
              ? `Your paid delivery order is approved immediately without waiting for admin approval and announced on the admin dashboard for ${submittedOrder.scheduledTime || 'your requested time'}.`
              : `Your delivery order has been placed. We'll deliver it to your address at ${submittedOrder.scheduledTime || 'the requested time'}.`}
          </p>
          <button
            type="button"
            onClick={() => setSubmittedOrder(null)}
            className="px-8 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700 transition-all"
          >
            Place Another Order
          </button>
        </motion.div>
      </motion.div>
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
          title="Home Delivery"
          subtitle="Enjoy our delicious food delivered to your doorstep"
        />

        <div className="max-w-4xl mx-auto">
          {isAuthenticated ? (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-700">
              <HiCheckCircle className="text-xl flex-shrink-0" />
              <span className="text-sm">
                You&apos;re signed in as <strong>{user?.name}</strong>.
              </span>
            </div>
          ) : (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-700">
              <HiShoppingBag className="text-xl flex-shrink-0" />
              <span className="text-sm">
                Guest orders are supported! Sign in anytime to track your delivery history.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="john@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <div className="relative">
                  <HiPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="input-field pl-12"
                    placeholder="(555) 000-0000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Delivery Time *
                </label>
                <div className="relative">
                  <HiClock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="time"
                    name="deliveryTime"
                    value={formData.deliveryTime}
                    onChange={handleChange}
                    required
                    className="input-field pl-12"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 p-6 bg-amber-50 rounded-xl">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <HiLocationMarker className="text-amber-600" />
                Delivery Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    name="street"
                    value={formData.deliveryAddress.street}
                    onChange={handleAddressChange}
                    required
                    className="input-field bg-white"
                    placeholder="123 Main Street"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.deliveryAddress.city}
                    onChange={handleAddressChange}
                    required
                    className="input-field bg-white"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.deliveryAddress.state}
                    onChange={handleAddressChange}
                    required
                    className="input-field bg-white"
                    placeholder="State"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ZIP Code *
                  </label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.deliveryAddress.zipCode}
                    onChange={handleAddressChange}
                    required
                    className="input-field bg-white"
                    placeholder="12345"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Order Items *
              </label>
              <textarea
                name="orderItems"
                value={formData.orderItems}
                onChange={handleChange}
                rows="5"
                required
                className="input-field resize-none"
                placeholder="List your custom order items here (e.g., 2x Cappuccino, 1x Club Sandwich)"
              />
            </div>

            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Instructions
              </label>
              <textarea
                name="specialInstructions"
                value={formData.specialInstructions}
                onChange={handleChange}
                rows="3"
                className="input-field resize-none"
                placeholder="Any special requests or dietary requirements?"
              />
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method *
                </label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleChange}
                  required
                  className="input-field"
                >
                  <option value="cash">Cash on Delivery</option>
                  <option value="card">Card (Simulated)</option>
                  <option value="online">Online Payment (Simulated)</option>
                </select>
              </div>

              {formData.paymentMethod !== 'cash' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Simulation Outcome
                  </label>
                  <select
                    name="simScenario"
                    value={formData.simScenario}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="approve">Approve (Simulated Success)</option>
                    <option value="decline">Decline (Simulated Card Failure)</option>
                  </select>
                </div>
              )}
            </div>

            <div className="mt-8">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-amber-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Placing Order...' : 'Place Delivery Order'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  )
}

export default HomeDelivery
