 import React from 'react'
import { motion } from 'framer-motion'
import { HiHeart, HiGlobe, HiStar, HiUsers, HiLightBulb, HiHome, HiCalendar, HiShoppingBag, HiTruck } from 'react-icons/hi'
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

  const services = [
    {
      icon: HiHome,
      title: "Dine-In Experience",
      description: "Enjoy our cozy atmosphere with freshly brewed coffee and delicious pastries. Perfect for work, meetings, or relaxation.",
      features: ["Comfortable seating", "Free Wi-Fi", "Ambient music", "Friendly staff"]
    },
    {
      icon: HiShoppingBag,
      title: "Take Away",
      description: "Grab your favorite drinks and pastries on the go. Quick service for busy mornings and coffee breaks.",
      features: ["Quick pickup", "Fresh packaging", "Ready in minutes", "Same quality"]
    },
    {
      icon: HiTruck,
      title: "Home Delivery",
      description: "Get Haven Cafe delivered to your doorstep. Fresh coffee and food brought right to you.",
      features: ["Fast delivery", "Hot & fresh", "Track your order", "Free delivery over $30"]
    },
    {
      icon: HiCalendar,
      title: "Catering & Events",
      description: "Let us make your special events memorable with our premium coffee and catering services.",
      features: ["Custom menus", "Professional service", "Event planning", "Competitive pricing"]
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-24 pb-16 bg-gradient-to-b from-amber-50 to-white"
    >
      {/* Hero Section */}
      <div className="relative h-80 md:h-96 bg-gradient-to-r from-coffee-900 via-coffee-800 to-amber-900 mb-16 overflow-hidden">
        <div className="absolute inset-0 bg-black/30" />
        {/* Animated background elements */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute -top-20 -right-20 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -5, 0] }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute -bottom-20 -left-20 w-80 h-80 bg-orange-500/20 rounded-full blur-3xl"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-center text-white relative z-10"
          >
            <motion.h1
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="text-5xl md:text-7xl font-heading font-bold mb-4 bg-gradient-to-r from-amber-200 to-orange-200 bg-clip-text text-transparent"
            >
              About Us
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xl text-gray-200 font-light"
            >
              Discover the passion behind every perfect cup
            </motion.p>
          </motion.div>
        </div>
      </div>

      <div className="container-custom">
        {/* Our Story */}
        <SectionTitle
          title="Our Story"
          subtitle="From bean to cup, we pour our heart into every creation"
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 mb-16 relative overflow-hidden"
        >
          {/* Decorative elements */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-10 -right-10 w-20 h-20 border-4 border-amber-200 rounded-full opacity-30"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-10 -left-10 w-16 h-16 border-4 border-orange-200 rounded-full opacity-30"
          />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
            <div>
              <motion.h3
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-3xl md:text-4xl font-heading font-bold bg-gradient-to-r from-gray-800 to-amber-700 bg-clip-text text-transparent mb-6"
              >
                Crafting Perfect Moments Since 2009
              </motion.h3>
              <motion.p
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-gray-700 leading-relaxed mb-4 text-lg"
              >
                Haven Cafe started as a small neighborhood café with a simple dream: to serve the perfect cup of coffee in a warm, welcoming environment. Over 15 years, we've grown into a beloved community hub while staying true to our roots.
              </motion.p>
              <motion.p
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-gray-700 leading-relaxed mb-4 text-lg"
              >
                We source our beans directly from sustainable farms around the world, ensuring every cup supports ethical farming practices. Our master roasters bring out the unique character of each bean, while our skilled baristas transform them into works of art.
              </motion.p>
              <motion.p
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-gray-700 leading-relaxed text-lg font-medium"
              >
                Whether you're here for a quick coffee break, a productive work session, or a special celebration, we're committed to making every visit memorable. At Haven Cafe, we don't just serve coffee—we create experiences.
              </motion.p>
            </div>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="relative"
            >
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?ixlib=rb-4.0.3&w=800"
                  alt="Coffee making process"
                  className="w-full h-96 object-cover hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </div>
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -bottom-6 -right-6 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-2xl p-6 shadow-2xl"
              >
                <p className="text-4xl font-bold">15+</p>
                <p className="text-sm font-medium">Years of Excellence</p>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Our Services */}
        <SectionTitle
          title="What We Offer"
          subtitle="Comprehensive coffee and dining services for every occasion"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {services.map((service, index) => {
            const Icon = service.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.6 }}
                whileHover={{ 
                  scale: 1.05, 
                  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)" 
                }}
                className="bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transition-all relative overflow-hidden group"
              >
                {/* Animated background gradient */}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 0.1 }}
                  className={`absolute inset-0 bg-gradient-to-r ${index === 0 ? 'from-amber-500 to-orange-500' : index === 1 ? 'from-blue-500 to-cyan-500' : index === 2 ? 'from-green-500 to-emerald-500' : 'from-purple-500 to-pink-500'}`}
                />
                
                <div className="relative z-10">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className={`w-16 h-16 bg-gradient-to-r ${index === 0 ? 'from-amber-500 to-orange-500' : index === 1 ? 'from-blue-500 to-cyan-500' : index === 2 ? 'from-green-500 to-emerald-500' : 'from-purple-500 to-pink-500'} rounded-2xl flex items-center justify-center flex-shrink-0 mb-6 shadow-lg`}
                  >
                    <Icon className="text-3xl text-white" />
                  </motion.div>
                  
                  <h3 className="text-2xl font-heading font-bold bg-gradient-to-r from-gray-800 to-amber-700 bg-clip-text text-transparent mb-3">
                    {service.title}
                  </h3>
                  
                  <p className="text-gray-600 leading-relaxed mb-6 text-base">
                    {service.description}
                  </p>
                  
                  <div className="space-y-2">
                    {service.features.map((feature, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.15 + idx * 0.1 }}
                        className="flex items-center gap-3 text-gray-700 font-medium"
                      >
                        <motion.span
                          whileHover={{ scale: 1.3 }}
                          className="w-3 h-3 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex-shrink-0"
                        />
                        {feature}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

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
                initial={{ opacity: 0, y: 60, rotate: -10 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                whileHover={{ 
                  y: -15, 
                  scale: 1.1,
                  rotate: 5
                }}
                className="text-center group"
              >
                <motion.div
                  whileHover={{ 
                    rotate: 360,
                    scale: 1.2
                  }}
                  transition={{ duration: 0.6 }}
                  className={`w-24 h-24 bg-gradient-to-r ${value.color} rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl group-hover:shadow-3xl transition-all`}
                >
                  <Icon className="text-4xl text-white" />
                </motion.div>
                <h3 className="text-2xl font-heading font-bold bg-gradient-to-r from-gray-800 to-amber-700 bg-clip-text text-transparent mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-600 font-medium leading-relaxed">{value.description}</p>
              </motion.div>
            )
          })}
        </div>

        {/* Team Section */}
        <SectionTitle
          title="Meet Our Team"
          subtitle="The passionate people behind your perfect cup"
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-gradient-to-br from-white to-amber-50 rounded-3xl shadow-2xl p-8 md:p-12 mb-16 relative overflow-hidden"
        >
          {/* Decorative elements */}
          <motion.div
            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-0 right-0 w-40 h-40 bg-amber-200 rounded-full blur-3xl"
          />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
            {[
              {
                name: "Abebe Bikila",
                role: "Head Barista",
                experience: "10 years",
                emoji: "👨‍🍳",
                email: "abebe@havencafe.com",
                linkedin: "linkedin.com/in/abebebikila"
              },
              {
                name: "Tigist Haile",
                role: "Pastry Chef",
                experience: "8 years",
                emoji: "👩‍🍳",
                email: "tigist@havencafe.com",
                linkedin: "linkedin.com/in/tigisthaile"
              },
              {
                name: "Dawit Abebe",
                role: "Coffee Roaster",
                experience: "12 years",
                emoji: "🧑‍🔬",
                email: "dawit@havencafe.com",
                linkedin: "linkedin.com/in/dawitabebe"
              },
            ].map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50, scale: 0.8 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
                whileHover={{ 
                  y: -15, 
                  scale: 1.05
                }}
                className="text-center group"
              >
                <div className="relative mb-6">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.8 }}
                    className="relative inline-block"
                  >
                    <div className="w-40 h-40 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 mx-auto shadow-2xl border-4 border-white group-hover:border-amber-300 transition-all flex items-center justify-center">
                      <span className="text-7xl">{member.emoji}</span>
                    </div>
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white text-sm px-3 py-1 rounded-full shadow-lg"
                    >
                      {member.experience}
                    </motion.div>
                  </motion.div>
                </div>
                <motion.h3
                  whileHover={{ scale: 1.1 }}
                  className="text-2xl font-heading font-bold bg-gradient-to-r from-gray-800 to-amber-700 bg-clip-text text-transparent mb-2"
                >
                  {member.name}
                </motion.h3>
                <p className="text-amber-600 font-semibold text-lg mb-3">{member.role}</p>
                <p className="text-gray-600 font-medium mb-4">{member.experience} of experience</p>
                <div className="flex flex-col gap-2">
                  <a
                    href={`mailto:${member.email}`}
                    className="text-sm text-gray-600 hover:text-amber-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <span>📧</span> {member.email}
                  </a>
                  <a
                    href={`https://${member.linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-600 hover:text-amber-600 transition-colors flex items-center justify-center gap-2"
                  >
                    <span>💼</span> LinkedIn
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Why Choose Us */}
        <SectionTitle
          title="Why Choose Haven Cafe"
          subtitle="What makes us different from the rest"
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {[
            {
              title: "Premium Quality",
              description: "We use only the finest Arabica beans sourced from sustainable farms worldwide.",
              icon: "☕",
              color: "from-amber-500 to-orange-500"
            },
            {
              title: "Expert Craftsmanship",
              description: "Our baristas are trained professionals who perfect every cup with precision.",
              icon: "🎯",
              color: "from-blue-500 to-cyan-500"
            },
            {
              title: "Warm Atmosphere",
              description: "A cozy, welcoming environment designed for work, relaxation, and connection.",
              icon: "🏠",
              color: "from-green-500 to-emerald-500"
            },
            {
              title: "Community Focus",
              description: "We're more than a café—we're a community hub that brings people together.",
              icon: "🤝",
              color: "from-purple-500 to-pink-500"
            },
            {
              title: "Sustainable Practices",
              description: "Committed to eco-friendly operations and ethical sourcing throughout our supply chain.",
              icon: "🌱",
              color: "from-teal-500 to-green-500"
            },
            {
              title: "Exceptional Service",
              description: "Friendly, knowledgeable staff dedicated to making every visit special.",
              icon: "⭐",
              color: "from-yellow-500 to-amber-500"
            },
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              whileHover={{ 
                scale: 1.08, 
                y: -10,
                boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)"
              }}
              className="bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transition-all relative overflow-hidden group"
            >
              <motion.div
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 0.1 }}
                className={`absolute inset-0 bg-gradient-to-r ${item.color}`}
              />
              <div className="relative z-10">
                <motion.div
                  whileHover={{ 
                    rotate: [0, -10, 10, -10, 0],
                    scale: 1.2
                  }}
                  transition={{ duration: 0.5 }}
                  className="text-5xl mb-6"
                >
                  {item.icon}
                </motion.div>
                <h3 className="text-xl font-heading font-bold bg-gradient-to-r from-gray-800 to-amber-700 bg-clip-text text-transparent mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed font-medium">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  )
}

export default About