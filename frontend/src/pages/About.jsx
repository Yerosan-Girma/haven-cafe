 import React from 'react'
import { motion } from 'framer-motion'
import { HiHeart, HiGlobe, HiStar, HiUsers, HiLightBulb } from 'react-icons/hi'
import SectionTitle from '../components/common/SectionTitle'

const About = () => {
  const values = [
    {
      icon: HiHeart,
      title: "Passion",
      description: "We pour our heart into every cup we serve",
      color: "from-red-500 to-pink-500",
    },
    {
      icon: HiGlobe,
      title: "Sustainability",
      description: "Ethically sourced beans from sustainable farms",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: HiStar,
      title: "Quality",
      description: "Only the finest ingredients make it to your cup",
      color: "from-yellow-500 to-amber-500",
    },
    {
      icon: HiUsers,
      title: "Community",
      description: "Building connections one cup at a time",
      color: "from-blue-500 to-cyan-500",
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-24 pb-16"
    >
      {/* Hero Section */}
      <div className="relative h-64 md:h-80 bg-gradient-to-r from-coffee-900 to-coffee-700 mb-12">
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center text-white"
          >
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">About Us</h1>
            <p className="text-lg text-gray-200">Learn about our story and passion for coffee</p>
          </motion.div>
        </div>
      </div>

      <div className="container-custom">
        {/* Our Values */}
        <SectionTitle
          title="Our Values"
          subtitle="What drives us to serve the best coffee experience"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {values.map((value, index) => {
            const Icon = value.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="text-center"
              >
                <div className={`w-20 h-20 bg-gradient-to-r ${value.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                  <Icon className="text-3xl text-white" />
                </div>
                <h3 className="text-xl font-heading font-bold text-gray-800 mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </motion.div>
            )
          })}
        </div>

        {/* Team Section */}
        <SectionTitle
          title="Meet Our Team"
          subtitle="The passionate people behind your perfect cup"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {[
            {
              name: "Alex Thompson",
              role: "Head Barista",
              image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400",
            },
            {
              name: "Maria Garcia",
              role: "Pastry Chef",
              image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400",
            },
            {
              name: "David Kim",
              role: "Coffee Roaster",
              image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400",
            },
          ].map((member, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all"
            >
              <div className="h-64 overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-700"
                />
              </div>
              <div className="p-6 text-center">
                <h3 className="text-xl font-heading font-bold text-gray-800 mb-1">
                  {member.name}
                </h3>
                <p className="text-amber-600 font-medium">{member.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export default About