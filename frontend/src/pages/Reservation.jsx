 import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiCalendar, HiClock, HiUserGroup, HiCheckCircle, HiInformationCircle } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'
import { reservationAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'

const Reservation = () => {
  const { user, isAuthenticated } = useAuth()
  const [formData, setFormData] = useState({
    serviceType: 'dine-in',
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    guests: 2,
    occasion: 'none',
    specialRequests: '',
    tablePreference: 'no-preference',
    // Event fields
    eventDetails: {
      eventType: '',
      setupRequirements: '',
      decoration: ''
    }
  })

  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmationNumber, setConfirmationNumber] = useState('')

  // Auto-fill form with logged in user's data
  useEffect(() => {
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
    if (!formData.name || !formData.email || !formData.phone || !formData.date || !formData.time || !formData.guests) {
      setError('Please fill in all required fields')
      setIsSubmitting(false)
      return
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address')
      setIsSubmitting(false)
      return
    }

    // Validate phone number (basic format)
    const phoneRegex = /^[\d\-\+\(\)\s]+$/
    if (!phoneRegex.test(formData.phone) || formData.phone.length < 10) {
      setError('Please enter a valid phone number')
      setIsSubmitting(false)
      return
    }

    // Validate date is not in the past
    const selectedDate = new Date(formData.date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    selectedDate.setHours(0, 0, 0, 0)
    
    if (selectedDate < today) {
      setError('Reservation date cannot be in the past')
      setIsSubmitting(false)
      return
    }

    try {
      const response = await reservationAPI.create(formData)
      if (response.data.success) {
        setConfirmationNumber(response.data.data.confirmationNumber)
        setIsSubmitted(true)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit reservation. Please try again.')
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
            Reservation Confirmed!
          </h2>
          <p className="text-gray-600 mb-6">
            Thank you for your reservation. We've sent a confirmation to your email.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsSubmitted(false)}
            className="px-8 py-3 bg-amber-600 text-white rounded-full font-semibold hover:shadow-lg transition-all"
          >
            Make Another Reservation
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
          title="Make a Reservation"
          subtitle="Book a table for dine-in or reserve for your private event"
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
                You're signed in as <strong>{user?.name}</strong>. Your reservation will be saved to your account.
              </span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-700"
            >
              <HiInformationCircle className="text-xl flex-shrink-0" />
              <span className="text-sm">
                <Link to="/login" className="font-semibold underline hover:text-amber-900">Sign in</Link> or{' '}
                <Link to="/register" className="font-semibold underline hover:text-amber-900">create an account</Link> to save your reservation history.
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
            {/* Service Type Selection */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Select Service Type *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { value: 'dine-in', label: 'Dine In', icon: '🍽️', description: 'Reserve a table at our restaurant' },
                  { value: 'private-events', label: 'Private Events', icon: '🎉', description: 'Book for weddings, corporate events, parties' }
                ].map((service) => (
                  <motion.button
                    key={service.value}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setFormData({ ...formData, serviceType: service.value })}
                    className={`p-6 rounded-xl border-2 transition-all text-left ${
                      formData.serviceType === service.value
                        ? 'border-amber-500 bg-amber-50 text-amber-700'
                        : 'border-gray-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="text-3xl">{service.icon}</div>
                      <div className="text-lg font-semibold">{service.label}</div>
                    </div>
                    <div className="text-sm text-gray-600">{service.description}</div>
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Name *
                </label>
                <div className="relative">
                  <HiUserGroup className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="input-field pl-12"
                    placeholder="John Doe"
                  />
                </div>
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
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="(555) 000-0000"
                />
              </div>

              {/* Guests */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Guests *
                </label>
                <select
                  name="guests"
                  value={formData.guests}
                  onChange={handleChange}
                  required
                  className="input-field"
                >
                  {[...Array(20)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} {i + 1 === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <div className="relative">
                  <HiCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="input-field pl-12"
                  />
                </div>
              </div>

              {/* Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time *
                </label>
                <div className="relative">
                  <HiClock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <select
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                    className="input-field pl-12"
                  >
                    <option value="">Select time</option>
                    <option value="07:00">7:00 AM</option>
                    <option value="08:00">8:00 AM</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="13:00">1:00 PM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="18:00">6:00 PM</option>
                    <option value="19:00">7:00 PM</option>
                    <option value="20:00">8:00 PM</option>
                  </select>
                </div>
              </div>

              {/* Occasion */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Occasion
                </label>
                <select
                  name="occasion"
                  value={formData.occasion}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="none">No Special Occasion</option>
                  <option value="birthday">Birthday</option>
                  <option value="anniversary">Anniversary</option>
                  <option value="business">Business Meeting</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Table Preference - Only for dine-in */}
              {formData.serviceType === 'dine-in' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Table Preference
                  </label>
                  <select
                    name="tablePreference"
                    value={formData.tablePreference}
                    onChange={handleChange}
                    className="input-field"
                  >
                    <option value="no-preference">No Preference</option>
                    <option value="indoor">Indoor</option>
                    <option value="outdoor">Outdoor</option>
                    <option value="window">By the Window</option>
                  </select>
                </div>
              )}
            </div>

            {/* Event Details - Only for private events */}
            {formData.serviceType === 'private-events' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-8 p-6 bg-amber-50 rounded-xl"
              >
                <h4 className="font-semibold text-gray-800 mb-4">Event Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Event Type *</label>
                    <input
                      type="text"
                      name="eventDetails.eventType"
                      value={formData.eventDetails.eventType}
                      onChange={(e) => setFormData({
                        ...formData,
                        eventDetails: { ...formData.eventDetails, eventType: e.target.value }
                      })}
                      className="input-field"
                      placeholder="Wedding, Corporate Event, Birthday Party, etc."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Setup Requirements</label>
                    <textarea
                      name="eventDetails.setupRequirements"
                      value={formData.eventDetails.setupRequirements}
                      onChange={(e) => setFormData({
                        ...formData,
                        eventDetails: { ...formData.eventDetails, setupRequirements: e.target.value }
                      })}
                      rows="3"
                      className="input-field resize-none"
                      placeholder="Audio/visual equipment, seating arrangements, etc."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Decoration Preferences</label>
                    <textarea
                      name="eventDetails.decoration"
                      value={formData.eventDetails.decoration}
                      onChange={(e) => setFormData({
                        ...formData,
                        eventDetails: { ...formData.eventDetails, decoration: e.target.value }
                      })}
                      rows="3"
                      className="input-field resize-none"
                      placeholder="Floral arrangements, color scheme, theme, etc."
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Special Requests */}
            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Requests
              </label>
              <textarea
                name="specialRequests"
                value={formData.specialRequests}
                onChange={handleChange}
                rows="4"
                className="input-field resize-none"
                placeholder="Any special requests or dietary requirements?"
              />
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
                {isSubmitting ? 'Submitting...' : 'Reserve Table'}
              </motion.button>
            </motion.div>
          </motion.form>
        </div>
      </div>
    </motion.div>
  )
}

export default Reservation