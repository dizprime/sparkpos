'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'

const emptyForm = {
  name: '',
  category: 'General',
  contactName: '',
  mobile: '',
  telephone: '',
  email: '',
  balance: '',
  creditLimit: '',
  active: true,
  notes: ''
}

export default function Suppliers() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const itemsPerPage = 10

  // Add/Edit modal state
  const [showModal, setShowModal] = useState(false)
  const [modalMode, setModalMode] = useState('add') // 'add' | 'edit'
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingSupplier, setDeletingSupplier] = useState(null)
  const [deleting, setDeleting] = useState(false)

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

  // Fetch suppliers
  const fetchSuppliers = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        console.log('No auth token found')
        toast.error('Please login to view suppliers')
        return
      }

      const response = await axios.get('/api/suppliers', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const suppliersData = response.data?.suppliers || []

      // Map supplier data to display format
      const mappedSuppliers = suppliersData.map((supplier) => ({
        id: supplier._id || '',
        name: supplier.name || '',
        category: supplier.category || 'General',
        contactName: supplier.contactName || '',
        mobile: supplier.mobile || '',
        telephone: supplier.telephone || '',
        email: supplier.email || '',
        balance: supplier.balance || 0.00,
        creditLimit: supplier.creditLimit || 0.00,
        active: supplier.active !== undefined ? supplier.active : true,
        status: supplier.active ? 'Active' : 'Inactive'
      }))

      setSuppliers(mappedSuppliers)
    } catch (error) {
      console.error('Error fetching suppliers:', error)
      toast.error('Failed to load suppliers')
      // Set empty array on error
      setSuppliers([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch suppliers on component mount
  useEffect(() => {
    fetchSuppliers()
  }, [])

  // Filter suppliers based on search term
  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Calculate pagination
  const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentSuppliers = filteredSuppliers.slice(startIndex, endIndex)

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

  // Open "Add Supplier" modal
  const openAddModal = () => {
    setModalMode('add')
    setEditingId(null)
    setFormData(emptyForm)
    setShowModal(true)
  }

  // Open "Edit Supplier" modal with existing data
  const openEditModal = (supplier) => {
    setModalMode('edit')
    setEditingId(supplier.id)
    setFormData({
      name: supplier.name || '',
      category: supplier.category || 'General',
      contactName: supplier.contactName || '',
      mobile: supplier.mobile || '',
      telephone: supplier.telephone || '',
      email: supplier.email || '',
      balance: supplier.balance ?? '',
      creditLimit: supplier.creditLimit ?? '',
      active: supplier.active !== undefined ? supplier.active : supplier.status === 'Active',
      notes: ''
    })
    setShowModal(true)
  }

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Save (create or update) supplier
  const handleSaveSupplier = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.name.trim()) {
      toast.error('Please enter a supplier name')
      return
    }

    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please login first')
        return
      }

      const payload = {
        name: formData.name,
        category: formData.category || 'General',
        contactName: formData.contactName || '',
        mobile: formData.mobile || '',
        telephone: formData.telephone || '',
        email: formData.email || '',
        balance: parseFloat(formData.balance) || 0,
        creditLimit: parseFloat(formData.creditLimit) || 0,
        active: Boolean(formData.active),
        notes: formData.notes || ''
      }

      const config = { headers: { 'Authorization': `Bearer ${token}` } }

      if (modalMode === 'edit') {
        await axios.put(`/api/suppliers/${editingId}`, payload, config)
        toast.success('Supplier updated successfully!')
      } else {
        await axios.post('/api/suppliers', payload, config)
        toast.success('Supplier added successfully!')
      }

      setShowModal(false)
      fetchSuppliers()
    } catch (error) {
      console.error('Save supplier error:', error)
      toast.error(error.response?.data?.error || 'Failed to save supplier')
    } finally {
      setSaving(false)
    }
  }

  // Open delete confirmation
  const confirmDeleteSupplier = (supplier) => {
    setDeletingSupplier(supplier)
    setShowDeleteModal(true)
  }

  // Delete supplier
  const handleDeleteSupplier = async () => {
    if (!deletingSupplier) return

    setDeleting(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please login first')
        return
      }

      await axios.delete(`/api/suppliers/${deletingSupplier.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      toast.success('Supplier deleted successfully!')
      setShowDeleteModal(false)
      setDeletingSupplier(null)
      fetchSuppliers()
    } catch (error) {
      console.error('Delete supplier error:', error)
      toast.error(error.response?.data?.error || 'Failed to delete supplier')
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
            <h1 className="text-2xl font-medium text-gray-900">Suppliers Overview</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-emerald-600">Dashboard</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Suppliers</span>
            </div>
            
          </div>

          {/* Suppliers Table */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* Table Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Suppliers {loading ? '(Loading...)' : `(${filteredSuppliers.length})`}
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
                      placeholder="Search suppliers..."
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
                {/* Add Supplier Button */}
                <button
                  onClick={openAddModal}
                  className="shrink-0 px-4 py-2 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium"
                >
                  <i className="ri-add-line mr-1"></i>
                  Add Supplier
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Supplier</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Contact Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Mobile</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Balance</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Credit Limit</th>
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
                          <p className="text-gray-600">Loading suppliers...</p>
                        </div>
                      </td>
                    </tr>
                  ) : currentSuppliers.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="text-center py-8">
                        <div className="flex flex-col items-center justify-center">
                          <i className="ri-user-forbid-line text-4xl text-gray-400 mb-2"></i>
                          <p className="text-gray-600">No suppliers found</p>
                          {searchTerm && (
                            <p className="text-sm text-gray-500 mt-1">Try adjusting your search</p>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentSuppliers.map((supplier) => {
                      const avatarColors = getAvatarColors(supplier.name);
                      return (
                        <tr key={supplier.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className={`w-10 h-10 ${avatarColors.bg} rounded-full flex items-center justify-center`}>
                              <span className={`text-sm font-medium ${avatarColors.text}`}>
                                {supplier.name.split(' ').map(word => word[0]).join('').slice(0, 2)}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-medium">{supplier.name}</td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {supplier.category}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-900">{supplier.contactName}</td>
                          <td className="py-3 px-4 text-gray-600">{supplier.mobile || supplier.telephone}</td>
                          <td className="py-3 px-4 text-gray-600">{supplier.email}</td>
                          <td className="py-3 px-4 text-gray-900 font-medium">${supplier.balance.toFixed(2)}</td>
                          <td className="py-3 px-4 text-gray-900">${supplier.creditLimit.toFixed(2)}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              supplier.status === 'Active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {supplier.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => openEditModal(supplier)}
                                className="p-2 rounded-md hover:bg-blue-100 text-blue-600 transition-colors"
                                title="Edit supplier"
                              >
                                <i className="ri-pencil-line"></i>
                              </button>
                              <button
                                onClick={() => confirmDeleteSupplier(supplier)}
                                className="p-2 rounded-md hover:bg-red-100 text-red-600 transition-colors"
                                title="Delete supplier"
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
                Showing {startIndex + 1} to {Math.min(endIndex, filteredSuppliers.length)} of {filteredSuppliers.length} suppliers{searchTerm && ` (filtered from ${suppliers.length} total)`}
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

      {/* Add/Edit Supplier Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <h3 className="text-lg font-semibold text-gray-900">
                {modalMode === 'edit' ? 'Edit Supplier' : 'Add Supplier'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleSaveSupplier} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  placeholder="Enter supplier name"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => handleFormChange('category', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="General"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                  <input
                    type="text"
                    value={formData.contactName}
                    onChange={(e) => handleFormChange('contactName', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="Enter contact name"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mobile</label>
                  <input
                    type="tel"
                    value={formData.mobile}
                    onChange={(e) => handleFormChange('mobile', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="Enter mobile number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telephone</label>
                  <input
                    type="tel"
                    value={formData.telephone}
                    onChange={(e) => handleFormChange('telephone', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="Enter telephone number"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  placeholder="Enter email address"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Balance</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.balance}
                    onChange={(e) => handleFormChange('balance', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Credit Limit</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.creditLimit}
                    onChange={(e) => handleFormChange('creditLimit', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => handleFormChange('notes', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors resize-none"
                  placeholder="Enter any additional notes"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => handleFormChange('active', e.target.checked)}
                  className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-sm text-gray-700">Active</label>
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
                      Save Supplier
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Supplier Confirmation Modal */}
      {showDeleteModal && deletingSupplier && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Delete Supplier</h3>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
              <p className="text-gray-600 text-sm">
                Are you sure you want to delete{' '}
                <span className="font-semibold text-gray-900">{deletingSupplier.name}</span>?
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
                  onClick={handleDeleteSupplier}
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