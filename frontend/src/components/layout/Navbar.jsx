import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { HiMenu, HiX, HiShoppingBag, HiUser, HiLogout, HiShieldCheck, HiChevronDown } from 'react-icons/hi'
import { useAppContext } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 10 : false
  )
  const [showAdminDropdown, setShowAdminDropdown] = useState(false)
  const { cartCount, setIsCartOpen } = useAppContext()
  const { user, isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const isAdmin = user?.role === 'admin' || user?.role === 'staff'
  const isHome = location.pathname === '/'
  const showSolidNav = !isHome || isScrolled

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [location.pathname])

  useEffect(() => {
    setIsOpen(false)
    setShowAdminDropdown(false)
  }, [location.pathname])

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/menu', label: 'Menu' },
    { path: '/about', label: 'About' },
    { path: '/contact', label: 'Contact' },
    { path: '/services', label: 'Services' },
  ]

  const adminLinks = [
    { path: '/admin', label: 'Dashboard' },
    { path: '/admin/menu', label: 'Manage Menu' },
    { path: '/admin/orders', label: 'Manage Orders' },
    { path: '/admin/reservations', label: 'Manage Reservations' },
    { path: '/admin/users', label: 'Manage Users' },
    { path: '/admin/contacts', label: 'Messages' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsOpen(false)
  }

  const textColor = showSolidNav ? 'text-gray-700' : 'text-white'

  return (
    <motion.nav
      initial={false}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        showSolidNav
          ? 'bg-white/95 backdrop-blur-md shadow-md border-b border-amber-100/60'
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
            <span className="text-xl sm:text-2xl font-heading font-bold gradient-text whitespace-nowrap">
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
                <span
                  className={`relative z-10 text-sm font-medium transition-colors duration-200 ${
                    location.pathname === link.path ? 'text-amber-600' : textColor
                  }`}
                >
                  {link.label}
                </span>
                {location.pathname === link.path && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 bg-amber-100/70 rounded-lg"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}

            {/* Desktop Cart Button */}
            <motion.button
              type="button"
              aria-label="Open cart"
              onClick={() => setIsCartOpen(true)}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="relative ml-2 p-2 rounded-full hover:bg-amber-50/20 transition-colors"
            >
              <HiShoppingBag className={`text-2xl ${textColor}`} />
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-amber-600 text-white text-xs min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center font-semibold"
                >
                  {cartCount}
                </motion.span>
              )}
            </motion.button>

            {/* Auth Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center ml-2 gap-2">
                <Link
                  to="/account"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    showSolidNav
                      ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  <HiUser className="text-sm" />
                  <span>{user?.name?.split(' ')[0]}</span>
                </Link>

                {/* Admin Dropdown */}
                {isAdmin && (
                  <div className="relative">
                    <motion.button
                      type="button"
                      onClick={() => setShowAdminDropdown(!showAdminDropdown)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        showSolidNav
                          ? 'text-purple-600 hover:bg-purple-50'
                          : 'text-white hover:bg-white/20'
                      }`}
                    >
                      <HiShieldCheck />
                      Admin
                      <HiChevronDown
                        className={`transition-transform ${showAdminDropdown ? 'rotate-180' : ''}`}
                      />
                    </motion.button>

                    <AnimatePresence>
                      {showAdminDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50"
                        >
                          {adminLinks.map((item) => (
                            <Link
                              key={item.path}
                              to={item.path}
                              onClick={() => setShowAdminDropdown(false)}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-600 transition-colors"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                <motion.button
                  id="navbar-logout-btn"
                  type="button"
                  onClick={handleLogout}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    showSolidNav
                      ? 'text-gray-600 hover:bg-red-50 hover:text-red-500'
                      : 'text-white/90 hover:text-white hover:bg-white/20'
                  }`}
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
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      showSolidNav
                        ? 'text-gray-700 hover:text-amber-600'
                        : 'text-white hover:text-amber-200'
                    }`}
                  >
                    Sign In
                  </motion.button>
                </Link>
                <Link to="/register">
                  <motion.button
                    id="navbar-register-btn"
                    type="button"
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

          {/* Mobile Controls (Cart + Menu) */}
          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              aria-label="Open cart"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2"
            >
              <HiShoppingBag className={`text-2xl ${textColor}`} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-amber-600 text-white text-xs min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center font-semibold">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2"
            >
              {isOpen ? (
                <HiX className={`text-2xl ${textColor}`} />
              ) : (
                <HiMenu className={`text-2xl ${textColor}`} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-lg"
          >
            <div className="px-4 py-4 space-y-1.5">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-4 py-3 rounded-lg transition-colors ${
                    location.pathname === link.path
                      ? 'bg-amber-100 text-amber-600 font-semibold'
                      : 'text-gray-700 hover:bg-amber-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false)
                  setIsCartOpen(true)
                }}
                className="w-full text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50 transition-colors flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <HiShoppingBag className="text-amber-600" />
                  Cart
                </span>
                {cartCount > 0 && (
                  <span className="px-2 py-0.5 bg-amber-600 text-white text-xs rounded-full font-semibold">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile Auth */}
              <div className="pt-2 border-t border-gray-100">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 text-sm text-gray-500">
                      Signed in as <span className="font-semibold text-gray-700">{user?.name}</span>
                    </div>

                    <Link
                      to="/account"
                      onClick={() => setIsOpen(false)}
                      className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50 transition-colors flex items-center gap-2"
                    >
                      <HiUser className="text-amber-600" /> My Orders &amp; Bookings
                    </Link>

                    {isAdmin && (
                      <>
                        <div className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-purple-600">
                          Admin Panel
                        </div>
                        {adminLinks.map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            className="block px-4 py-2.5 rounded-lg text-gray-700 hover:bg-purple-50 transition-colors"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <HiLogout /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-amber-50 transition-colors"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsOpen(false)}
                      className="block px-4 py-3 rounded-lg bg-amber-500 text-white font-medium mt-1 text-center"
                    >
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
