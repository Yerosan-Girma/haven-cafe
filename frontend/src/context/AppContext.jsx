import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AppContext = createContext()

export const useAppContext = () => useContext(AppContext)

export const AppProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [menuItems, setMenuItems] = useState([])
  const [featuredItems, setFeaturedItems] = useState([])
  const [cart, setCart] = useState([])

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

  // Fetch menu items
  const fetchMenuItems = async () => {
    try {
      setIsLoading(true)
      const { data } = await axios.get(`${API_URL}/menu`)
      setMenuItems(data.data)
    } catch (error) {
      // Error fetching menu - using fallback data
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch featured items
  const fetchFeaturedItems = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/menu/featured`)
      setFeaturedItems(data.data)
    } catch (error) {
      // Error fetching featured items - using fallback data
    }
  }

  // Add to cart
  const addToCart = (item) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id)
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      }
      return [...prevCart, { ...item, quantity: 1 }]
    })
  }

  // Remove from cart
  const removeFromCart = (itemId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId))
  }

  // Update quantity
  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId)
      return
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      )
    )
  }

  useEffect(() => {
    fetchMenuItems()
    fetchFeaturedItems()
  }, [])

  const value = {
    isLoading,
    menuItems,
    featuredItems,
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    fetchMenuItems,
    fetchFeaturedItems
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}