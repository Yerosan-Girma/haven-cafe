import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { HiArrowLeft, HiShoppingBag, HiCreditCard, HiCheckCircle } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'
import { useAppContext } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { orderAPI } from '../utils/api'

const Checkout = () => {
  const navigate = useNavigate()
  const { cart, removeFromCart, updateQuantity } = useAppContext()
  const { user, isAuthenticated } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [orderType, setOrderType] = useState('takeaway')

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    // For delivery
    deliveryAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    // For dine-in
    tableNumber: '',
    // Payment
    paymentMethod: 'cash',
    cardNumber: '',
    cardExpiry: '',
    cardCVC: '',
    specialInstructions: ''
  })

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  const tax = cartTotal * 0.08
  const deliveryFee = orderType === 'delivery' ? (cartTotal > 30 ? 0 : 5) : 0
  const grandTotal = cartTotal + tax + deliveryFee

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleAddressChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      deliveryAddress: { ...formData.deliveryAddress, [name]: value }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const orderData = {
        orderType,
        orderItems: cart.map(item => ({
          menuItem: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        contactPhone: formData.phone,
        paymentMethod: formData.paymentMethod,
        notes: formData.specialInstructions,
        subtotal: cartTotal,
        tax,
        deliveryFee,
        total: grandTotal
      }

      // Add service-specific data
      if (orderType === 'delivery') {
        orderData.deliveryAddress = formData.deliveryAddress
      }
      if (orderType === 'dine-in') {
        orderData.tableNumber = formData.tableNumber
      }

      // Add user info if authenticated
      if (isAuthenticated) {
        orderData.name = formData.name
        orderData.email = formData.email
      }

      const response = await orderAPI.create(orderData)
      
      if (response.data.success) {
        setIsSubmitted(true)
        // Clear cart
        cart.forEach(item => removeFromCart(item.id))
      }
    } catch (error) {
      console.error('Order submission failed:', error)
      alert('Failed to submit order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (cart.length === 0 && !isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="pt-24 pb-16"
      >
        <div className="container-custom">
          <div className="text-center py-20">
            <HiShoppingBag className="text-8xl text-gray-300 mx-auto mb-6" />
            <h2 className="text-3xl font-heading font-bold text-gray-800 mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">Add some delicious items to get started!</p>
            <Link to="/menu">
              <button className="px-8 py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-colors">
                Browse Menu
              </button>
            </Link>
          </div>
        </div>
      </motion.div>
    )
  }

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="pt-24 pb-16"
      >
        <div className="container-custom">
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl shadow-xl p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
                className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <HiCheckCircle className="text-5xl text-green-600" />
              </motion.div>
              <h2 className="text-4xl font-heading font-bold text-gray-800 mb-4">Order Placed Successfully!</h2>
              <p className="text-gray-600 text-lg mb-8">Thank you for your order. We'll prepare it right away!</p>

              {/* Order Details */}
              <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Type:</span>
                    <span className="font-semibold capitalize">{orderType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-semibold capitalize">{formData.paymentMethod === 'cash' ? 'Cash on Delivery' : 'Card Payment'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Contact:</span>
                    <span className="font-semibold">{formData.phone}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3 mt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span className="text-gray-800">Total Paid:</span>
                      <span className="gradient-text">${grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-left">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Items Ordered</h3>
                <div className="space-y-2">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between items-center">
                      <span className="text-gray-700">{item.name} x{item.quantity}</span>
                      <span className="font-semibold text-amber-600">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Link to="/menu">
                  <button className="px-6 py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition-colors">
                    Order More
                  </button>
                </Link>
                <Link to="/">
                  <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors">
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
      className="pt-24 pb-16"
    >
      <div className="container-custom">
        <Link to="/menu" className="inline-flex items-center text-amber-600 hover:text-amber-700 mb-6">
          <HiArrowLeft className="mr-2" />
          Back to Menu
        </Link>

        <SectionTitle
          title="Checkout"
          subtitle="Complete your order"
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-8">
              {/* Order Type Selection */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Order Type *
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: 'takeaway', label: 'Take Away', icon: '🥡' },
                    { value: 'delivery', label: 'Delivery', icon: '🚗' },
                    { value: 'dine-in', label: 'Dine In', icon: '🍽️' }
                  ].map((type) => (
                    <motion.button
                      key={type.value}
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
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
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Contact Information</h3>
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

              {/* Delivery Address (only for delivery) */}
              {orderType === 'delivery' && (
                <div className="mb-8 p-6 bg-amber-50 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Delivery Address</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Street Address *</label>
                      <input
                        type="text"
                        name="street"
                        value={formData.deliveryAddress.street}
                        onChange={handleAddressChange}
                        required
                        className="input-field"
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
                        className="input-field"
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">ZIP Code *</label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.deliveryAddress.zipCode}
                        onChange={handleAddressChange}
                        required
                        className="input-field"
                        placeholder="12345"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Table Number (only for dine-in) */}
              {orderType === 'dine-in' && (
                <div className="mb-8 p-6 bg-amber-50 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Table Information</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Table Number *</label>
                    <input
                      type="text"
                      name="tableNumber"
                      value={formData.tableNumber}
                      onChange={handleInputChange}
                      required
                      className="input-field"
                      placeholder="Enter your table number"
                    />
                  </div>
                </div>
              )}

              {/* Payment Method */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Method</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { value: 'cash', label: 'Cash on Delivery', icon: '💵' },
                    { value: 'card', label: 'Credit/Debit Card', icon: '💳' }
                  ].map((method) => (
                    <motion.button
                      key={method.value}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setFormData({ ...formData, paymentMethod: method.value })}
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

                {/* Card Payment Form */}
                {formData.paymentMethod === 'card' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-6 p-6 bg-gray-50 rounded-xl"
                  >
                    <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <HiCreditCard />
                      Card Details
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                        <input
                          type="text"
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleInputChange}
                          placeholder="1234 5678 9012 3456"
                          maxLength="19"
                          className="input-field"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                          <input
                            type="text"
                            name="cardExpiry"
                            value={formData.cardExpiry}
                            onChange={handleInputChange}
                            placeholder="MM/YY"
                            maxLength="5"
                            className="input-field"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">CVC</label>
                          <input
                            type="text"
                            name="cardCVC"
                            value={formData.cardCVC}
                            onChange={handleInputChange}
                            placeholder="123"
                            maxLength="3"
                            className="input-field"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Special Instructions */}
              <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-2">Special Instructions</label>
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
                {isSubmitting ? 'Processing...' : `Place Order - $${grandTotal.toFixed(2)}`}
              </motion.button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-xl p-6 sticky top-24">
              <h3 className="text-xl font-heading font-bold text-gray-800 mb-6">Order Summary</h3>
              
              <div className="space-y-4 mb-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-800 text-sm">{item.name}</h4>
                      <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-amber-600">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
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
