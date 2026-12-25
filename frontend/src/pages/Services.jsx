import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import SectionTitle from '../components/common/SectionTitle'
import { 
  FaUtensils, 
  FaShoppingBag, 
  FaTruck, 
  FaConciergeBell, 
  FaCalendarAlt 
} from 'react-icons/fa'

const Services = () => {
  const services = [
    {
      icon: FaUtensils,
      title: 'Dine In',
      description: 'Experience our cozy atmosphere and enjoy freshly prepared meals at our restaurant. Perfect for casual dining, business meetings, or special occasions.',
      features: ['Comfortable seating', 'Ambient lighting', 'Friendly service', 'Free Wi-Fi'],
      link: '/reservation',
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-300'
    },
    {
      icon: FaShoppingBag,
      title: 'Take Away',
      description: 'Order ahead and pick up your favorite meals at your convenience. Perfect for busy professionals and families on the go.',
      features: ['Quick pickup', 'Online ordering', 'Fresh packaging', 'Ready when you are'],
      link: '/take-away',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-300'
    },
    {
      icon: FaTruck,
      title: 'Home Delivery',
      description: 'Get delicious food delivered right to your doorstep with our fast delivery service. Enjoy restaurant-quality meals in the comfort of your home.',
      features: ['Fast delivery', 'Track your order', 'Hot food guarantee', 'Wide delivery area'],
      link: '/home-delivery',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-300'
    },
    {
      icon: FaConciergeBell,
      title: 'Catering',
      description: 'Professional catering services for your events, parties, and special occasions. Let us handle the food while you focus on your guests.',
      features: ['Custom menus', 'Professional staff', 'Setup & cleanup', 'Dietary accommodations'],
      link: '/catering',
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-300'
    },
    {
      icon: FaCalendarAlt,
      title: 'Private Events',
      description: 'Host your private events, corporate meetings, and celebrations at our venue. We provide the perfect setting for your special moments.',
      features: ['Private space', 'Custom decorations', 'Audio/visual equipment', 'Event coordination'],
      link: '/reservation',
      color: 'from-rose-500 to-red-500',
      bgColor: 'bg-rose-50',
      borderColor: 'border-rose-300'
    }
  ]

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
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5,
        ease: 'easeOut'
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-24 pb-16"
    >
      <div className="container-custom">
        <SectionTitle
          as="h1"
          title="Our Services"
          subtitle="Choose from our wide range of services to suit your needs"
        />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {services.map((service, index) => {
            const Icon = service.icon
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -8 }}
                className="group"
              >
                <Link to={service.link}>
                  <div className={`h-full p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 ${service.bgColor} border-2 ${service.borderColor}`}>
                    {/* Icon */}
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="text-2xl text-white" />
                    </motion.div>

                    {/* Title */}
                    <h3 className="text-2xl font-heading font-bold text-gray-800 mb-3 group-hover:text-amber-600 transition-colors">
                      {service.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-600 leading-relaxed mb-6">
                      {service.description}
                    </p>

                    {/* Features */}
                    <ul className="space-y-2 mb-6">
                      {service.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-sm text-gray-700">
                          <svg className="w-4 h-4 mr-2 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          {feature}
                        </li>
                      ))}
                    </ul>

                    {/* CTA */}
                    <div className="flex items-center text-amber-600 font-semibold group-hover:translate-x-2 transition-transform">
                      <span>Get Started</span>
                      <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </motion.div>
  )
}

export default Services
