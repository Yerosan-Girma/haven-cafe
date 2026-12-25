import React from 'react'
import { motion } from 'framer-motion'
import { HiStar } from 'react-icons/hi'
import { FaQuoteLeft } from 'react-icons/fa'
import SectionTitle from '../common/SectionTitle'

const Testimonials = () => {
  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Regular Customer",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
      comment: "The best coffee in town! The atmosphere is perfect for both work and relaxation. Their avocado toast is to die for!",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "Coffee Enthusiast",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      comment: "As a coffee connoisseur, I can say their single-origin espresso is outstanding. The baristas really know their craft.",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Digital Nomad",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
      comment: "My go-to spot for remote work. Great WiFi, amazing coffee, and the staff is incredibly friendly. Highly recommended!",
      rating: 5,
    },
  ]

  return (
    <section className="section-padding bg-gradient-to-b from-white to-cream relative">
      {/* Background decoration */}
      <div className="absolute top-20 left-10 text-9xl text-amber-200/30 select-none">
        <FaQuoteLeft />
      </div>

      <div className="container-custom relative">
        <SectionTitle
          title="What Our Customers Say"
          subtitle="Don't just take our word for it - hear from our coffee lovers"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              whileHover={{ y: -10 }}
              className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 relative group"
            >
              {/* Quote mark */}
              <div className="absolute -top-4 -right-4 w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <FaQuoteLeft className="text-2xl text-white" />
              </div>

              {/* User Info */}
              <div className="flex items-center mb-6">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="w-16 h-16 rounded-full overflow-hidden mr-4 ring-4 ring-amber-100"
                >
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <div>
                  <h4 className="font-heading font-bold text-gray-800">
                    {testimonial.name}
                  </h4>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                  >
                    <HiStar className="text-amber-400 text-xl" />
                  </motion.div>
                ))}
              </div>

              {/* Comment */}
              <p className="text-gray-600 leading-relaxed italic">
                "{testimonial.comment}"
              </p>

              {/* Decorative line */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials