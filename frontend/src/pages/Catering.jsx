import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { HiShoppingBag, HiCalendar, HiClock, HiUserGroup, HiCheckCircle } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'
import { reservationAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'

const Catering = () => {
  const { user, isAuthenticated } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    guests: 10,
    menuType: '',
    budget: '',
    dietaryRestrictions: '',
    specialRequests: '',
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
      !formData.guests ||
      !formData.menuType
    ) {
      setError('Please fill in all required fields')
      setIsSubmitting(false)
      return
    }

    const todayIso = new Date().toISOString().slice(0, 10)
    if (formData.date < todayIso) {
      setError('Event date cannot be in the past')
      setIsSubmitting(false)
      return
    }

    try {
      const cateringDetails = {
        menuType: formData.menuType,
        dietaryRestrictions: formData.dietaryRestrictions,
      }
      if (formData.budget !== '') {
        cateringDetails.budget = Number(formData.budget)
      }

      const reservationData = {
        serviceType: 'catering',
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        date: formData.date,
        time: formData.time,
        guests: Number(formData.guests),
        cateringDetails,
        specialRequests: formData.specialRequests,
      }

      const response = await reservationAPI.create(reservationData)
      if (response.data.success) {
        setConfirmationNumber(response.data.data.confirmationNumber)
        setIsSubmitted(true)
      }
    } catch (err) {
      const msg = err.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Failed to submit catering request. Please try again.')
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
            Catering Request Submitted!
          </h1>
          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-gray-600 mb-1">Confirmation Number:</p>
            <p className="text-xl font-mono font-bold text-amber-600">{confirmationNumber}</p>
          </div>
          <p className="text-gray-600 mb-6">
            Your catering request has been submitted. We&apos;ll contact you shortly to discuss details and finalize your order.
          </p>
          <button
            type="button"
            onClick={() => setIsSubmitted(false)}
            className="px-8 py-3 bg-amber-600 text-white rounded-full font-semibold hover:bg-amber-700 transition-all"
          >
            Submit Another Request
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
          title="Catering Services"
          subtitle="Let us bring our delicious food to your special event"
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
                Sign in to track your catering requests and save your information.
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
                <div className="relative">
                  <HiUserGroup className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    name="guests"
                    value={formData.guests}
                    onChange={handleChange}
                    required
                    min="10"
                    max="500"
                    className="input-field pl-12"
                    placeholder="50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Date *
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
                  Event Time *
                </label>
                <div className="relative">
                  <HiClock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                    className="input-field pl-12"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Menu Type *
              </label>
              <select
                name="menuType"
                value={formData.menuType}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="">Select menu type</option>
                <option value="buffet">Buffet Style</option>
                <option value="plated">Plated Service</option>
                <option value="family-style">Family Style</option>
                <option value="cocktail">Cocktail Reception</option>
                <option value="custom">Custom Menu</option>
              </select>
            </div>

            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Budget Range (Optional)
              </label>
              <input
                type="number"
                name="budget"
                min="0"
                value={formData.budget}
                onChange={handleChange}
                className="input-field"
                placeholder="5000"
              />
            </div>

            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dietary Restrictions
              </label>
              <textarea
                name="dietaryRestrictions"
                value={formData.dietaryRestrictions}
                onChange={handleChange}
                rows="3"
                className="input-field resize-none"
                placeholder="Vegetarian, gluten-free, allergies, etc."
              />
            </div>

            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Requests
              </label>
              <textarea
                name="specialRequests"
                value={formData.specialRequests}
                onChange={handleChange}
                rows="3"
                className="input-field resize-none"
                placeholder="Any additional requirements or preferences?"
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
                {isSubmitting ? 'Submitting...' : 'Submit Catering Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  )
}

export default Catering
