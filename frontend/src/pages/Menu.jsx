import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { Link } from 'react-router-dom'
import { HiSearch, HiFilter, HiShoppingBag, HiStar, HiPlus, HiMinus, HiTrash, HiX } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'
import { useAppContext } from '../context/AppContext'

const Menu = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showCart, setShowCart] = useState(false)
  const [quantities, setQuantities] = useState({})
  const { cart, addToCart, removeFromCart, updateQuantity } = useAppContext()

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
      image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500",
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
    {
      id: 7,
      name: "Green Tea",
      description: "Premium loose-leaf green tea",
      price: 3.50,
      category: "tea",
      image: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=500",
      rating: 4.5,
      isPopular: false,
    },
    {
      id: 8,
      name: "Blueberry Scone",
      description: "Fresh-baked scone with real blueberries",
      price: 3.50,
      category: "pastries",
      image: "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?w=500",
      rating: 4.6,
      isPopular: false,
    },
    {
      id: 9,
      name: "Grilled Cheese",
      description: "Melted cheddar on sourdough bread",
      price: 8.50,
      category: "sandwiches",
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500",
      rating: 4.5,
      isPopular: false,
    },
    {
      id: 10,
      name: "Chocolate Cake",
      description: "Rich chocolate layer cake",
      price: 7.00,
      category: "desserts",
      image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500",
      rating: 4.8,
      isPopular: true,
    },
    {
      id: 11,
      name: "Americano",
      description: "Espresso with hot water",
      price: 3.00,
      category: "coffee",
      image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500",
      rating: 4.5,
      isPopular: false,
    },
    {
      id: 12,
      name: "Earl Grey Tea",
      description: "Classic bergamot-infused black tea",
      price: 3.00,
      category: "tea",
      image: "https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?w=500",
      rating: 4.4,
      isPopular: false,
    },
    {
      id: 13,
      name: "Cinnamon Roll",
      description: "Warm roll with cream cheese frosting",
      price: 4.00,
      category: "pastries",
      image: "https://images.unsplash.com/photo-1609127102567-8a9a21dc27d8?w=500",
      rating: 4.8,
      isPopular: true,
    },
    {
      id: 14,
      name: "Turkey Panini",
      description: "Pressed turkey with cheese and pesto",
      price: 10.00,
      category: "sandwiches",
      image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500",
      rating: 4.6,
      isPopular: false,
    },
    {
      id: 15,
      name: "Cheesecake",
      description: "New York style cheesecake",
      price: 7.50,
      category: "desserts",
      image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=500",
      rating: 4.9,
      isPopular: true,
    },
    {
      id: 16,
      name: "Latte",
      description: "Espresso with steamed milk",
      price: 4.00,
      category: "coffee",
      image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500",
      rating: 4.6,
      isPopular: false,
    },
    {
      id: 17,
      name: "Chai Latte",
      description: "Spiced chai with steamed milk",
      price: 4.50,
      category: "tea",
      image: "https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=500",
      rating: 4.7,
      isPopular: false,
    },
    {
      id: 18,
      name: "Bagel",
      description: "Toasted bagel with cream cheese",
      price: 3.50,
      category: "pastries",
      image: "https://images.unsplash.com/photo-1623341214825-9f4f963727da?w=500",
      rating: 4.5,
      isPopular: false,
    },
  ]

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0)

  const handleAddToCart = (item) => {
    const quantity = quantities[item.id] || 1
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      quantity: quantity
    })
    setQuantities({ ...quantities, [item.id]: 1 })
  }

  const handleQuantityChange = (itemId, change) => {
    setQuantities(prev => ({
      ...prev,
      [itemId]: Math.max(1, (prev[itemId] || 1) + change)
    }))
  }

  const getItemQuantity = (itemId) => quantities[itemId] || 1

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
                  <div>
                    <span className="text-2xl font-heading font-bold gradient-text">
                      ${item.price}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">per item</p>
                  </div>
                  
                  {/* Quantity Selector and Add Button */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-gray-100 rounded-full">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleQuantityChange(item.id, -1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
                      >
                        <HiMinus className="text-sm" />
                      </motion.button>
                      <span className="w-8 text-center font-semibold text-gray-800">
                        {getItemQuantity(item.id)}
                      </span>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleQuantityChange(item.id, 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
                      >
                        <HiPlus className="text-sm" />
                      </motion.button>
                    </div>
                    
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAddToCart(item)}
                      className="px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-full font-semibold text-sm shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                    >
                      <HiShoppingBag className="text-base" />
                      Add
                    </motion.button>
                  </div>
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

      {/* Floating Cart Button */}
      <motion.button
        onClick={() => setShowCart(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-8 right-8 bg-amber-600 text-white p-4 rounded-full shadow-2xl z-40 hover:bg-amber-700 transition-colors"
      >
        <HiShoppingBag className="text-2xl" />
        {cartCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold"
          >
            {cartCount}
          </motion.span>
        )}
      </motion.button>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCart(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl"
            >
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-heading font-bold text-gray-800">Your Order</h2>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowCart(false)}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <HiX className="text-2xl text-gray-600" />
                    </motion.button>
                  </div>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-6">
                  {cart.length === 0 ? (
                    <div className="text-center py-12">
                      <HiShoppingBag className="text-6xl text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">Your cart is empty</p>
                      <p className="text-gray-400 text-sm mt-2">Add some delicious items!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-800">{item.name}</h4>
                            <p className="text-amber-600 font-bold">${item.price}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 hover:bg-amber-200 transition-colors"
                            >
                              <HiMinus className="text-sm" />
                            </motion.button>
                            <span className="w-8 text-center font-semibold">{item.quantity}</span>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 hover:bg-amber-200 transition-colors"
                            >
                              <HiPlus className="text-sm" />
                            </motion.button>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => removeFromCart(item.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <HiTrash />
                          </motion.button>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer */}
                {cart.length > 0 && (
                  <div className="p-6 border-t border-gray-200 bg-gray-50">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-semibold text-gray-700">Total:</span>
                      <span className="text-2xl font-bold gradient-text">${cartTotal.toFixed(2)}</span>
                    </div>
                    <Link to="/checkout">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowCart(false)}
                        className="w-full py-4 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                      >
                        Proceed to Checkout
                      </motion.button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Menu