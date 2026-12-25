import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HiPlus, HiPencil, HiTrash, HiSearch, HiX, HiCheckCircle } from 'react-icons/hi'
import toast from 'react-hot-toast'
import SectionTitle from '../components/common/SectionTitle'
import { menuAPI, uploadAPI } from '../utils/api'
import { useAppContext } from '../context/AppContext'

const CATEGORIES = ['coffee', 'tea', 'espresso', 'pastries', 'sandwiches', 'desserts', 'beverages', 'specials']

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  discountPrice: '',
  category: 'coffee',
  image: '',
  isVegetarian: false,
  isVegan: false,
  isGlutenFree: false,
  isAvailable: true,
  isFeatured: false,
}

const AdminMenu = () => {
  const { refreshMenu } = useAppContext()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await menuAPI.getAll({ limit: 100 })
      if (data.success) {
        setItems(data.data || [])
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load menu items')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadItems()
  }, [loadItems])

  const openCreateModal = () => {
    setEditingItem(null)
    setFormData(EMPTY_FORM)
    setShowModal(true)
  }

  const openEditModal = (item) => {
    setEditingItem(item)
    setFormData({
      name: item.name || '',
      description: item.description || '',
      price: item.price ?? '',
      discountPrice: item.discountPrice ?? '',
      category: item.category || 'coffee',
      image: item.image || '',
      isVegetarian: Boolean(item.isVegetarian),
      isVegan: Boolean(item.isVegan),
      isGlutenFree: Boolean(item.isGlutenFree),
      isAvailable: item.isAvailable !== false,
      isFeatured: Boolean(item.isFeatured),
    })
    setShowModal(true)
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('image', file)
    setUploading(true)
    try {
      const { data } = await uploadAPI.uploadImage(fd)
      if (data.success) {
        setFormData((prev) => ({ ...prev, image: data.data }))
        toast.success('Image uploaded')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload unavailable; paste an image URL instead.')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
      }
      if (formData.discountPrice === '' || formData.discountPrice === null) {
        delete payload.discountPrice
      } else {
        payload.discountPrice = Number(formData.discountPrice)
      }

      if (editingItem) {
        const { data } = await menuAPI.update(editingItem._id, payload)
        if (data.success) {
          toast.success(`Updated ${data.data.name}`)
        }
      } else {
        const { data } = await menuAPI.create(payload)
        if (data.success) {
          toast.success(`Created ${data.data.name}`)
        }
      }
      setShowModal(false)
      await Promise.all([loadItems(), refreshMenu()])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save menu item')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (item, field) => {
    try {
      const { data } = await menuAPI.update(item._id, { [field]: !item[field] })
      if (data.success) {
        setItems((prev) => prev.map((i) => (i._id === item._id ? data.data : i)))
        await refreshMenu()
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update item')
    }
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return
    try {
      await menuAPI.remove(item._id)
      setItems((prev) => prev.filter((i) => i._id !== item._id))
      await refreshMenu()
      toast.success(`Deleted ${item.name}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete item')
    }
  }

  const filtered = items.filter((item) => {
    const matchesSearch =
      !searchTerm ||
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCat = categoryFilter === 'all' || item.category === categoryFilter
    return matchesSearch && matchesCat
  })

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-28 pb-16"
    >
      <div className="container-custom px-4">
        <SectionTitle
          as="h1"
          title="Menu Management"
          subtitle="Add, edit, feature, or toggle availability of café menu items"
        />

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl p-6 shadow-lg mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto flex-1">
            <div className="relative flex-1">
              <HiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 capitalize"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-xl font-semibold shadow hover:shadow-lg transition-all"
          >
            <HiPlus /> Add Menu Item
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Item</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Price</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Available</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Featured</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                        No menu items found
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => (
                      <tr key={item._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-gray-800">{item.name}</p>
                              <p className="text-xs text-gray-500 line-clamp-1 max-w-xs">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 capitalize text-sm text-gray-700">
                          {item.category}
                        </td>
                        <td className="px-6 py-4 font-semibold text-amber-600">
                          ${Number(item.price).toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            onClick={() => handleToggle(item, 'isAvailable')}
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              item.isAvailable !== false
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {item.isAvailable !== false ? 'Available' : 'Out of Stock'}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            onClick={() => handleToggle(item, 'isFeatured')}
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              item.isFeatured
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {item.isFeatured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`Edit ${item.name}`}
                              onClick={() => openEditModal(item)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            >
                              <HiPencil />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${item.name}`}
                              onClick={() => handleDelete(item)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            >
                              <HiTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-heading font-bold text-gray-800">
                  {editingItem ? `Edit ${editingItem.name}` : 'Add Menu Item'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-2 rounded-full hover:bg-gray-100"
                >
                  <HiX className="text-xl" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    rows="3"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input-field capitalize"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Image URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="input-field"
                  />
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                    <label className="cursor-pointer px-3 py-1.5 bg-gray-100 rounded-lg hover:bg-gray-200 font-medium text-gray-700">
                      {uploading ? 'Uploading...' : 'Or upload via Cloudinary'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  {[
                    { key: 'isAvailable', label: 'Available' },
                    { key: 'isFeatured', label: 'Featured' },
                    { key: 'isVegetarian', label: 'Vegetarian' },
                  ].map(({ key, label }) => (
                    <label key={key} className="inline-flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        checked={formData[key]}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.checked })}
                        className="rounded text-amber-600 focus:ring-amber-500"
                      />
                      {label}
                    </label>
                  ))}
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 disabled:opacity-50"
                  >
                    <HiCheckCircle /> {saving ? 'Saving...' : 'Save Item'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default AdminMenu
