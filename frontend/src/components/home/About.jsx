import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import SectionTitle from '../common/SectionTitle'
import Button from '../common/Button'
import { FaLeaf, FaHeart, FaStar, FaUsers } from 'react-icons/fa'

const About = () => {
  const stats = [
    { icon: FaLeaf, value: '100%', label: 'Organic Beans' },
    { icon: FaHeart, value: '15+', label: 'Years Experience' },
    { icon: FaStar, value: '4.9', label: 'Customer Rating' },
    { icon: FaUsers, value: '50K+', label: 'Happy Customers' },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      }
    }
  }

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
    }
  }

  return (
    <section className="section-padding bg-gradient-to-b from-cream to-white relative overflow-hidden">
      {/* Decorative circles */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-amber-200/20 rounded-full -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-200/20 rounded-full translate-x-1/2 translate-y-1/2" />

      <div className="container-custom relative">
        <SectionTitle
          title="Our Story"
          subtitle="From bean to cup, we pour our heart into every creation"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image Side */}
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-4.0.3&w=800&q=75"
                alt="Coffee making process"
                loading="lazy"
                decoding="async"
                className="w-full h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              
              {/* Floating badge */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute bottom-8 left-8 bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg"
              >
                <p className="text-3xl font-heading font-bold gradient-text">15+</p>
                <p className="text-sm text-gray-600">Years of Excellence</p>
              </motion.div>
            </div>

            {/* Decorative coffee splash */}
            <motion.div
              className="absolute -top-8 -right-8 w-32 h-32 bg-amber-500/20 rounded-full blur-2xl"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{ duration: 4, repeat: Infinity }}
            />
          </motion.div>

          {/* Content Side */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-6"
          >
            <motion.h3
              variants={itemVariants}
              className="text-3xl font-heading font-bold text-gray-800"
            >
              Crafting Perfect Moments Since 2009
            </motion.h3>

            <motion.p
              variants={itemVariants}
              className="text-gray-600 leading-relaxed"
            >
              What started as a small neighborhood café has grown into a beloved community 
              hub. We source our beans directly from sustainable farms, ensuring every cup 
              supports ethical farming practices.
            </motion.p>

            <motion.p
              variants={itemVariants}
              className="text-gray-600 leading-relaxed"
            >
              Our master roasters bring out the unique character of each bean, while our 
              baristas transform them into works of art. Every drink we serve is a testament 
              to our passion for quality and community.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8"
            >
              {stats.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    className="text-center p-4 bg-white rounded-2xl shadow-md"
                  >
                    <Icon className="text-2xl text-amber-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                    <p className="text-xs text-gray-500">{stat.label}</p>
                  </motion.div>
                )
              })}
            </motion.div>

            <motion.div variants={itemVariants}>
              <Link to="/about">
                <Button variant="primary" size="lg" className="mt-6">
                  Learn More About Us
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default About