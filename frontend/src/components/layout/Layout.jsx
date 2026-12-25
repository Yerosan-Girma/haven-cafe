import React from 'react'
import { Toaster } from 'react-hot-toast'
import Navbar from './Navbar'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import AnimatedBackground from '../common/AnimatedBackground'

const Layout = ({ children }) => {
  return (
    <div className="relative min-h-screen flex flex-col">
      <AnimatedBackground />
      <Navbar />
      <main className="relative flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <Toaster position="bottom-left" toastOptions={{ duration: 2500 }} />
    </div>
  )
}

export default Layout
