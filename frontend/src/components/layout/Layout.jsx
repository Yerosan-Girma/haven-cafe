import React from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import AnimatedBackground from '../common/AnimatedBackground'

const Layout = ({ children }) => {
  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      <Navbar />
      <main className="relative">
        {children}
      </main>
      <Footer />
    </div>
  )
}

export default Layout