import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  HiSearch,
  HiShoppingBag,
  HiStar,
  HiPlus,
  HiMinus,
  HiX,
  HiChatAlt2,
  HiTrash,
  HiRefresh,
} from 'react-icons/hi'
import toast from 'react-hot-toast'
import { useAppContext, getItemId } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { menuAPI } from '../utils/api'

const CATEGORY_LABELS = {
  all: 'All Items',
  coffee: 'Coffee',
  tea: 'Tea',
  espresso: 'Espresso',
  pastries: 'Pastries',
  sandwiches: 'Sandwiches',
  desserts: 'Desserts',
  beverages: 'Beverages',
  specials: 'Specials',
}

const Menu = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [quantities, setQuantities] = useState({})

  // Reviews modal state
  const [selectedItem, setSelectedItem] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loadingReviews, setLoadingReviews] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewError, setReviewError] = useState('')

  const {
    menuItems,
    isLoading,
    menuError,
    cartCount,
    cartTotal,
    addToCart,
    setIsCartOpen,
    refreshMenu,
  } = useAppContext()
  const { user, isAuthenticated } = useAuth()

  const categories = useMemo(() => {
    const present = new Set(menuItems.map((item) => item.category).filter(Boolean))
    const base = ['coffee', 'tea', 'pastries', 'sandwiches', 'desserts']
    for (const cat of present) {
      if (!base.includes(cat)) base.push(cat)
    }
    return [
      { id: 'all', label: 'All Items' },
      ...base
        .filter((cat) => present.size === 0 || ['coffee', 'tea', 'pastries', 'sandwiches', 'desserts'].includes(cat) || present.has(cat))
        .map((cat) => ({ id: cat, label: CATEGORY_LABELS[cat] || cat })),
    ]
  }, [menuItems])

  const filteredItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory
      const matchesSearch =
        !term ||
        item.name?.toLowerCase().includes(term) ||
        item.description?.toLowerCase().includes(term) ||
        item.category?.toLowerCase().includes(term)
      return matchesCategory && matchesSearch
    })
  }, [menuItems, activeCategory, searchTerm])

  const getItemQuantity = (itemId) => quantities[itemId] || 1

  const handleQuantityChange = (itemId, change) => {
    setQuantities((prev) => ({
      ...prev,
      [itemId]: Math.max(1, (prev[itemId] || 1) + change),
    }))
  }

  const handleAddToCart = (item) => {
    if (item.isAvailable === false) return
    const itemId = getItemId(item)
    const quantity = getItemQuantity(itemId)
    addToCart(item, quantity)
    setQuantities((prev) => ({ ...prev, [itemId]: 1 }))
  }

  const openReviewsModal = async (item) => {
    setSelectedItem(item)
    setReviews([])
    setReviewError('')
    setReviewForm({ rating: 5, title: '', comment: '' })
    setLoadingReviews(true)
    try {
      const { data } = await menuAPI.getReviews(getItemId(item))
      if (data.success) {
        setReviews(data.data || [])
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Unable to load reviews')
    } finally {
      setLoadingReviews(false)
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!selectedItem) return
    setSubmittingReview(true)
    setReviewError('')

    try {
      const { data } = await menuAPI.addReview(getItemId(selectedItem), reviewForm)
      if (data.success) {
        toast.success('Review submitted!')
        setReviews((prev) => [data.data, ...prev])
        setReviewForm({ rating: 5, title: '', comment: '' })
        await refreshMenu()
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review')
    } finally {
      setSubmittingReview(false)
    }
  }

  const handleDeleteReview = async (reviewId) => {
    try {
      await menuAPI.deleteReview(reviewId)
      toast.success('Review deleted')
      setReviews((prev) => prev.filter((r) => r._id !== reviewId))
      await refreshMenu()
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to delete review')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-20 pb-28"
    >
      {/* Hero Banner */}
      <div className="relative h-64 md:h-80 bg-gradient-to-r from-coffee-900 to-coffee-700 mb-12">
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center px-4">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-center text-white"
          >
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">Our Menu</h1>
            <p className="text-lg text-gray-200">
              Discover our handcrafted beverages and fresh food
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container-custom px-4">
        {/* Search and Filter */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <HiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-300 bg-white focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-center">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all capitalize ${
                    activeCategory === category.id
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg'
                      : 'bg-white text-gray-600 hover:bg-amber-50 shadow-md'
                  }`}
                >
                  {category.label}
                </motion.button>
              ))}
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-amber-600 text-white rounded-full text-sm font-semibold shadow-md hover:bg-amber-700 transition-colors whitespace-nowrap"
                >
                  <HiShoppingBag className="text-base" />
                  <span>Cart ({cartCount}) · ${cartTotal.toFixed(2)}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Error banner */}
        {menuError && (
          <div className="mb-8 p-6 bg-red-50 border border-red-200 rounded-2xl text-center">
            <p className="text-red-700 font-medium mb-3">{menuError}</p>
            <button
              type="button"
              onClick={refreshMenu}
              className="inline-flex items-center gap-2 px-5 py-2 bg-red-600 text-white rounded-full text-sm font-semibold hover:bg-red-700 transition-colors"
            >
              <HiRefresh /> Retry Loading Menu
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && menuItems.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-white rounded-3xl shadow-lg overflow-hidden animate-pulse">
                <div className="h-56 bg-gray-200" />
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-10 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => {
              const itemId = getItemId(item)
              const hasReviews = Number(item.numReviews) > 0
              const effectivePrice = Number(item.discountPrice || item.price || 0)
              const isAvailable = item.isAvailable !== false

              return (
                <motion.div
                  key={itemId}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="group bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 flex flex-col"
                >
                  {/* Image */}
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />

                    {item.isFeatured && (
                      <span className="absolute top-4 right-4 bg-amber-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
                        Popular
                      </span>
                    )}
                    {!isAvailable && (
                      <span className="absolute top-4 left-4 bg-gray-900/85 text-white px-3 py-1 rounded-full text-xs font-semibold">
                        Unavailable
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h2 className="text-xl font-heading font-bold text-gray-800">
                          {item.name}
                        </h2>
                        <button
                          type="button"
                          onClick={() => openReviewsModal(item)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-semibold transition-colors flex-shrink-0"
                          title="View & write reviews"
                        >
                          <HiStar className="text-amber-500 text-sm" />
                          {hasReviews ? (
                            <span>
                              {Number(item.rating).toFixed(1)} ({item.numReviews})
                            </span>
                          ) : (
                            <span>Reviews</span>
                          )}
                        </button>
                      </div>

                      <p className="text-gray-600 text-sm mb-4">{item.description}</p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2">
                      <div>
                        <span className="text-2xl font-heading font-bold gradient-text">
                          ${effectivePrice.toFixed(2)}
                        </span>
                        <p className="text-xs text-gray-500">per item</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center bg-gray-100 rounded-full">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.name}`}
                            onClick={() => handleQuantityChange(itemId, -1)}
                            disabled={!isAvailable}
                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-full transition-colors disabled:opacity-40"
                          >
                            <HiMinus className="text-sm" />
                          </button>
                          <span className="w-7 text-center font-semibold text-gray-800 text-sm">
                            {getItemQuantity(itemId)}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.name}`}
                            onClick={() => handleQuantityChange(itemId, 1)}
                            disabled={!isAvailable}
                            className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-full transition-colors disabled:opacity-40"
                          >
                            <HiPlus className="text-sm" />
                          </button>
                        </div>

                        <motion.button
                          type="button"
                          whileHover={isAvailable ? { scale: 1.05 } : undefined}
                          whileTap={isAvailable ? { scale: 0.95 } : undefined}
                          onClick={() => handleAddToCart(item)}
                          disabled={!isAvailable}
                          className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-full font-semibold text-sm shadow-lg hover:shadow-xl transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <HiShoppingBag className="text-base" />
                          Add
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}

        {!isLoading && !menuError && filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No items found matching your criteria</p>
          </div>
        )}
      </div>

      {/* Centered bottom cart bar removed from card viewport overlap; accessible anytime from sticky Navbar Cart and Menu toolbar */}

      {/* Reviews Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 md:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.name}
                    className="w-16 h-16 rounded-2xl object-cover"
                  />
                  <div>
                    <h2 className="text-2xl font-heading font-bold text-gray-800">
                      {selectedItem.name}
                    </h2>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                      <HiStar className="text-amber-500" />
                      {Number(selectedItem.numReviews) > 0
                        ? `${Number(selectedItem.rating).toFixed(1)} (${selectedItem.numReviews} review${selectedItem.numReviews === 1 ? '' : 's'})`
                        : 'No reviews yet'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close reviews modal"
                  onClick={() => setSelectedItem(null)}
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-600"
                >
                  <HiX className="text-xl" />
                </button>
              </div>

              {reviewError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                  {reviewError}
                </div>
              )}

              {/* Add Review Form */}
              {isAuthenticated ? (
                <form onSubmit={handleSubmitReview} className="mb-6 p-4 bg-amber-50/70 rounded-2xl space-y-3">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                    <HiChatAlt2 className="text-amber-600" /> Write a Review
                  </h3>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        className="p-1"
                        aria-label={`Rate ${star} stars`}
                      >
                        <HiStar
                          className={`text-2xl ${
                            star <= reviewForm.rating ? 'text-amber-500' : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Review title (optional)"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    className="input-field py-2 text-sm bg-white"
                  />
                  <textarea
                    required
                    rows="3"
                    placeholder="Share your thoughts about this item..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="input-field py-2 text-sm bg-white resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2 bg-amber-600 text-white rounded-xl text-sm font-semibold hover:bg-amber-700 disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div className="mb-6 p-4 bg-amber-50 rounded-2xl text-sm text-amber-800">
                  <Link to="/login" className="font-semibold underline">
                    Sign in
                  </Link>{' '}
                  to leave a review for {selectedItem.name}.
                </div>
              )}

              {/* Reviews List */}
              <div className="space-y-3">
                {loadingReviews ? (
                  <p className="text-center text-gray-500 py-6">Loading reviews...</p>
                ) : reviews.length === 0 ? (
                  <p className="text-center text-gray-500 py-6">
                    Be the first to review {selectedItem.name}!
                  </p>
                ) : (
                  reviews.map((rev) => {
                    const canDelete =
                      user && (rev.user?._id === user.id || rev.user?._id === user._id || user.role === 'admin')
                    return (
                      <div key={rev._id} className="p-4 bg-gray-50 rounded-2xl">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-gray-800 text-sm">
                                {rev.user?.name || 'Customer'}
                              </span>
                              <span className="flex items-center text-amber-500 text-xs">
                                <HiStar /> {rev.rating}
                              </span>
                            </div>
                            {rev.title && (
                              <p className="font-medium text-gray-800 text-sm mt-1">{rev.title}</p>
                            )}
                          </div>
                          {canDelete && (
                            <button
                              type="button"
                              aria-label="Delete review"
                              onClick={() => handleDeleteReview(rev._id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <HiTrash />
                            </button>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mt-1">{rev.comment}</p>
                      </div>
                    )
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Menu
