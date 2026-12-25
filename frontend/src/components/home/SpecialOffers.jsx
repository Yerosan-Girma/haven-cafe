import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import SectionTitle from '../common/SectionTitle'
import { HiGift, HiClock, HiLightningBolt } from 'react-icons/hi'

const SpecialOffers = () => {
  const offers = [
    {
      icon: HiClock,
      title: 'Happy Hours',
      description: 'Enjoy 20% off on all beverages',
      time: '3PM - 6PM Daily',
      link: '/menu',
      cta: 'Browse Drinks',
      color: 'from-amber-500 to-orange-500',
      bgGradient: 'from-amber-50 to-orange-50',
    },
    {
      icon: HiLightningBolt,
      title: 'Student Special',
      description: 'Flash your student ID for exclusive deals',
      time: 'All Day on Weekdays',
      link: '/reservation',
      cta: 'Book a Table',
      color: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-50 to-pink-50',
    },
    {
      icon: HiGift,
      title: 'Loyalty Rewards',
      description: 'Buy 10 coffees, get 1 free',
      time: 'Join Our Program Today',
      link: '/register',
      cta: 'Join Rewards',
      color: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-50 to-emerald-50',
    },
  ]

  return (
    <section className="section-padding bg-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 20%, #d4852e 2px, transparent 2px),
                           radial-gradient(circle at 80% 80%, #d4852e 2px, transparent 2px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="container-custom relative">
        <SectionTitle
          title="Special Offers"
          subtitle="Exclusive deals that make your coffee experience even better"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {offers.map((offer, index) => {
            const Icon = offer.icon
            return (
              <motion.div
                key={offer.title}
                initial={{ opacity: 0, y: 50, rotateX: 15 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                whileHover={{ scale: 1.03 }}
                className={`relative bg-gradient-to-br ${offer.bgGradient} rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 group`}
              >
                <div
                  className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${offer.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                  style={{ padding: '2px' }}
                >
                  <div className="w-full h-full bg-white rounded-3xl" />
                </div>

                <div className="relative z-10">
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className={`w-16 h-16 bg-gradient-to-r ${offer.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg`}
                  >
                    <Icon className="text-3xl text-white" />
                  </motion.div>

                  <h3 className="text-2xl font-heading font-bold text-gray-800 mb-3">
                    {offer.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{offer.description}</p>

                  <div className="flex items-center text-sm font-medium">
                    <span className={`bg-gradient-to-r ${offer.color} bg-clip-text text-transparent`}>
                      {offer.time}
                    </span>
                  </div>

                  <Link to={offer.link}>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`mt-6 px-6 py-2 bg-gradient-to-r ${offer.color} text-white rounded-full text-sm font-semibold hover:shadow-lg transition-shadow`}
                    >
                      {offer.cta}
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default SpecialOffers
