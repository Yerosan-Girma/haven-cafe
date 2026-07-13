import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { HiShoppingBag, HiClock, HiPhone, HiCheckCircle } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'
import { orderAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'

const TakeAway = () => {
  const { user, isAuthenticated } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    pickupTime: '',
    orderItems: '',
    specialInstructions: '',
    paymentMethod: 'cash'
  })

  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [orderNumber, setOrderNumber] = useState('')

  // Auto-fill form with logged in user's data
  React.useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      }))
    }
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    // Validate form data
    if (!formData.name || !formData.email || !formData.phone || !formData.pickupTime || !formData.orderItems) {
      setError('Please fill in all required fields')
      setIsSubmitting(false)
      return
    }

    try {
      const orderData = {
        orderType: 'takeaway',
        contactPhone: formData.phone,
        orderItems: formData.orderItems,
        specialInstructions: formData.specialInstructions,
        paymentMethod: formData.paymentMethod,
        estimatedTime: 30 // default 30 minutes
      }

      const response = await orderAPI.create(orderData)
      if (response.data.success) {
        setOrderNumber(response.data.data.orderNumber)
        setIsSubmitted(true)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="pt-24 pb-16 min-h-screen flex items-center justify-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="text-center bg-white rounded-3xl p-12 shadow-2xl max-w-md mx-4"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1 }}
            className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <HiCheckCircle className="text-5xl text-green-500" />
          </motion.div>
          <h2 className="text-2xl font-heading font-bold text-gray-800 mb-4">
            Order Placed!
          </h2>
          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-gray-600 mb-2">Order Number:</p>
            <p className="text-xl font-bold text-amber-600">{orderNumber}</p>
          </div>
          <p className="text-gray-600 mb-6">
            Your take-away order has been placed. We'll have it ready for pickup at your selected time.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsSubmitted(false)}
            className="px-8 py-3 bg-amber-600 text-white rounded-full font-semibold hover:shadow-lg transition-all"
          >
            Place Another Order
          </motion.button>
        </motion.div>
      </motion.div>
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
          title="Take Away Order"
          subtitle="Order online and pick up at your convenience"
        />

        <div className="max-w-4xl mx-auto">
          {/* Auth status banner */}
          {isAuthenticated ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-700"
            >
              <HiCheckCircle className="text-xl flex-shrink-0" />
              <span className="text-sm">
                You're signed in as <strong>{user?.name}</strong>.
              </span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-700"
            >
              <HiShoppingBag className="text-xl flex-shrink-0" />
              <span className="text-sm">
                Sign in to track your orders and save your information.
              </span>
            </motion.div>
          )}

          <motion.form
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl shadow-2xl p-8 md:p-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Name */}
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

              {/* Email */}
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

              {/* Phone */}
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

              {/* Pickup Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pickup Time *
                </label>
                <div className="relative">
                  <HiClock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="time"
                    name="pickupTime"
                    value={formData.pickupTime}
                    onChange={handleChange}
                    required
                    className="input-field pl-12"
                  />
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Order Items *
              </label>
              <textarea
                name="orderItems"
                value={formData.orderItems}
                onChange={handleChange}
                rows="6"
                required
                className="input-field resize-none"
                placeholder="List your order items here (e.g., 2x Burger, 1x Fries, 1x Coke)"
              />
            </div>

            {/* Special Instructions */}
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

            {/* Payment Method */}
            <div className="mt-8">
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
                <option value="cash">Cash on Pickup</option>
                <option value="card">Card on Pickup</option>
                <option value="online">Online Payment</option>
              </select>
            </div>

            {/* Submit */}
            <motion.div className="mt-8">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
                  {error}
                </div>
              )}
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={isSubmitting}
                className="w-full py-4 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-amber-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Placing Order...' : 'Place Take Away Order'}
              </motion.button>
            </motion.div>
          </motion.form>
        </div>
      </div>
    </motion.div>
  )
}

export default TakeAway
