import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import App from '../App'
import Navbar from '../components/layout/Navbar'
import CartDrawer from '../components/layout/CartDrawer'
import Menu from '../pages/Menu'
import Checkout from '../pages/Checkout'
import Reservation from '../pages/Reservation'
import AdminDashboard from '../pages/AdminDashboard'
import { AppProvider } from '../context/AppContext'
import { AuthProvider } from '../context/AuthContext'
import * as apiModule from '../utils/api'

const SAMPLE_MENU = [
  {
    _id: '507f1f77bcf86cd799439011',
    name: 'Classic Espresso',
    description: 'Rich and bold espresso shot',
    price: 3.5,
    category: 'coffee',
    image: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=500',
    rating: 0,
    numReviews: 0,
    isAvailable: true,
    isFeatured: true,
  },
  {
    _id: '507f1f77bcf86cd799439012',
    name: 'Matcha Latte',
    description: 'Premium Japanese matcha',
    price: 5.5,
    category: 'tea',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=500',
    rating: 4.8,
    numReviews: 3,
    isAvailable: true,
    isFeatured: false,
  },
]

function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <AppProvider>{ui}</AppProvider>
      </AuthProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
  vi.spyOn(apiModule.menuAPI, 'getAll').mockResolvedValue({
    data: { success: true, data: SAMPLE_MENU },
  })
  vi.spyOn(apiModule.menuAPI, 'getFeatured').mockResolvedValue({
    data: { success: true, data: [SAMPLE_MENU[0]] },
  })
})

describe('Navbar and CartDrawer', () => {
  it('uses solid navbar contrast on /menu at scrollY=0 and opens CartDrawer on click', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'haven_cafe_cart',
      JSON.stringify([{ ...SAMPLE_MENU[0], id: SAMPLE_MENU[0]._id, quantity: 2 }])
    )

    renderWithProviders(
      <>
        <Navbar />
        <CartDrawer />
      </>,
      { route: '/menu' }
    )

    const nav = document.querySelector('nav')
    expect(nav.className).toContain('bg-white/95')

    const cartButtons = screen.getAllByRole('button', { name: /open cart/i })
    await user.click(cartButtons[0])

    expect(await screen.findByText('Your Order')).toBeInTheDocument()
    expect(screen.getByText('Classic Espresso')).toBeInTheDocument()
    expect(screen.getByText('$7.00')).toBeInTheDocument()
  })
})

describe('Menu page integration and cart persistence', () => {
  it('renders API menu items without stray 0 rating, filters by search/category, and persists cart', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Menu />, { route: '/menu' })

    expect(await screen.findByText('Classic Espresso')).toBeInTheDocument()
    expect(screen.getByText('Matcha Latte')).toBeInTheDocument()
    // Item with 0 reviews shows "Reviews" button instead of stray "0"
    expect(screen.getByText('Reviews')).toBeInTheDocument()
    expect(screen.getByText('4.8 (3)')).toBeInTheDocument()

    // Search filter
    const searchInput = screen.getByPlaceholderText(/search menu items/i)
    await user.type(searchInput, 'Matcha')
    expect(screen.queryByText('Classic Espresso')).not.toBeInTheDocument()
    expect(screen.getByText('Matcha Latte')).toBeInTheDocument()

    await user.clear(searchInput)
    const addButtons = screen.getAllByRole('button', { name: /^add$/i })
    await user.click(addButtons[0])

    const savedCart = JSON.parse(localStorage.getItem('haven_cafe_cart'))
    expect(savedCart).toHaveLength(1)
    expect(savedCart[0]._id).toBe('507f1f77bcf86cd799439011')
    expect(savedCart[0].quantity).toBe(1)
  })
})

describe('Checkout payment simulation and cart preservation', () => {
  it('updates cash labels dynamically, preserves cart on 402 decline, and shows receipt on 201 approval', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'haven_cafe_cart',
      JSON.stringify([{ ...SAMPLE_MENU[0], id: SAMPLE_MENU[0]._id, quantity: 2 }])
    )

    const createSpy = vi
      .spyOn(apiModule.orderAPI, 'create')
      .mockRejectedValueOnce({
        response: { status: 402, data: { message: 'Simulated card declined' } },
      })
      .mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            _id: 'ord1',
            orderNumber: 'ORD-000015',
            orderType: 'takeaway',
            orderStatus: 'confirmed',
            paymentMethod: 'card',
            paymentStatus: 'paid',
            autoApproved: true,
            requiresApproval: false,
            paymentDetails: { transactionId: 'SIM-TEST-99', cardBrand: 'Visa', cardLast4: '4242' },
            contactPhone: '555-0199',
            subtotal: 7,
            tax: 0.56,
            deliveryFee: 0,
            total: 7.56,
            orderItems: [{ name: 'Classic Espresso', quantity: 2, price: 3.5 }],
          },
        },
      })

    renderWithProviders(<Checkout />, { route: '/checkout' })

    expect(screen.getByRole('heading', { level: 1, name: /checkout/i })).toBeInTheDocument()
    expect(screen.getByText('Pay at Pickup (Cash)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /delivery/i }))
    expect(screen.getByText('Cash on Delivery')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /dine in/i }))
    expect(screen.getByText('Pay at Table (Cash)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /take away/i }))

    await user.type(screen.getByPlaceholderText('Your name'), 'Jane Customer')
    await user.type(screen.getByPlaceholderText('your@email.com'), 'jane@example.com')
    await user.type(screen.getByPlaceholderText('Your phone number'), '555-0199')

    // Select simulated card decline
    await user.click(screen.getByRole('button', { name: /card \(simulated\)/i }))
    await user.click(screen.getByRole('button', { name: /simulate decline/i }))
    await user.click(screen.getByRole('button', { name: /place order/i }))

    expect(await screen.findByText('Simulated card declined')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('haven_cafe_cart'))).toHaveLength(1)

    // Switch to approved preset and submit
    await user.click(screen.getByRole('button', { name: /approve visa/i }))
    await user.click(screen.getByRole('button', { name: /place order/i }))

    expect(await screen.findByText('Order Placed Successfully!')).toBeInTheDocument()
    expect(screen.getByText('Auto-Approved (No Approval Needed)')).toBeInTheDocument()
    expect(screen.getByText('ORD-000015')).toBeInTheDocument()
    expect(screen.getByText('SIM-TEST-99')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('haven_cafe_cart'))).toHaveLength(0)
    expect(createSpy).toHaveBeenCalledTimes(2)
    expect(createSpy.mock.calls[1][1].headers['Idempotency-Key']).toBeTruthy()
  })
})

