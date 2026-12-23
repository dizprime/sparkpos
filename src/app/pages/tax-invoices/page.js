'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function TaxInvoices() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [taxInvoices, setTaxInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const itemsPerPage = 10

  // Edit modal state
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({})
  const [saving, setSaving] = useState(false)

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingRecord, setDeletingRecord] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Item tooltip + search state
  const [itemsMap, setItemsMap] = useState({})
  const [hoverLine, setHoverLine] = useState(null)

  useEffect(() => {
    // On desktop, open sidebar by default
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true)
      } else {
        setIsSidebarOpen(false)
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Fetch tax invoices
  const fetchTaxInvoices = async () => {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Authentication required')
        setLoading(false)
        return
      }

      const response = await fetch('/api/invoices', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch tax invoices')
      }

      const data = await response.json()

      const taxInvoicesData = data.invoices || []

      // Map invoice data to display format
      const mappedTaxInvoices = taxInvoicesData.map((taxInvoice) => ({
        id: taxInvoice._id || '',
        customerName: taxInvoice.customerName || '',
        documentNumber: taxInvoice.documentNumber || '',
        reference: taxInvoice.reference || '',
        date: taxInvoice.date || null,
        total: taxInvoice.total || 0,
        amountDue: taxInvoice.amountDue || 0,
        printed: taxInvoice.printed || false,
        status: taxInvoice.status || 'Pending',
        paymentMethod: taxInvoice.paymentMethod || '',
        message: taxInvoice.message || '',
        discountPercentage: taxInvoice.discountPercentage || 0,
        exclusive: taxInvoice.exclusive || 0,
        tax: taxInvoice.tax || 0,
        discount: taxInvoice.discount || 0,
        dateISO: taxInvoice.date || null,
        dueDate: taxInvoice.dueDate || null,
        lines: taxInvoice.lines || [],
      }))

      setTaxInvoices(mappedTaxInvoices)
    } catch (error) {
      console.error('Error fetching tax invoices:', error)
      toast.error('Failed to load tax invoices')
      setTaxInvoices([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch tax invoices on component mount
  useEffect(() => {
    fetchTaxInvoices()
  }, [])

  // Fetch items for tooltip + item search
  useEffect(() => {
    const fetchItemsMap = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) return
        const res = await axios.get('/api/items', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const map = {}
        ;(res.data?.items || []).forEach((it) => {
          map[String(it._id)] = {
            name: it.name || '',
            code: it.code || '',
            description: it.description || '',
          }
        })
        setItemsMap(map)
      } catch (err) {
        console.error('Error fetching items for tooltip:', err)
      }
    }
    fetchItemsMap()
  }, [])

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  // Function to generate dynamic avatar colors
  const getAvatarColors = (name) => {
    const colors = [
      { bg: 'bg-red-100', text: 'text-red-600' },
      { bg: 'bg-blue-100', text: 'text-blue-600' },
      { bg: 'bg-green-100', text: 'text-green-600' },
      { bg: 'bg-yellow-100', text: 'text-yellow-600' },
      { bg: 'bg-purple-100', text: 'text-purple-600' },
      { bg: 'bg-pink-100', text: 'text-pink-600' },
      { bg: 'bg-indigo-100', text: 'text-indigo-600' },
      { bg: 'bg-teal-100', text: 'text-teal-600' },
      { bg: 'bg-orange-100', text: 'text-orange-600' },
      { bg: 'bg-cyan-100', text: 'text-cyan-600' },
    ];
    const hash = name.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  // Check if a tax invoice's line items match the search term (by item name or code)
  const matchesItemSearch = (taxInvoice) => {
    const q = searchTerm.toLowerCase()
    return (taxInvoice.lines || []).some((line) => {
      const meta = itemsMap[String(line.itemId)] || {}
      return (meta.name || line.description || '').toLowerCase().includes(q) ||
        (meta.code || '').toLowerCase().includes(q)
    })
  }

  // Filter tax invoices based on search term
  const filteredTaxInvoices = taxInvoices.filter(taxInvoice =>
    (taxInvoice.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (taxInvoice.id || '').toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
    (taxInvoice.documentNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (taxInvoice.reference || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    matchesItemSearch(taxInvoice)
  )

  // Calculate pagination
  const totalPages = Math.ceil(filteredTaxInvoices.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentTaxInvoices = filteredTaxInvoices.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  // Build a compact, professional page list (e.g. 1 … 4 5 6 … 50)
  const getPageNumbers = (current, total) => {
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1)
    }
    const delta = 2
    const left = Math.max(2, current - delta)
    const right = Math.min(total - 1, current + delta)
    const pages = [1]
    if (left > 2) pages.push('...')
    for (let i = left; i <= right; i++) pages.push(i)
    if (right < total - 1) pages.push('...')
    pages.push(total)
    return pages
  }

  // Open "Edit Tax Invoice" modal with existing data
  const openEditModal = (taxInvoice) => {
    setEditingId(taxInvoice.id)
    setFormData({
      customerName: taxInvoice.customerName || '',
      reference: taxInvoice.reference || '',
      date: taxInvoice.dateISO ? new Date(taxInvoice.dateISO).toISOString().slice(0, 10) : '',
      dueDate: taxInvoice.dueDate ? new Date(taxInvoice.dueDate).toISOString().slice(0, 10) : '',
      status: taxInvoice.status || 'Pending',
      paymentMethod: taxInvoice.paymentMethod || '',
      message: taxInvoice.message || '',
      printed: taxInvoice.printed || false,
      discountPercentage: taxInvoice.discountPercentage ?? '',
      exclusive: taxInvoice.exclusive ?? '',
      tax: taxInvoice.tax ?? '',
      discount: taxInvoice.discount ?? '',
      total: taxInvoice.total ?? '',
      amountDue: taxInvoice.amountDue ?? '',
      lines: (taxInvoice.lines || []).map((l) => ({ ...l })),
    })
    setShowModal(true)
  }

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleLineChange = (index, field, value) => {
    setFormData(prev => {
      const lines = (prev.lines || []).map((line, i) =>
        i === index ? { ...line, [field]: value } : line
      )
      return { ...prev, lines }
    })
  }

  const handleAddLine = () => {
    setFormData(prev => ({
      ...prev,
      lines: [...(prev.lines || []), {
        description: '',
        quantity: 1,
        unit: '',
        unitPrice: 0,
        tax: 0,
        discount: 0,
      }]
    }))
  }

  const handleRemoveLine = (index) => {
    setFormData(prev => ({
      ...prev,
      lines: (prev.lines || []).filter((_, i) => i !== index)
    }))
  }

  // Update tax invoice
  const handleUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please login first')
        return
      }

      const payload = {
        customerName: formData.customerName || '',
        reference: formData.reference || '',
        date: formData.date || new Date().toISOString(),
        dueDate: formData.dueDate || null,
        status: formData.status || 'Pending',
        paymentMethod: formData.paymentMethod || '',
        message: formData.message || '',
        printed: Boolean(formData.printed),
        discountPercentage: parseFloat(formData.discountPercentage) || 0,
        exclusive: parseFloat(formData.exclusive) || 0,
        tax: parseFloat(formData.tax) || 0,
        discount: parseFloat(formData.discount) || 0,
        total: parseFloat(formData.total) || 0,
        amountDue: parseFloat(formData.amountDue) || 0,
        lines: (formData.lines || []).map((line) => ({
          ...line,
          description: line.description || '',
          quantity: Number(line.quantity) || 1,
          unit: line.unit || '',
          unitPrice: Number(line.unitPrice) || 0,
          tax: Number(line.tax) || 0,
          discount: Number(line.discount) || 0,
          total: (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0) + (Number(line.tax) || 0),
        })),
      }

      await axios.put(`/api/invoices/${editingId}`, payload, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      toast.success('Tax invoice updated successfully!')
      setShowModal(false)
      fetchTaxInvoices()
    } catch (error) {
      console.error('Update tax invoice error:', error)
      toast.error(error.response?.data?.error || 'Failed to update tax invoice')
    } finally {
      setSaving(false)
    }
  }

  // Open delete confirmation
  const confirmDelete = (taxInvoice) => {
    setDeletingRecord(taxInvoice)
    setShowDeleteModal(true)
  }

  // Delete tax invoice
  const handleDelete = async () => {
    if (!deletingRecord) return

    setDeleting(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please login first')
        return
      }

      await axios.delete(`/api/invoices/${deletingRecord.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      toast.success('Tax invoice deleted successfully!')
      setShowDeleteModal(false)
      setDeletingRecord(null)
      fetchTaxInvoices()
    } catch (error) {
      console.error('Delete tax invoice error:', error)
      toast.error(error.response?.data?.error || 'Failed to delete tax invoice')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <div className="flex-1 flex flex-col min-h-screen">
        <Navbar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <main className={`flex-1 transition-all duration-300 overflow-y-auto ${isSidebarOpen ? 'md:ml-0' : 'md:ml-0'}`}>
         <div className='h-[91vh] overflow-y-scroll p-6'>
          {/* Page Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-medium text-gray-900">Tax Invoices History</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-emerald-600">Dashboard</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Tax Invoices</span>
            </div>

          </div>

          {/* Tax Invoices Table */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* Table Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Tax Invoices History</h3>
              <div className="flex items-center gap-3">
                {/* Search Bar */}
                <div className="border border-gray-300 rounded-lg p-2 bg-white">
                  <div className="flex items-center gap-2">
                    <div className="shrink-0">
                      <i className="ri-search-line text-gray-400 text-sm"></i>
                    </div>
                    <input
                      type="text"
                      placeholder="Search tax invoices..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value)
                        setCurrentPage(1) // Reset to first page when searching
                      }}
                      className="w-72 bg-transparent border-none outline-none text-gray-700 placeholder-gray-400 text-sm"
                    />
                    {searchTerm && (
                      <button
                        onClick={() => {
                          setSearchTerm('')
                          setCurrentPage(1)
                        }}
                        className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <i className="ri-close-line text-sm"></i>
                      </button>
                    )}
                  </div>
                </div>
                <Link
                  href="/pages/pos"
                  className="px-4 py-2.5 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium"
                >
                  <i className="ri-add-line mr-1"></i>
                  Add Tax Invoice
                </Link>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              {loading ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
                </div>
              ) : filteredTaxInvoices.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500">No tax invoices found</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Reference</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Items</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Total</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Printed</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Transaction Type</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentTaxInvoices.map((taxInvoice) => {
                      const avatarColors = getAvatarColors(taxInvoice.customerName || '');
                      return (
                        <tr key={taxInvoice.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className={`w-10 h-10 ${avatarColors.bg} rounded-full flex items-center justify-center`}>
                              <span className={`text-sm font-medium ${avatarColors.text}`}>
                                {(taxInvoice.customerName || '').split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase()}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-medium">{taxInvoice.customerName}</td>
                          <td className="py-3 px-4 text-gray-900">{taxInvoice.reference}</td>
                          <td className="py-3 px-4 text-gray-600">
                            {taxInvoice.date ? new Date(taxInvoice.date).toLocaleDateString() : '-'}
                          </td>
                          <td
                            className="py-3 px-4 relative"
                            onMouseEnter={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect()
                              setHoverLine({
                                x: Math.min(rect.left, window.innerWidth - 340),
                                y: rect.top + rect.height + 8,
                                lines: taxInvoice.lines || [],
                                count: (taxInvoice.lines || []).length,
                              })
                            }}
                            onMouseLeave={() => setHoverLine(null)}
                          >
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                              {(taxInvoice.lines || []).length}
                              <i className="ri-information-line ml-1 text-emerald-500"></i>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-medium">{taxInvoice.total > 0 ? `R${(taxInvoice.total || 0).toFixed(2)}` : 'NAN'}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              taxInvoice.printed
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {taxInvoice.printed ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Tax Invoice
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => openEditModal(taxInvoice)}
                                className="p-2 rounded-md hover:bg-blue-100 text-blue-600 transition-colors"
                                title="Edit tax invoice"
                              >
                                <i className="ri-pencil-line"></i>
                              </button>
                              <button
                                onClick={() => confirmDelete(taxInvoice)}
                                className="p-2 rounded-md hover:bg-red-100 text-red-600 transition-colors"
                                title="Delete tax invoice"
                              >
                                <i className="ri-delete-bin-line"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-6">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredTaxInvoices.length)} of {filteredTaxInvoices.length} tax invoices{searchTerm && ` (filtered from ${taxInvoices.length} total)`}
              </div>
              <div className="flex items-center flex-wrap justify-center gap-1">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-2.5 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                  title="Previous"
                >
                  <i className="ri-arrow-left-s-line text-base"></i>
                </button>

                {getPageNumbers(currentPage, totalPages).map((page, idx) =>
                  page === '...' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1 text-sm text-gray-400 select-none"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`min-w-[34px] px-3 py-1.5 text-sm border rounded-md transition-colors ${
                        currentPage === page
                          ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-2.5 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                  title="Next"
                >
                  <i className="ri-arrow-right-s-line text-base"></i>
                </button>
              </div>
            </div>
          </div>
          </div>
        </main>
      </div>

      {/* Item Details Tooltip */}
      {hoverLine && (
        <div
          className="fixed z-70 w-80 bg-white border border-gray-200 rounded-lg shadow-2xl p-4"
          style={{ left: hoverLine.x, top: hoverLine.y }}
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-gray-900 uppercase tracking-wide">Item Details</p>
            <span className="text-xs text-gray-500">{hoverLine.count} item(s)</span>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {hoverLine.lines.map((line, i) => {
              const meta = itemsMap[String(line.itemId)] || {}
              return (
                <div key={i} className="border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate pr-2">{meta.name || line.description || 'Item'}</p>
                    <span className="text-xs text-gray-600 shrink-0">x{line.quantity || 0}</span>
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-xs text-gray-500 truncate pr-2">
                      {meta.code ? `Code: ${meta.code}` : ''}
                      {line.unit ? `${meta.code ? ' · ' : ''}Unit: ${line.unit}` : ''}
                    </span>
                    <span className="text-xs font-medium text-gray-700 shrink-0">{(Number(line.unitPrice) || 0) > 0 ? `R${(Number(line.unitPrice) || 0).toFixed(2)}` : 'NAN'}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Edit Tax Invoice Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-gray-900">Edit Tax Invoice</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                <input
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => handleFormChange('customerName', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  placeholder="Enter customer name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reference</label>
                  <input
                    type="text"
                    value={formData.reference}
                    onChange={(e) => handleFormChange('reference', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="Enter reference"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleFormChange('date', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => handleFormChange('dueDate', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleFormChange('status', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors bg-white"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                    <option value="Overdue">Overdue</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => handleFormChange('paymentMethod', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors bg-white"
                >
                  <option value="">None</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="credit">Credit</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Exclusive</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.exclusive}
                    onChange={(e) => handleFormChange('exclusive', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tax</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.tax}
                    onChange={(e) => handleFormChange('tax', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.discountPercentage}
                    onChange={(e) => handleFormChange('discountPercentage', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.discount}
                    onChange={(e) => handleFormChange('discount', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.total}
                    onChange={(e) => handleFormChange('total', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount Due</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amountDue}
                    onChange={(e) => handleFormChange('amountDue', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Line Items</label>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="px-3 py-1.5 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600 transition-colors"
                  >
                    <i className="ri-add-line mr-1"></i>
                    Add Line
                  </button>
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">#</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Description</th>
                          <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700">Qty</th>
                          <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700">Unit</th>
                          <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700">Price</th>
                          <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700">Tax</th>
                          <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700">Total</th>
                          <th className="px-3 py-2"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {formData.lines.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="px-3 py-4 text-center text-sm text-gray-500">
                              No line items
                            </td>
                          </tr>
                        ) : (
                          formData.lines.map((line, idx) => (
                            <tr key={idx}>
                              <td className="px-3 py-2 text-xs text-gray-500">{idx + 1}</td>
                              <td className="px-3 py-2">
                                <input
                                  type="text"
                                  value={line.description}
                                  onChange={(e) => handleLineChange(idx, 'description', e.target.value)}
                                  className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                  placeholder="Item description"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  type="number"
                                  min="0"
                                  value={line.quantity}
                                  onChange={(e) => handleLineChange(idx, 'quantity', e.target.value)}
                                  className="w-16 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-center focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  type="text"
                                  value={line.unit}
                                  onChange={(e) => handleLineChange(idx, 'unit', e.target.value)}
                                  className="w-16 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-center focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={line.unitPrice}
                                  onChange={(e) => handleLineChange(idx, 'unitPrice', e.target.value)}
                                  className="w-20 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-right focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                />
                              </td>
                              <td className="px-3 py-2">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={line.tax}
                                  onChange={(e) => handleLineChange(idx, 'tax', e.target.value)}
                                  className="w-20 px-2 py-1.5 border border-gray-300 rounded-md text-xs text-right focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                />
                              </td>
                              <td className="px-3 py-2 text-right text-xs font-medium text-gray-900">
                                {(Number(line.quantity || 0) * Number(line.unitPrice || 0) + Number(line.tax || 0)).toFixed(2)}
                              </td>
                              <td className="px-3 py-2">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveLine(idx)}
                                  className="p-1 rounded-md hover:bg-red-100 text-red-600 transition-colors"
                                  title="Remove line"
                                >
                                  <i className="ri-delete-bin-line text-sm"></i>
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => handleFormChange('message', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors resize-none"
                  placeholder="Enter any additional notes or messages"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.printed}
                  onChange={(e) => handleFormChange('printed', e.target.checked)}
                  className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-sm text-gray-700">Printed</label>
              </div>
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-emerald-500 text-white text-sm rounded-md hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {saving ? (
                    <>
                      <i className="ri-loader-4-line animate-spin mr-2"></i>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="ri-save-line mr-2"></i>
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Tax Invoice Confirmation Modal */}
      {showDeleteModal && deletingRecord && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Delete Tax Invoice</h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
              <p className="text-gray-600 text-sm">
                Are you sure you want to delete this tax invoice for{' '}
                <span className="font-semibold text-gray-900">{deletingRecord.customerName || deletingRecord.reference || 'this record'}</span>?
                This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-6 py-2 bg-red-500 text-white text-sm rounded-md hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {deleting ? (
                    <>
                      <i className="ri-loader-4-line animate-spin mr-2"></i>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="ri-delete-bin-line mr-2"></i>
                      Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}