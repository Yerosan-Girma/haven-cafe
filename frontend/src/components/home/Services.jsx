import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import SectionTitle from '../common/SectionTitle'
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
      description: 'Experience our cozy atmosphere and enjoy freshly prepared meals at our restaurant.',
      link: '/reservation',
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50'
    },
    {
      icon: FaShoppingBag,
      title: 'Take Away',
      description: 'Order ahead and pick up your favorite meals at your convenience.',
      link: '/take-away',
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50'
    },
    {
      icon: FaTruck,
      title: 'Home Delivery',
      description: 'Get delicious food delivered right to your doorstep with our fast delivery service.',
      link: '/home-delivery',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-50'
    },
    {
      icon: FaConciergeBell,
      title: 'Catering',
      description: 'Professional catering services for your events, parties, and special occasions.',
      link: '/catering',
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-50'
    },
    {
      icon: FaCalendarAlt,
      title: 'Private Events',
      description: 'Host your private events, corporate meetings, and celebrations at our venue.',
      link: '/reservation',
      color: 'from-rose-500 to-red-500',
      bgColor: 'bg-rose-50'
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
    <section className="section-padding bg-gradient-to-b from-white to-cream relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-amber-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-64 h-64 bg-orange-200/30 rounded-full blur-3xl" />

      <div className="container-custom relative">
        <SectionTitle
          title="Our Services"
          subtitle="Choose from our wide range of services to suit your needs"
        />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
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
                  <div className={`h-full p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 ${service.bgColor} border-2 border-transparent hover:border-amber-300`}>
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
    </section>
  )
}

export default Services
