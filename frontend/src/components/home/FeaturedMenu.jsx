import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { HiStar, HiShoppingBag } from 'react-icons/hi'
import SectionTitle from '../common/SectionTitle'
import Button from '../common/Button'
import { useAppContext, getItemId } from '../../context/AppContext'

const FeaturedMenu = () => {
  const { featuredItems, menuItems, isLoading, addToCart } = useAppContext()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 40, opacity: 0, scale: 0.95 },
    visible: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 14,
      },
    },
  }

  const displayItems =
    featuredItems.length > 0
      ? featuredItems
      : menuItems.filter((item) => item.isAvailable !== false).slice(0, 4)

  return (
    <section className="section-padding relative">
      <div className="container-custom">
        <SectionTitle
          title="Our Specialties"
          subtitle="Discover our most loved creations, crafted with passion and the finest ingredients"
        />

        {isLoading && displayItems.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-3xl shadow-lg overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-6 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-8 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : displayItems.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-3xl shadow-md p-8">
            <p className="text-gray-600 mb-4">Fresh specialties are brewing! Browse our full menu to order.</p>
            <Link to="/menu">
              <Button variant="primary" size="md">
                Open Menu
              </Button>
            </Link>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {displayItems.slice(0, 4).map((item) => {
              const itemId = getItemId(item)
              const hasRating = Number(item.numReviews) > 0 && Number(item.rating) > 0
              const effectivePrice = Number(item.discountPrice || item.price || 0)

              return (
                <motion.div
                  key={itemId}
                  variants={itemVariants}
                  className="group relative bg-white rounded-3xl shadow-lg overflow-hidden hover-lift"
                >
                  {/* Image Container */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {item.isVegetarian && (
                      <span className="absolute top-3 left-3 bg-green-500 text-white text-xs px-2.5 py-1 rounded-full font-medium shadow">
                        🌱 Veg
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-lg font-heading font-bold text-gray-800 group-hover:text-amber-600 transition-colors">
                        {item.name}
                      </h3>
                      {hasRating ? (
                        <div className="flex items-center text-amber-500 flex-shrink-0">
                          <HiStar className="text-sm" />
                          <span className="text-sm ml-1 font-medium">
                            {Number(item.rating).toFixed(1)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-medium flex-shrink-0">
                          Specialty
                        </span>
                      )}
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {item.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-heading font-bold text-amber-600">
                        ${effectivePrice.toFixed(2)}
                      </span>

                      <motion.button
                        type="button"
                        aria-label={`Add ${item.name} to cart`}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => addToCart(item)}
                        className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 hover:bg-amber-600 hover:text-white transition-all duration-300"
                      >
                        <HiShoppingBag className="text-lg" />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        )}

        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <Link to="/menu">
            <Button variant="outline" size="lg">
              View Full Menu
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

export default FeaturedMenu
