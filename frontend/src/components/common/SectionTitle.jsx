import React from 'react'
import { motion } from 'framer-motion'

const SectionTitle = ({ title, subtitle, className = '', as = 'h2' }) => {
  const HeadingTag = as === 'h1' ? motion.h1 : motion.h2

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className={`text-center mb-16 ${className}`}
    >
      <HeadingTag
        className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-4"
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <span className="gradient-text">{title}</span>
      </HeadingTag>

      {subtitle && (
        <motion.p
          className="text-gray-600 text-lg md:text-xl max-w-2xl mx-auto"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          {subtitle}
        </motion.p>
      )}

      <motion.div
        className="w-24 h-1 bg-gradient-to-r from-amber-600 to-orange-600 mx-auto mt-6 rounded-full"
        initial={{ width: 0 }}
        whileInView={{ width: 96 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.5 }}
      />
    </motion.div>
  )
}

export default SectionTitle
