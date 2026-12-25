import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { HiMail, HiReply, HiX } from 'react-icons/hi'
import toast from 'react-hot-toast'
import SectionTitle from '../components/common/SectionTitle'
import { contactAPI } from '../utils/api'

const AdminContacts = () => {
  const [contacts, setContacts] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [replyMessage, setReplyMessage] = useState('')
  const [newStatus, setNewStatus] = useState('replied')
  const [saving, setSaving] = useState(false)

  const loadContacts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await contactAPI.getAll({ limit: 100 })
      if (data.success) {
        setContacts(data.data || [])
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load messages')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadContacts()
  }, [loadContacts])

  const openModal = (contact) => {
    setSelected(contact)
    setReplyMessage(contact.replyMessage || '')
    setNewStatus(contact.status === 'unread' ? 'replied' : contact.status)
  }

  const handleReplySubmit = async (e) => {
    e.preventDefault()
    if (!selected) return
    setSaving(true)
    try {
      const { data } = await contactAPI.reply(selected._id, {
        status: newStatus,
        replyMessage: replyMessage.trim() || undefined,
      })
      if (data.success) {
        setContacts((prev) => prev.map((c) => (c._id === selected._id ? data.data : c)))
        setSelected(null)
        toast.success('Inquiry updated')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update inquiry')
    } finally {
      setSaving(false)
    }
  }

  const filtered =
    statusFilter === 'all' ? contacts : contacts.filter((c) => c.status === statusFilter)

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
          title="Customer Messages"
          subtitle="Review and reply to contact form inquiries"
        />

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6 justify-center">
          {['all', 'unread', 'read', 'replied', 'archived'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-5 py-2 rounded-full text-sm font-medium capitalize ${
                statusFilter === status
                  ? 'bg-amber-600 text-white shadow'
                  : 'bg-white text-gray-600 shadow-sm hover:bg-amber-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center text-gray-500">
            <HiMail className="text-5xl mx-auto mb-3 text-gray-300" />
            No messages found
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((contact) => (
              <div
                key={contact._id}
                className="bg-white rounded-2xl shadow-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h2 className="font-bold text-gray-800 text-lg">{contact.subject}</h2>
                    <span
                      className={`px-3 py-0.5 rounded-full text-xs font-semibold capitalize ${
                        contact.status === 'unread'
                          ? 'bg-red-100 text-red-700'
                          : contact.status === 'replied'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {contact.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    From <strong>{contact.name}</strong> ({contact.email}) ·{' '}
                    {new Date(contact.createdAt).toLocaleString()}
                  </p>
                  <p className="text-gray-700 text-sm mt-2">{contact.message}</p>
                  {contact.replyMessage && (
                    <p className="text-xs text-green-700 bg-green-50 p-2 rounded-lg mt-2">
                      <strong>Reply:</strong> {contact.replyMessage}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openModal(contact)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-xl text-sm font-semibold hover:bg-amber-700 flex-shrink-0"
                >
                  <HiReply /> Respond / Update
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div
          onClick={() => setSelected(null)}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Update Inquiry</h3>
              <button type="button" onClick={() => setSelected(null)} className="p-1">
                <HiX />
              </button>
            </div>
            <form onSubmit={handleReplySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="input-field"
                >
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reply Message (optional)
                </label>
                <textarea
                  rows="4"
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Write a response..."
                  className="input-field resize-none"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default AdminContacts
