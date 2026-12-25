import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { HiArrowLeft, HiShoppingBag, HiCreditCard, HiCheckCircle, HiShieldCheck } from 'react-icons/hi'
import toast from 'react-hot-toast'
import SectionTitle from '../components/common/SectionTitle'
import { useAppContext, getItemId } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { orderAPI } from '../utils/api'

const detectCardBrand = (digits) => {
  if (digits.startsWith('5')) return 'Mastercard'
  if (digits.startsWith('3')) return 'Amex'
  return 'Visa'
}

const formatCardNumber = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`
  }
  return digits
}

const Checkout = () => {
  const { cart, clearCart } = useAppContext()
  const { user, isAuthenticated } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedOrder, setSubmittedOrder] = useState(null)
  const [orderType, setOrderType] = useState('takeaway')
  const [error, setError] = useState('')
  const [simScenario, setSimScenario] = useState('approve')
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`
  )

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    deliveryAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
    },
    tableNumber: '',
    paymentMethod: 'cash',
    cardNumber: '4242 4242 4242 4242',
    cardExpiry: '12/28',
    cardCVC: '123',
    specialInstructions: '',
  })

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

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const tax = Math.round(cartTotal * 0.08 * 100) / 100
  const deliveryFee = orderType === 'delivery' ? (cartTotal > 30 ? 0 : 5) : 0
  const grandTotal = Math.round((cartTotal + tax + deliveryFee) * 100) / 100

  const getCashLabel = () => {
    if (orderType === 'delivery') return 'Cash on Delivery'
    if (orderType === 'dine-in') return 'Pay at Table (Cash)'
    return 'Pay at Pickup (Cash)'
  }

  const getPaymentLabel = (order) => {
    if (!order) return ''
    if (order.paymentMethod === 'cash') {
      if (order.orderType === 'delivery') return 'Cash on Delivery'
      if (order.orderType === 'dine-in') return 'Pay at Table (Cash)'
      return 'Pay at Pickup (Cash)'
    }
    if (order.paymentMethod === 'online') return 'Online Wallet (Simulated)'
    const brand = order.paymentDetails?.cardBrand || 'Card'
    const last4 = order.paymentDetails?.cardLast4 ? ` •••• ${order.paymentDetails.cardLast4}` : ''
    return `${brand}${last4} (Simulated)`
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setError('')
    if (name === 'cardNumber') {
      setFormData((prev) => ({ ...prev, cardNumber: formatCardNumber(value) }))
      return
    }
    if (name === 'cardExpiry') {
      setFormData((prev) => ({ ...prev, cardExpiry: formatExpiry(value) }))
      return
    }
    if (name === 'cardCVC') {
      setFormData((prev) => ({ ...prev, cardCVC: value.replace(/\D/g, '').slice(0, 4) }))
      return
    }
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddressChange = (e) => {
    const { name, value } = e.target
    setError('')
    setFormData((prev) => ({
      ...prev,
      deliveryAddress: { ...prev.deliveryAddress, [name]: value },
    }))
  }

  const applyCardPreset = (cardNumber, scenario) => {
    setError('')
    setSimScenario(scenario)
    setFormData((prev) => ({
      ...prev,
      paymentMethod: 'card',
      cardNumber,
      cardExpiry: '12/28',
      cardCVC: '123',
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setError('Please complete your contact name, email, and phone number.')
      return
    }

    if (orderType === 'dine-in') {
      const tableNum = Number(formData.tableNumber)
      if (!Number.isInteger(tableNum) || tableNum < 1) {
        setError('Please enter a valid positive table number for dine-in orders.')
        return
      }
    }

    if (formData.paymentMethod === 'card') {
      const digits = formData.cardNumber.replace(/\D/g, '')
      if (digits.length < 12) {
        setError('Please enter a valid simulated card number (at least 12 digits).')
        return
      }
      if (!/^\d{2}\/\d{2}$/.test(formData.cardExpiry)) {
        setError('Please enter card expiry in MM/YY format.')
        return
      }
      if (formData.cardCVC.length < 3) {
        setError('Please enter a 3 or 4 digit CVC.')
        return
      }
    }

    setIsSubmitting(true)

    try {
      const orderData = {
        orderType,
        orderItems: cart.map((item) => ({
          menuItem: getItemId(item),
          quantity: item.quantity,
        })),
        name: formData.name.trim(),
        email: formData.email.trim(),
        contactPhone: formData.phone.trim(),
        paymentMethod: formData.paymentMethod,
        notes: formData.specialInstructions.trim(),
      }

      if (orderType === 'delivery') {
        orderData.deliveryAddress = formData.deliveryAddress
      }
      if (orderType === 'dine-in') {
        orderData.tableNumber = Number(formData.tableNumber)
      }

      if (formData.paymentMethod === 'card') {
        const digits = formData.cardNumber.replace(/\D/g, '')
        orderData.paymentSimulation = {
          cardBrand: detectCardBrand(digits),
          cardLast4: digits.slice(-4),
          scenario: simScenario,
        }
      } else if (formData.paymentMethod === 'online') {
        orderData.paymentSimulation = {
          cardBrand: 'Online Wallet',
          cardLast4: '8888',
          scenario: simScenario,
        }
      }

      const response = await orderAPI.create(orderData, {
        headers: { 'Idempotency-Key': idempotencyKey },
      })

      if (response.data.success) {
        setSubmittedOrder(response.data.data)
        clearCart()
        setIdempotencyKey(
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`
        )
        toast.success(`Order ${response.data.data.orderNumber} placed!`)
      }
    } catch (err) {
      const msg =
        err.code === 'ECONNABORTED' || !err.response
          ? 'Unable to reach the server right now. Your cart has been preserved — please retry.'
          : err.response?.data?.message ||
            'Failed to submit order. Please verify your details and try again.'
      setError(msg)
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (cart.length === 0 && !submittedOrder) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="pt-28 pb-16"
      >
        <div className="container-custom px-4">
          <div className="text-center py-20 bg-white rounded-3xl shadow-lg max-w-2xl mx-auto p-8">
            <HiShoppingBag className="text-8xl text-gray-300 mx-auto mb-6" />
            <h1 className="text-3xl font-heading font-bold text-gray-800 mb-4">
              Your cart is empty
            </h1>
            <p className="text-gray-600 mb-8">Add some delicious items to get started!</p>
            <Link to="/menu">
              <button
                type="button"
                className="px-8 py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-colors"
              >
                Browse Menu
              </button>
            </Link>
          </div>
        </div>
      </motion.div>
    )
  }

  if (submittedOrder) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="pt-28 pb-16"
      >
        <div className="container-custom px-4">
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl shadow-xl p-8 text-center"
            >
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <HiCheckCircle className="text-5xl text-green-600" />
              </div>
              <h1 className="text-4xl font-heading font-bold text-gray-800 mb-3">
                Order Placed Successfully!
              </h1>
              <p className="text-gray-600 text-lg mb-4">
                {submittedOrder.autoApproved || submittedOrder.paymentStatus === 'paid'
                  ? 'Payment received — no admin approval is required. You can get your items right away as ordered while our team is notified.'
                  : 'Thank you for your order. Please complete payment at pickup, table, or delivery.'}
              </p>

              {(submittedOrder.autoApproved || submittedOrder.paymentStatus === 'paid') && (
                <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 border border-emerald-200 px-4 py-1.5 rounded-full text-xs font-semibold mb-6">
                  <HiCheckCircle /> Auto-Approved · No Approval Needed · Admin Announced
                </div>
              )}

              <div className="inline-block bg-amber-50 border border-amber-200 rounded-2xl px-6 py-3 mb-8">
                <span className="text-xs uppercase tracking-wider text-gray-500 block">
                  Order Number
                </span>
                <span className="text-2xl font-mono font-bold text-amber-700">
                  {submittedOrder.orderNumber}
                </span>
              </div>

              {/* Order Details */}
              <div className="bg-gray-50 rounded-2xl p-6 mb-6 text-left">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Order Details</h2>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Type:</span>
                    <span className="font-semibold capitalize">{submittedOrder.orderType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Status:</span>
                    <span className="font-semibold capitalize">{submittedOrder.orderStatus}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Approval Status:</span>
                    <span className="font-semibold text-emerald-700">
                      {submittedOrder.autoApproved || submittedOrder.paymentStatus === 'paid'
                        ? 'Auto-Approved (No Approval Needed)'
                        : 'Pending Cash Payment'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-semibold">{getPaymentLabel(submittedOrder)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Status:</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                        submittedOrder.paymentStatus === 'paid'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {submittedOrder.paymentStatus}
                    </span>
                  </div>
                  {submittedOrder.paymentDetails?.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Simulation Transaction ID:</span>
                      <span className="font-mono text-xs font-semibold text-gray-700">
                        {submittedOrder.paymentDetails.transactionId}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Contact:</span>
                    <span className="font-semibold">{submittedOrder.contactPhone}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3 mt-3 space-y-1">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>${Number(submittedOrder.subtotal).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Tax (8%)</span>
                      <span>${Number(submittedOrder.tax).toFixed(2)}</span>
                    </div>
                    {Number(submittedOrder.deliveryFee) > 0 && (
                      <div className="flex justify-between text-gray-600">
                        <span>Delivery Fee</span>
                        <span>${Number(submittedOrder.deliveryFee).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold pt-2">
                      <span className="text-gray-800">Total:</span>
                      <span className="gradient-text">
                        ${Number(submittedOrder.total).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Items Ordered</h2>
                <div className="space-y-2">
                  {submittedOrder.orderItems?.map((item, idx) => (
                    <div key={item._id || idx} className="flex justify-between items-center text-sm">
                      <span className="text-gray-700">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="font-semibold text-amber-600">
                        ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 justify-center">
                <Link to="/menu">
                  <button
                    type="button"
                    className="px-6 py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-colors"
                  >
                    Order More
                  </button>
                </Link>
                {isAuthenticated && (
                  <Link to="/account">
                    <button
                      type="button"
                      className="px-6 py-3 border border-amber-500 text-amber-700 rounded-xl font-semibold hover:bg-amber-50 transition-colors"
                    >
                      View My Orders
                    </button>
                  </Link>
                )}
                <Link to="/">
                  <button
                    type="button"
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Back to Home
                  </button>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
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
        <Link to="/menu" className="inline-flex items-center text-amber-600 hover:text-amber-700 mb-6">
          <HiArrowLeft className="mr-2" />
          Back to Menu
        </Link>

        <SectionTitle as="h1" title="Checkout" subtitle="Complete your order" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-6 md:p-8">
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* Order Type Selection */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Order Type *
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: 'takeaway', label: 'Take Away', icon: '🥡' },
                    { value: 'delivery', label: 'Delivery', icon: '🚗' },
                    { value: 'dine-in', label: 'Dine In', icon: '🍽️' },
                  ].map((type) => (
                    <motion.button
                      key={type.value}
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setOrderType(type.value)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        orderType === type.value
                          ? 'border-amber-500 bg-amber-50 text-amber-700'
                          : 'border-gray-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">{type.icon}</div>
                      <div className="text-xs font-medium">{type.label}</div>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Customer Information */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Contact Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="input-field"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="input-field"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="input-field"
                      placeholder="Your phone number"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              {orderType === 'delivery' && (
                <div className="mb-8 p-6 bg-amber-50 rounded-xl">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Delivery Address</h2>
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
              )}

              {/* Table Number */}
              {orderType === 'dine-in' && (
                <div className="mb-8 p-6 bg-amber-50 rounded-xl">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Table Information</h2>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Table Number *
                    </label>
                    <input
                      type="number"
                      min="1"
                      name="tableNumber"
                      value={formData.tableNumber}
                      onChange={handleInputChange}
                      required
                      className="input-field bg-white"
                      placeholder="Enter your table number"
                    />
                  </div>
                </div>
              )}

              {/* Payment Method + Simulation */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Payment Method</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { value: 'cash', label: getCashLabel(), icon: '💵' },
                    { value: 'card', label: 'Card (Simulated)', icon: '💳' },
                    { value: 'online', label: 'Online Wallet (Sim)', icon: '📱' },
                  ].map((method) => (
                    <motion.button
                      key={method.value}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setError('')
                        setSimScenario('approve')
                        setFormData((prev) => ({ ...prev, paymentMethod: method.value }))
                      }}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        formData.paymentMethod === method.value
                          ? 'border-amber-500 bg-amber-50 text-amber-700'
                          : 'border-gray-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">{method.icon}</div>
                      <div className="text-sm font-medium">{method.label}</div>
                    </motion.button>
                  ))}
                </div>

                {/* Card Payment Simulation Panel */}
                {formData.paymentMethod === 'card' && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-6 bg-gray-50 border border-amber-200 rounded-2xl"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                        <HiCreditCard className="text-amber-600 text-xl" />
                        Payment Simulation (Test Mode)
                      </h3>
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                        <HiShieldCheck /> No real charge
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 mb-4">
                      Choose a test preset or enter test card details. Raw card numbers and CVC are validated locally and never stored on the server.
                    </p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <button
                        type="button"
                        onClick={() => applyCardPreset('4242 4242 4242 4242', 'approve')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          simScenario === 'approve' && formData.cardNumber.endsWith('4242')
                            ? 'bg-green-600 text-white border-green-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-green-500'
                        }`}
                      >
                        Approve Visa •••• 4242
                      </button>
                      <button
                        type="button"
                        onClick={() => applyCardPreset('5555 5555 5555 5555', 'approve')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          simScenario === 'approve' && formData.cardNumber.endsWith('5555')
                            ? 'bg-green-600 text-white border-green-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-green-500'
                        }`}
                      >
                        Approve Mastercard •••• 5555
                      </button>
                      <button
                        type="button"
                        onClick={() => applyCardPreset('4000 0000 0000 0002', 'decline')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          simScenario === 'decline'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-red-500'
                        }`}
                      >
                        Simulate Decline •••• 0002
                      </button>
                      <button
                        type="button"
                        onClick={() => applyCardPreset('4000 0000 0000 9995', 'insufficient_funds')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          simScenario === 'insufficient_funds'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-red-500'
                        }`}
                      >
                        Insufficient Funds •••• 9995
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Test Card Number
                        </label>
                        <input
                          type="text"
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleInputChange}
                          placeholder="4242 4242 4242 4242"
                          maxLength="19"
                          className="input-field bg-white font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Expiry Date
                          </label>
                          <input
                            type="text"
                            name="cardExpiry"
                            value={formData.cardExpiry}
                            onChange={handleInputChange}
                            placeholder="MM/YY"
                            maxLength="5"
                            className="input-field bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            CVC
                          </label>
                          <input
                            type="text"
                            name="cardCVC"
                            value={formData.cardCVC}
                            onChange={handleInputChange}
                            placeholder="123"
                            maxLength="4"
                            className="input-field bg-white font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Online Wallet Simulation Panel */}
                {formData.paymentMethod === 'online' && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 p-5 bg-gray-50 border border-amber-200 rounded-2xl"
                  >
                    <p className="text-sm font-semibold text-gray-800 mb-2">
                      Online Payment Simulation
                    </p>
                    <p className="text-xs text-gray-600 mb-3">
                      Select how the simulated wallet authorization should respond:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSimScenario('approve')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          simScenario === 'approve'
                            ? 'bg-green-600 text-white border-green-600'
                            : 'bg-white text-gray-700 border-gray-300'
                        }`}
                      >
                        Approve Wallet Payment
                      </button>
                      <button
                        type="button"
                        onClick={() => setSimScenario('decline')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          simScenario === 'decline'
                            ? 'bg-red-600 text-white border-red-600'
                            : 'bg-white text-gray-700 border-gray-300'
                        }`}
                      >
                        Simulate Wallet Decline
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Special Instructions */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Special Instructions
                </label>
                <textarea
                  name="specialInstructions"
                  value={formData.specialInstructions}
                  onChange={handleInputChange}
                  rows="3"
                  className="input-field resize-none"
                  placeholder="Any special requests or dietary requirements..."
                />
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                className="w-full py-4 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Processing Order...' : `Place Order - $${grandTotal.toFixed(2)}`}
              </motion.button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-xl p-6 sticky top-24">
              <h2 className="text-xl font-heading font-bold text-gray-800 mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                {cart.map((item) => {
                  const itemId = getItemId(item)
                  return (
                    <div key={itemId} className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-800 text-sm truncate">{item.name}</h3>
                        <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                      </div>
                      <span className="font-semibold text-amber-600">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  )
                })}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (8%)</span>
                  <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-medium">${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                  <span className="text-gray-800">Total</span>
                  <span className="gradient-text">${grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default Checkout
