import React from 'react'
import { motion } from 'framer-motion'
import Hero from '../components/home/Hero'
import Services from '../components/home/Services'
import FeaturedMenu from '../components/home/FeaturedMenu'
import About from '../components/home/About'
import SpecialOffers from '../components/home/SpecialOffers'
import Testimonials from '../components/home/Testimonials'

const Home = () => {
  const pageVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.5 }}
    >
      <Hero />
      <Services />
      <FeaturedMenu />
      <About />
      <SpecialOffers />
      <Testimonials />
    </motion.div>
  )
}

export default Home