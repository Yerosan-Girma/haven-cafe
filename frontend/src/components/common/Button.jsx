import React from 'react'
import { motion } from 'framer-motion'

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) => {
  const variants = {
    primary: 'btn-primary',
    outline: 'btn-outline',
    ghost: 'px-8 py-3 text-amber-600 hover:bg-amber-50 rounded-full font-semibold transition-all duration-300',
  }

  const sizes = {
    sm: 'text-sm px-6 py-2',
    md: 'text-base px-8 py-3',
    lg: 'text-lg px-10 py-4',
  }

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}

export default Button