import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Button from '../common/Button'

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-coffee-950">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/75 z-10" />
        <img
          src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1280&q=75"
          alt="Haven Cafe interior"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content rendered immediately to preserve fast LCP and zero CLS */}
      <div className="relative z-20 text-center px-4 max-w-5xl mx-auto pt-24 pb-24">
        <div className="mb-6">
          <span className="inline-block px-4 py-2 bg-amber-600/20 backdrop-blur-sm rounded-full text-amber-300 border border-amber-500/30">
            ✨ Welcome to Haven Cafe
          </span>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-heading font-bold mb-6 text-white">
          Where Every <span className="gradient-text">Sip</span>
          <br />
          Tells a Story
        </h1>

        <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
          Experience the art of coffee making. From ethically sourced beans to
          expertly crafted beverages, every cup is a masterpiece at Haven Cafe.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link to="/menu">
            <Button variant="primary" size="lg">
              Explore Our Menu
            </Button>
          </Link>
          <Link to="/reservation">
            <Button
              variant="outline"
              size="lg"
              className="border-white text-white hover:bg-white hover:text-dark"
            >
              Book a Table
            </Button>
          </Link>
        </div>
      </div>

      {/* Scroll Indicator anchored cleanly to bottom of Hero section */}
      <motion.div
        className="hidden sm:block absolute bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex items-start justify-center p-1">
          <div className="w-1.5 h-3 bg-white/60 rounded-full" />
        </div>
      </motion.div>
    </section>
  )
}

export default Hero
