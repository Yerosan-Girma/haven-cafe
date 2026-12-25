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
    eventDetails: {
      eventType: '',
      setupRequirements: '',
      decoration: '',
    },
  })

  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmationNumber, setConfirmationNumber] = useState('')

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
      !formData.date ||
      !formData.time ||
      !formData.guests
    ) {
      setError('Please fill in all required fields')
      setIsSubmitting(false)
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email.trim())) {
      setError('Please enter a valid email address')
      setIsSubmitting(false)
      return
    }

    const phoneDigits = formData.phone.replace(/\D/g, '')
    if (phoneDigits.length < 7) {
      setError('Please enter a valid phone number')
      setIsSubmitting(false)
      return
    }

    if (formData.serviceType === 'private-events' && !formData.eventDetails.eventType.trim()) {
      setError('Please enter the event type for private events')
      setIsSubmitting(false)
      return
    }

    const todayIso = new Date().toISOString().slice(0, 10)
    if (formData.date < todayIso) {
      setError('Reservation date cannot be in the past')
      setIsSubmitting(false)
      return
    }

    try {
      const payload = {
        ...formData,
        guests: Number(formData.guests),
      }
      if (formData.serviceType !== 'private-events') {
        delete payload.eventDetails
      }
      const response = await reservationAPI.create(payload)
      if (response.data.success) {
        setConfirmationNumber(response.data.data.confirmationNumber)
        setIsSubmitted(true)
      }
    } catch (err) {
      const msg = err.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to submit reservation. Please try again.')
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

  const maxGuests = formData.serviceType === 'private-events' ? 100 : 20

  if (isSubmitted) {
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
            Reservation Confirmed!
          </h1>
          {confirmationNumber && (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 mb-5">
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">
                Confirmation Number
              </p>
              <p className="text-xl font-mono font-bold text-amber-600">
                {confirmationNumber}
              </p>
            </div>
          )}
          <p className="text-gray-600 mb-6">
            Thank you for your reservation on <strong>{formData.date}</strong> at{' '}
            <strong>{formData.time}</strong>.
          </p>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setIsSubmitted(false)}
              className="px-8 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700 transition-all"
            >
              Make Another Reservation
            </button>
            {isAuthenticated && (
              <Link
                to="/account"
                className="px-8 py-3 border border-amber-500 text-amber-700 rounded-full font-semibold hover:bg-amber-50 transition-all"
              >
                View My Reservations
              </Link>
            )}
          </div>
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
          title="Make a Reservation"
          subtitle="Book a table for dine-in or reserve for your private event"
        />

        <div className="max-w-4xl mx-auto">
          {isAuthenticated ? (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-700">
              <HiCheckCircle className="text-xl flex-shrink-0" />
              <span className="text-sm">
                You&apos;re signed in as <strong>{user?.name}</strong>. Your reservation will be saved to your account.
              </span>
            </div>
          ) : (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-700">
              <HiInformationCircle className="text-xl flex-shrink-0" />
              <span className="text-sm">
                <Link to="/login" className="font-semibold underline hover:text-amber-900">
                  Sign in
                </Link>{' '}
                or{' '}
                <Link to="/register" className="font-semibold underline hover:text-amber-900">
                  create an account
                </Link>{' '}
                to save your reservation history.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
            {/* Service Type Selection */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Select Service Type *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    value: 'dine-in',
                    label: 'Dine In',
                    icon: '🍽️',
                    description: 'Reserve a table at our café',
                  },
                  {
                    value: 'private-events',
                    label: 'Private Events',
                    icon: '🎉',
                    description: 'Book for birthdays, corporate events, or parties',
                  },
                ].map((service) => (
                  <button
                    key={service.value}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        serviceType: service.value,
                        guests: service.value === 'dine-in' ? Math.min(Number(prev.guests) || 2, 20) : prev.guests,
                      }))
                    }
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
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Guests *
                </label>
                {formData.serviceType === 'dine-in' ? (
                  <select
                    name="guests"
                    value={formData.guests}
                    onChange={handleChange}
                    required
                    className="input-field"
                  >
                    {[...Array(maxGuests)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1} {i + 1 === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    name="guests"
                    min="1"
                    max={maxGuests}
                    value={formData.guests}
                    onChange={handleChange}
                    required
                    className="input-field"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <div className="relative">
                  <HiCalendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="date"
                    name="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={formData.date}
                    onChange={handleChange}
                    required
                    className="input-field pl-12"
                  />
                </div>
              </div>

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

            {formData.serviceType === 'private-events' && (
              <div className="mt-8 p-6 bg-amber-50 rounded-xl">
                <h2 className="font-semibold text-gray-800 mb-4">Event Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Event Type *
                    </label>
                    <input
                      type="text"
                      value={formData.eventDetails.eventType}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          eventDetails: { ...prev.eventDetails, eventType: e.target.value },
                        }))
                      }
                      required
                      className="input-field bg-white"
                      placeholder="Wedding, Corporate Event, Birthday Party, etc."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Setup Requirements
                    </label>
                    <textarea
                      value={formData.eventDetails.setupRequirements}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          eventDetails: { ...prev.eventDetails, setupRequirements: e.target.value },
                        }))
                      }
                      rows="3"
                      className="input-field bg-white resize-none"
                      placeholder="Audio/visual equipment, seating arrangements, etc."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Decoration Preferences
                    </label>
                    <textarea
                      value={formData.eventDetails.decoration}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          eventDetails: { ...prev.eventDetails, decoration: e.target.value },
                        }))
                      }
                      rows="3"
                      className="input-field bg-white resize-none"
                      placeholder="Floral arrangements, color scheme, theme, etc."
                    />
                  </div>
                </div>
              </div>
            )}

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
                {isSubmitting ? 'Submitting...' : 'Reserve Table'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  )
}

export default Reservation
