'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function Orders() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [orders, setOrders] = useState([])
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

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  // Fetch orders
  const fetchOrders = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        console.log('No auth token found')
        toast.error('Please login to view orders')
        return
      }

      const response = await axios.get('/api/orders', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const ordersData = response.data?.orders || []

      // Map orders data to display format
      const mappedOrders = ordersData.map((order) => ({
        id: order._id || '',
        supplierName: order.supplierName || '',
        documentNumber: order.documentNumber || '',
        reference: order.reference || '',
        date: order.date ? new Date(order.date).toLocaleDateString() : '',
        total: order.total || 0.00,
        amountDue: order.amountDue || 0.00,
        printed: order.printed || false,
        transactionType: 'Purchase Order',
        status: order.status || 'Pending',
        paymentMethod: order.paymentMethod || '',
        message: order.message || '',
        discountPercentage: order.discountPercentage || 0,
        exclusive: order.exclusive || 0,
        tax: order.tax || 0,
        discount: order.discount || 0,
        dateISO: order.date || null,
        deliveryDate: order.deliveryDate || null,
        lines: order.lines || [],
      }))

      setOrders(mappedOrders)
    } catch (error) {
      console.error('Error fetching orders:', error)
      toast.error('Failed to load orders')
      // Set empty array on error
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch orders on component mount
  useEffect(() => {
    fetchOrders()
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

  // Check if an order's line items match the search term (by item name or code)
  const matchesItemSearch = (order) => {
    const q = searchTerm.toLowerCase()
    return (order.lines || []).some((line) => {
      const meta = itemsMap[String(line.itemId)] || {}
      return (meta.name || line.description || '').toLowerCase().includes(q) ||
        (meta.code || '').toLowerCase().includes(q)
    })
  }

  // Filter orders based on search term
  const filteredOrders = orders.filter(order =>
    order.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.transactionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
    matchesItemSearch(order)
  )

  // Calculate pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentOrders = filteredOrders.slice(startIndex, endIndex)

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

  // Open "Edit Order" modal with existing data
  const openEditModal = (order) => {
    setEditingId(order.id)
    setFormData({
      supplierName: order.supplierName || '',
      reference: order.reference || '',
      date: order.dateISO ? new Date(order.dateISO).toISOString().slice(0, 10) : '',
      deliveryDate: order.deliveryDate ? new Date(order.deliveryDate).toISOString().slice(0, 10) : '',
      status: order.status || 'Pending',
      message: order.message || '',
      printed: order.printed || false,
      discountPercentage: order.discountPercentage ?? '',
      exclusive: order.exclusive ?? '',
      tax: order.tax ?? '',
      discount: order.discount ?? '',
      total: order.total ?? '',
      amountDue: order.amountDue ?? '',
      lines: (order.lines || []).map((l) => ({ ...l })),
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

  // Update order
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
        supplierName: formData.supplierName || '',
        reference: formData.reference || '',
        date: formData.date || new Date().toISOString(),
        deliveryDate: formData.deliveryDate || null,
        status: formData.status || 'Pending',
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

      await axios.put(`/api/orders/${editingId}`, payload, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      toast.success('Order updated successfully!')
      setShowModal(false)
      fetchOrders()
    } catch (error) {
      console.error('Update order error:', error)
      toast.error(error.response?.data?.error || 'Failed to update order')
    } finally {
      setSaving(false)
    }
  }

  // Open delete confirmation
  const confirmDelete = (order) => {
    setDeletingRecord(order)
    setShowDeleteModal(true)
  }

  // Delete order
  const handleDelete = async () => {
    if (!deletingRecord) return

    setDeleting(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please login first')
        return
      }

      await axios.delete(`/api/orders/${deletingRecord.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      toast.success('Order deleted successfully!')
      setShowDeleteModal(false)
      setDeletingRecord(null)
      fetchOrders()
    } catch (error) {
      console.error('Delete order error:', error)
      toast.error(error.response?.data?.error || 'Failed to delete order')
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
            <h1 className="text-2xl font-medium text-gray-900">Orders History</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-emerald-600">Dashboard</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Orders</span>
            </div>

          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* Table Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Orders History {loading ? '(Loading...)' : `(${filteredOrders.length})`}
              </h3>
              <div className="flex items-center gap-3">
                {/* Search Bar */}
                <div className="border border-gray-300 rounded-lg p-2 bg-white">
                  <div className="flex items-center gap-2">
                    <div className="shrink-0">
                      <i className="ri-search-line text-gray-400 text-sm"></i>
                    </div>
                    <input
                      type="text"
                      placeholder="Search orders..."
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
                  Add Order
                </Link>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Supplier</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Supplier Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Reference</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Items</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Total</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Printed</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Transaction Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="10" className="text-center py-8">
                        <div className="flex flex-col items-center justify-center">
                          <i className="ri-loader-4-line animate-spin text-4xl text-emerald-600 mb-2"></i>
                          <p className="text-gray-600">Loading orders...</p>
                        </div>
                      </td>
                    </tr>
                  ) : currentOrders.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="text-center py-8">
                        <div className="flex flex-col items-center justify-center">
                          <i className="ri-file-list-line text-4xl text-gray-400 mb-2"></i>
                          <p className="text-gray-600">No orders found</p>
                          {searchTerm && (
                            <p className="text-sm text-gray-500 mt-1">Try adjusting your search</p>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentOrders.map((order) => {
                      const avatarColors = getAvatarColors(order.supplierName);
                      return (
                        <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className={`w-10 h-10 ${avatarColors.bg} rounded-full flex items-center justify-center`}>
                              <span className={`text-sm font-medium ${avatarColors.text}`}>
                                {order.supplierName.split(' ').map(word => word[0]).join('').slice(0, 2)}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-medium">{order.supplierName}</td>
                          <td className="py-3 px-4 text-gray-900">{order.reference}</td>
                          <td className="py-3 px-4 text-gray-600">{order.date}</td>
                          <td
                            className="py-3 px-4 relative"
                            onMouseEnter={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect()
                              setHoverLine({
                                x: Math.min(rect.left, window.innerWidth - 340),
                                y: rect.top + rect.height + 8,
                                lines: order.lines || [],
                                count: (order.lines || []).length,
                              })
                            }}
                            onMouseLeave={() => setHoverLine(null)}
                          >
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                              {(order.lines || []).length}
                              <i className="ri-information-line ml-1 text-emerald-500"></i>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-medium">{order.total > 0 ? `$${order.total.toFixed(2)}` : 'NAN'}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              order.printed
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {order.printed ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                              {order.transactionType}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              order.status === 'Received'
                                ? 'bg-emerald-100 text-emerald-800'
                                : order.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-orange-100 text-orange-800'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => openEditModal(order)}
                                className="p-2 rounded-md hover:bg-blue-100 text-blue-600 transition-colors"
                                title="Edit order"
                              >
                                <i className="ri-pencil-line"></i>
                              </button>
                              <button
                                onClick={() => confirmDelete(order)}
                                className="p-2 rounded-md hover:bg-red-100 text-red-600 transition-colors"
                                title="Delete order"
                              >
                                <i className="ri-delete-bin-line"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-6">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders{searchTerm && ` (filtered from ${orders.length} total)`}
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

      {/* Edit Order Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-gray-900">Edit Order</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name</label>
                <input
                  type="text"
                  value={formData.supplierName}
                  onChange={(e) => handleFormChange('supplierName', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  placeholder="Enter supplier name"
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleFormChange('status', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors bg-white"
                  >
                    <option value="Received">Received</option>
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date</label>
                  <input
                    type="date"
                    value={formData.deliveryDate}
                    onChange={(e) => handleFormChange('deliveryDate', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  />
                </div>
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

      {/* Delete Order Confirmation Modal */}
      {showDeleteModal && deletingRecord && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Delete Order</h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
              <p className="text-gray-600 text-sm">
                Are you sure you want to delete this order for{' '}
                <span className="font-semibold text-gray-900">{deletingRecord.supplierName || deletingRecord.reference || 'this record'}</span>?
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