describe('Reservation form validation and protected admin routing', () => {
  it('displays confirmation number after booking and redirects unauthenticated admin access', async () => {
    const user = userEvent.setup()
    vi.spyOn(apiModule.reservationAPI, 'create').mockResolvedValue({
      data: { success: true, data: { confirmationNumber: 'RES-00012' } },
    })

    renderWithProviders(<Reservation />, { route: '/reservation' })
    await user.type(screen.getByPlaceholderText('John Doe'), 'Alex Guest')
    await user.type(screen.getByPlaceholderText('john@example.com'), 'alex@example.com')
    await user.type(screen.getByPlaceholderText('(555) 000-0000'), '555-123-4567')

    const dateInput = document.querySelector('input[type="date"]')
    await user.type(dateInput, '2026-12-30')
    const timeSelect = document.querySelector('select[name="time"]')
    await user.selectOptions(timeSelect, '18:00')

    await user.click(screen.getByRole('button', { name: /reserve table/i }))
    expect(await screen.findByText('RES-00012')).toBeInTheDocument()
  })

  it('blocks unauthenticated users from /admin', async () => {
    renderWithProviders(<App />, { route: '/admin' })
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    })
  })
})

describe('Admin dashboard order announcements', () => {
  it('announces auto-approved paid orders with items and lets admin acknowledge', async () => {
    const user = userEvent.setup()
    vi.spyOn(apiModule.adminAPI, 'getDashboardStats').mockResolvedValue({
      data: {
        success: true,
        stats: {
          totalUsers: 2,
          totalReservations: 0,
          pendingReservations: 0,
          confirmedReservations: 0,
          totalOrders: 1,
          pendingOrders: 0,
          unacknowledgedPaidOrders: 1,
          totalMenuItems: 22,
          unreadContacts: 0,
          totalRevenue: 7.56,
        },
        recentOrders: [
          {
            _id: 'ord-paid-1',
            orderNumber: 'ORD-000021',
            orderType: 'takeaway',
            customerName: 'Alex Buyer',
            contactPhone: '555-2020',
            paymentStatus: 'paid',
            orderStatus: 'confirmed',
            requiresApproval: false,
            autoApproved: true,
            adminAcknowledged: false,
            total: 7.56,
            orderItems: [{ name: 'Classic Espresso', quantity: 2, price: 3.5 }],
          },
        ],
        recentReservations: [],
        recentUsers: [],
        potentialConflicts: [],
      },
    })
    const ackSpy = vi.spyOn(apiModule.adminAPI, 'acknowledgeOrder').mockResolvedValue({
      data: {
        success: true,
        order: {
          _id: 'ord-paid-1',
          orderNumber: 'ORD-000021',
          orderType: 'takeaway',
          customerName: 'Alex Buyer',
          contactPhone: '555-2020',
          paymentStatus: 'paid',
          orderStatus: 'confirmed',
          requiresApproval: false,
          autoApproved: true,
          adminAcknowledged: true,
          total: 7.56,
          orderItems: [{ name: 'Classic Espresso', quantity: 2, price: 3.5 }],
        },
      },
    })

    renderWithProviders(<AdminDashboard />, { route: '/admin' })

    expect(await screen.findByText(/1 Paid Customer Order\(s\) — Auto-Approved/i)).toBeInTheDocument()
    expect(screen.getByText('ORD-000021')).toBeInTheDocument()
    expect(screen.getByText(/2× Classic Espresso/)).toBeInTheDocument()
    expect(screen.getByText('Paid · Auto-Approved (No Approval Needed)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /acknowledge/i }))
    await waitFor(() => {
      expect(ackSpy).toHaveBeenCalledWith('ord-paid-1')
    })
    expect(await screen.findByText(/Announced & Seen/i)).toBeInTheDocument()
  })
})
