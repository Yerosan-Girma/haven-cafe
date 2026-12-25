import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { menuAPI } from '../utils/api'

const AppContext = createContext()

export const useAppContext = () => useContext(AppContext)

const CART_STORAGE_KEY = 'haven_cafe_cart'

export const getItemId = (item) => item?._id || item?.id

const loadInitialCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => item && getItemId(item) && item.quantity > 0)
  } catch {
    return []
  }
}

export const AppProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [menuError, setMenuError] = useState('')
  const [menuItems, setMenuItems] = useState([])
  const [featuredItems, setFeaturedItems] = useState([])
  const [cart, setCart] = useState(loadInitialCart)
  const [isCartOpen, setIsCartOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota issues
    }
  }, [cart])

  const fetchMenuItems = useCallback(async () => {
    try {
      setIsLoading(true)
      setMenuError('')
      const { data } = await menuAPI.getAll({ limit: 100 })
      if (data?.success && Array.isArray(data.data)) {
        setMenuItems(data.data)
      }
    } catch (error) {
      setMenuError(error.response?.data?.message || 'Unable to load menu from the server.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchFeaturedItems = useCallback(async () => {
    try {
      const { data } = await menuAPI.getFeatured()
      if (data?.success && Array.isArray(data.data)) {
        setFeaturedItems(data.data)
      }
    } catch {
      // Handled silently on homepage fallback
    }
  }, [])

  const refreshMenu = useCallback(async () => {
    await Promise.all([fetchMenuItems(), fetchFeaturedItems()])
  }, [fetchMenuItems, fetchFeaturedItems])

  const addToCart = useCallback((item, quantityToAdd = 1) => {
    const itemId = getItemId(item)
    if (!itemId) return

    const qty = Math.max(1, Number(quantityToAdd) || 1)
    const unitPrice = Number(item.discountPrice || item.price || 0)

    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => getItemId(cartItem) === itemId)
      if (existingItem) {
        return prevCart.map((cartItem) =>
          getItemId(cartItem) === itemId
            ? { ...cartItem, quantity: cartItem.quantity + qty }
            : cartItem
        )
      }
      return [
        ...prevCart,
        {
          id: itemId,
          _id: item._id || itemId,
          name: item.name,
          price: unitPrice,
          image: item.image,
          category: item.category,
          quantity: qty,
        },
      ]
    })

    toast.success(`Added ${qty}x ${item.name} to cart`)
  }, [])

  const removeFromCart = useCallback((itemId) => {
    setCart((prevCart) => prevCart.filter((item) => getItemId(item) !== itemId))
  }, [])

  const updateQuantity = useCallback((itemId, quantity) => {
    if (quantity <= 0) {
      setCart((prevCart) => prevCart.filter((item) => getItemId(item) !== itemId))
      return
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        getItemId(item) === itemId ? { ...item, quantity } : item
      )
    )
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  useEffect(() => {
    refreshMenu()
  }, [refreshMenu])

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const value = {
    isLoading,
    menuError,
    menuItems,
    featuredItems,
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    fetchMenuItems,
    fetchFeaturedItems,
    refreshMenu,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
