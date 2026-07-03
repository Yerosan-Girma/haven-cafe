import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { HiSearch, HiFilter, HiShoppingBag, HiStar } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'

const Menu = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const categories = [
    { id: 'all', label: 'All Items' },
    { id: 'coffee', label: 'Coffee' },
    { id: 'tea', label: 'Tea' },
    { id: 'pastries', label: 'Pastries' },
    { id: 'sandwiches', label: 'Sandwiches' },
    { id: 'desserts', label: 'Desserts' },
  ]

  const menuItems = [
    {
      id: 1,
      name: "Classic Espresso",
      description: "Rich and bold single-origin espresso shot",
      price: 3.50,
      category: "coffee",
      image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=500",
      rating: 4.8,
      isPopular: true,
    },
    {
      id: 2,
      name: "Matcha Latte",
      description: "Premium Japanese matcha with steamed milk",
      price: 5.50,
      category: "tea",
      image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=500",
      rating: 4.6,
      isPopular: false,
    },
    {
      id: 3,
      name: "Croissant",
      description: "Buttery, flaky French croissant",
      price: 3.00,
      category: "pastries",
      image: "https://images.unsplash.com/photo-1555507036-ab1f4038024a?w=500",
      rating: 4.9,
      isPopular: true,
    },
    {
      id: 4,
      name: "Club Sandwich",
      description: "Triple-decker with turkey, bacon & veggies",
      price: 12.00,
      category: "sandwiches",
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500",
      rating: 4.7,
      isPopular: false,
    },
    {
      id: 5,
      name: "Tiramisu",
      description: "Classic Italian coffee-flavored dessert",
      price: 8.00,
      category: "desserts",
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500",
      rating: 4.9,
      isPopular: true,
    },
    {
      id: 6,
      name: "Cappuccino",
      description: "Espresso with steamed milk foam",
      price: 4.50,
      category: "coffee",
      image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=500",
      rating: 4.7,
      isPopular: false,
    },
  ]

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-24 pb-16"
    >
      {/* Hero Banner */}
      <div className="relative h-64 md:h-80 bg-gradient-to-r from-coffee-900 to-coffee-700 mb-12">
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center text-white"
          >
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">Our Menu</h1>
            <p className="text-lg text-gray-200">Discover our handcrafted beverages and fresh food</p>
          </motion.div>
        </div>
      </div>

      <div className="container-custom">
        {/* Search and Filter */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:w-96">
              <HiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
              />
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === category.id
                      ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg'
                      : 'bg-white text-gray-600 hover:bg-amber-50 shadow-md'
                  }`}
                >
                  {category.label}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Menu Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="group bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500"
            >
              {/* Image */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                
                {item.isPopular && (
                  <motion.span
                    initial={{ x: 100 }}
                    animate={{ x: 0 }}
                    className="absolute top-4 right-4 bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg"
                  >
                    Popular
                  </motion.span>
                )}
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-heading font-bold text-gray-800">
                    {item.name}
                  </h3>
                  <div className="flex items-center text-amber-500">
                    <HiStar />
                    <span className="ml-1 text-sm">{item.rating}</span>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4">{item.description}</p>

                <div className="flex items-center justify-between">
                  <span className="text-2xl font-heading font-bold gradient-text">
                    ${item.price}
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 hover:bg-amber-600 hover:text-white transition-all"
                  >
                    <HiShoppingBag className="text-xl" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {filteredItems.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-gray-500 text-lg">No items found matching your criteria</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

export default Menu