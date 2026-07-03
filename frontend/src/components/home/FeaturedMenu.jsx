import React from 'react'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { Link } from 'react-router-dom'
import { HiStar, HiShoppingBag } from 'react-icons/hi'
import SectionTitle from '../common/SectionTitle'
import Button from '../common/Button'
import { useAppContext } from '../../context/AppContext'

const FeaturedMenu = () => {
  const { featuredItems, addToCart } = useAppContext()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      }
    }
  }

  const itemVariants = {
    hidden: { y: 50, opacity: 0, scale: 0.9 },
    visible: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12,
      }
    }
  }

  // Sample data if no featured items yet
  const sampleItems = [
    {
      _id: 1,
      name: "Signature Latte",
      description: "Our famous latte with house-made vanilla syrup",
      price: 4.50,
      image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=500",
      rating: 4.8,
      isVegetarian: true,
    },
    {
      _id: 2,
      name: "Avocado Toast",
      description: "Sourdough with fresh avocado and microgreens",
      price: 12.00,
      image: "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=500",
      rating: 4.6,
      isVegetarian: true,
    },
    {
      _id: 3,
      name: "Blueberry Muffin",
      description: "Freshly baked with wild blueberries",
      price: 4.00,
      image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500",
      rating: 4.9,
      isVegetarian: true,
    },
    {
      _id: 4,
      name: "Cold Brew",
      description: "12-hour steeped smooth cold brew coffee",
      price: 3.50,
      image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500",
      rating: 4.7,
      isVegetarian: true,
    },
  ]

  const displayItems = featuredItems.length > 0 ? featuredItems : sampleItems

  return (
    <section className="section-padding relative">
      <div className="container-custom">
        <SectionTitle
          title="Our Specialties"
          subtitle="Discover our most loved creations, crafted with passion and the finest ingredients"
        />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {displayItems.slice(0, 4).map((item) => (
            <motion.div
              key={item._id}
              variants={itemVariants}
              className="group relative bg-white rounded-3xl shadow-lg overflow-hidden hover-lift"
            >
              {/* Image Container */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Badge */}
                {item.isVegetarian && (
                  <motion.span
                    className="absolute top-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    🌱 Veg
                  </motion.span>
                )}
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-heading font-bold text-gray-800 group-hover:text-amber-600 transition-colors">
                    {item.name}
                  </h3>
                  <div className="flex items-center text-amber-500">
                    <HiStar className="text-sm" />
                    <span className="text-sm ml-1">{item.rating}</span>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {item.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-heading font-bold text-amber-600">
                    ${item.price}
                  </span>
                  
                  <motion.button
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
          ))}
        </motion.div>

        <motion.div
          className="text-center mt-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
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