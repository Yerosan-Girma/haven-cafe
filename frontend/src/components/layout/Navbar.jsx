import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { HiMenu, HiX, HiShoppingBag, HiUser, HiLogout, HiShieldCheck, HiChevronDown } from 'react-icons/hi'
import { useAppContext } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(true)
  const [showAdminDropdown, setShowAdminDropdown] = useState(false)
  const { cart } = useAppContext()
  const { user, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isAdmin = user?.role === 'admin' || user?.role === 'staff'

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/menu', label: 'Menu' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' },
  ]

  const serviceLinks = [
    { path: '/reservation', label: 'Dine In' },
    { path: '/take-away', label: 'Take Away' },
    { path: '/home-delivery', label: 'Home Delivery' },
    { path: '/catering', label: 'Catering' },
    { path: '/reservation', label: 'Private Events' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsOpen(false)
  }

  const navVariants = {
    hidden: { y: -100, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 20
      }
    }
  }

  const textColor = isScrolled ? 'text-gray-700' : 'text-white'

  return (
    <motion.nav
      initial="hidden"
      animate="visible"
      variants={navVariants}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-lg' 
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="text-3xl"
            >
              ☕
            </motion.div>
            <span className="text-2xl font-heading font-bold gradient-text">
              Haven Cafe
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="relative px-4 py-2"
              >
                <span className={`relative z-10 text-sm font-medium transition-colors duration-300 ${
                  location.pathname === link.path 
                    ? 'text-amber-600' 
                    : textColor
                }`}>
                  {link.label}
                </span>
                {location.pathname === link.path && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 bg-amber-100/50 rounded-lg"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}

            {/* Services Link */}
            <Link
              to="/services"
              className="relative px-4 py-2 ml-2"
            >
              <span className={`relative z-10 text-sm font-medium transition-colors duration-300 ${
                location.pathname === '/services'
                  ? 'text-amber-600'
                  : textColor
              }`}>
                Services
              </span>
              {location.pathname === '/services' && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 bg-amber-100/50 rounded-lg"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>

            {/* Cart Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="relative ml-2 p-2"
            >
              <HiShoppingBag className={`text-2xl ${textColor}`} />
              {cart.length > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-amber-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center"
                >
                  {cart.length}
                </motion.span>
              )}
            </motion.button>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center ml-2 gap-2">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${isScrolled ? 'bg-amber-50 text-amber-700' : 'bg-white/20 text-white'}`}>
                  <HiUser className="text-sm" />
                  <span className="text-sm font-medium">{user?.name?.split(' ')[0]}</span>
                </div>

                {/* Admin Dropdown */}
                {isAdmin && (
                  <div className="relative">
                    <motion.button
                      onClick={() => setShowAdminDropdown(!showAdminDropdown)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${isScrolled ? 'text-purple-600 hover:bg-purple-50' : 'text-white hover:bg-white/20'}`}
                    >
                      <HiShieldCheck />
                      Admin
                      <HiChevronDown className={`transition-transform ${showAdminDropdown ? 'rotate-180' : ''}`} />
                    </motion.button>

                    <AnimatePresence>
                      {showAdminDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50"
                        >
                          <Link
                            to="/admin"
                            onClick={() => setShowAdminDropdown(false)}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                          >
                            Dashboard
                          </Link>
                          <Link
                            to="/admin/users"
                            onClick={() => setShowAdminDropdown(false)}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                          >
                            Manage Users
                          </Link>
                          <Link
                            to="/admin/reservations"
                            onClick={() => setShowAdminDropdown(false)}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                          >
                            Manage Reservations
                          </Link>
                          <Link
                            to="/admin/orders"
                            onClick={() => setShowAdminDropdown(false)}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                          >
                            Manage Orders
                          </Link>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                <motion.button
                  id="navbar-logout-btn"
                  onClick={handleLogout}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${isScrolled ? 'text-gray-600 hover:bg-red-50 hover:text-red-500' : 'text-white/80 hover:text-white hover:bg-white/20'}`}
                >
                  <HiLogout />
                  Logout
                </motion.button>
              </div>
            ) : (
              <div className="flex items-center ml-2 gap-2">
                <Link to="/login">
                  <motion.button
                    id="navbar-login-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${isScrolled ? 'text-gray-700 hover:text-amber-600' : 'text-white hover:text-amber-200'}`}
                  >
                    Sign In
                  </motion.button>
                </Link>
                <Link to="/register">
                  <motion.button
                    id="navbar-register-btn"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-full text-sm font-medium shadow-md hover:shadow-amber-500/40 transition-all"
                  >
                    Register
                  </motion.button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2"
          >
            {isOpen ? (
              <HiX className={`text-2xl ${textColor}`} />
            ) : (
              <HiMenu className={`text-2xl ${textColor}`} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 backdrop-blur-md"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-4 py-3 rounded-lg transition-colors ${
                    location.pathname === link.path
                      ? 'bg-amber-100 text-amber-600'
                      : 'text-gray-700 hover:bg-amber-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Mobile Services Link */}
              <Link
                to="/services"
                onClick={() => setIsOpen(false)}
                className={`block px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === '/services'
                    ? 'bg-amber-100 text-amber-600'
                    : 'text-gray-700 hover:bg-amber-50'
                }`}
              >
                Services
              </Link>

              {/* Mobile Auth */}
              <div className="pt-2 border-t border-gray-100">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 text-sm text-gray-500">
                      Signed in as <span className="font-semibold text-gray-700">{user?.name}</span>
                    </div>

                    {/* Mobile Admin Links */}
                    {isAdmin && (
                      <>
                        <div className="px-4 py-2 text-sm font-semibold text-purple-600">Admin Panel</div>
                        <Link
                          to="/admin"
                          onClick={() => setIsOpen(false)}
                          className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-purple-50 transition-colors flex items-center gap-2"
                        >
                          <HiShieldCheck /> Dashboard
                        </Link>
                        <Link
                          to="/admin/users"
                          onClick={() => setIsOpen(false)}
                          className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-purple-50 transition-colors"
                        >
                          Manage Users
                        </Link>
                        <Link
                          to="/admin/reservations"
                          onClick={() => setIsOpen(false)}
                          className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-purple-50 transition-colors"
                        >
                          Manage Reservations
                        </Link>
                        <Link
                          to="/admin/orders"
                          onClick={() => setIsOpen(false)}
                          className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-purple-50 transition-colors"
                        >
                          Manage Orders
                        </Link>
                      </>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <HiLogout /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setIsOpen(false)}
                      className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50 transition-colors">
                      Sign In
                    </Link>
                    <Link to="/register" onClick={() => setIsOpen(false)}
                      className="block px-4 py-3 rounded-lg bg-amber-500 text-white font-medium mt-1 text-center">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

export default Navbar
