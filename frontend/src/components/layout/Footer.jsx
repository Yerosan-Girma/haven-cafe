import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FaFacebook, FaInstagram, FaTwitter, FaYelp, FaPhone, FaEnvelope, FaMapMarkerAlt, FaClock } from 'react-icons/fa'

const Footer = () => {
  const footerLinks = {
    'Quick Links': [
      { label: 'Home', path: '/' },
      { label: 'Menu', path: '/menu' },
      { label: 'About Us', path: '/about' },
      { label: 'Contact', path: '/contact' },
      { label: 'Services', path: '/services' },
    ],
    'Our Services': [
      { label: 'View All Services', path: '/services' },
      { label: 'Dine In', path: '/reservation' },
      { label: 'Take Away', path: '/take-away' },
      { label: 'Home Delivery', path: '/home-delivery' },
      { label: 'Catering', path: '/catering' },
    ],
  }

  const socialLinks = [
    { Icon: FaFacebook, label: 'Haven Cafe on Facebook', href: 'https://facebook.com' },
    { Icon: FaInstagram, label: 'Haven Cafe on Instagram', href: 'https://instagram.com' },
    { Icon: FaTwitter, label: 'Haven Cafe on Twitter', href: 'https://twitter.com' },
    { Icon: FaYelp, label: 'Haven Cafe on Yelp', href: 'https://yelp.com' },
  ]

  return (
    <footer className="relative bg-gradient-to-br from-coffee-950 to-coffee-900 text-white pt-20 pb-10">
      {/* Decorative top wave */}
      <div className="absolute top-0 left-0 right-0 transform -translate-y-full pointer-events-none">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 120" className="w-full">
          <path
            fill="#31211b"
            fillOpacity="1"
            d="M0,64L80,69.3C160,75,320,85,480,80C640,75,800,53,960,48C1120,43,1280,53,1360,58.7L1440,64L1440,120L1360,120C1280,120,1120,120,960,120C800,120,640,120,480,120C320,120,160,120,80,120L0,120Z"
          />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* About */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center space-x-2 mb-4">
              <span className="text-3xl">☕</span>
              <h3 className="text-2xl font-heading font-bold">Haven Cafe</h3>
            </div>
            <p className="text-coffee-200 mb-6">
              Where every sip tells a story. Experience the finest coffee and warm hospitality in town.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map(({ Icon, label, href }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ scale: 1.2, rotate: 5 }}
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-amber-600 transition-colors"
                >
                  <Icon className="text-lg" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          {Object.entries(footerLinks).map(([title, links], index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <h4 className="text-lg font-heading font-bold mb-4">{title}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      className="text-coffee-200 hover:text-amber-400 transition-colors flex items-center group"
                    >
                      <span className="w-0 group-hover:w-2 h-0.5 bg-amber-400 mr-0 group-hover:mr-2 transition-all" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="text-lg font-heading font-bold mb-4">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3">
                <FaMapMarkerAlt className="text-amber-500 mt-1" />
                <span className="text-coffee-200">123 Coffee Street, Haven District, HD 12345</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaPhone className="text-amber-500" />
                <span className="text-coffee-200">(555) 123-4567</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaEnvelope className="text-amber-500" />
                <span className="text-coffee-200">hello@havencafe.com</span>
              </li>
              <li className="flex items-start space-x-3">
                <FaClock className="text-amber-500 mt-1" />
                <div className="text-coffee-200">
                  <p>Mon-Fri: 7am - 10pm</p>
                  <p>Sat-Sun: 8am - 11pm</p>
                </div>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="border-t border-white/10 pt-8 mt-8 text-center"
        >
          <p className="text-coffee-300">
            © {new Date().getFullYear()} Haven Cafe · Yerosan Girma. All rights reserved.
          </p>
        </motion.div>
      </div>
    </footer>
  )
}

export default Footer
