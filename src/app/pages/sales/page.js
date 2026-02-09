'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function Sales() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const itemsPerPage = 10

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

  // Fetch Sage sales on component mount
  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true)
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          console.log('No auth token found')
          toast.error('Please login to view sales')
          return
        }

        const activeCompanyID = localStorage.getItem('activeCompanyID')
        if (!activeCompanyID) {
          console.log('No active company selected')
          toast.error('Please select a company first')
          setSales([])
          setLoading(false)
          return
        }

        const response = await axios.get(`/api/sage/sales?companyId=${activeCompanyID}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        console.log('Sales data:', response.data)
        
        // Handle different response formats from Sage API
        let salesData = []
        if (response.data && Array.isArray(response.data)) {
          salesData = response.data
        } else if (response.data && response.data.Results && Array.isArray(response.data.Results)) {
          salesData = response.data.Results
        }

        // Map Sage sales data to our format
        const mappedSales = salesData.map((sale) => ({
          id: sale.ID || sale.Id || '',
          customerName: sale.CustomerName || '',
          documentNumber: sale.DocumentNumber || '',
          reference: sale.Reference || '',
          date: sale.Date ? new Date(sale.Date).toLocaleDateString() : '',
          total: sale.Total || 0.00,
          amountDue: sale.AmountDue || 0.00,
          printed: sale.Printed || false,
          transactionType: 'Sale',
          status: sale.Status || 'Pending'
        }))

        setSales(mappedSales)
      } catch (error) {
        console.error('Error fetching sales:', error)
        if (error.response?.status === 400) {
          toast.error('Please configure your Sage credentials in account settings')
        } else if (error.response?.status === 403) {
          toast.error('Invalid Sage credentials. Please update in account settings')
        } else {
          toast.error('Failed to load sales')
        }
        // Set empty array on error
        setSales([])
      } finally {
        setLoading(false)
      }
    }

    fetchSales()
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

  // Filter sales based on search term
  const filteredSales = sales.filter(sale =>
    sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.transactionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.status.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Calculate pagination
  const totalPages = Math.ceil(filteredSales.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentSales = filteredSales.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    setCurrentPage(page)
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
            <h1 className="text-2xl font-medium text-gray-900">Sales History</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-emerald-600">Dashboard</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Sales</span>
            </div>

          </div>

          {/* Sales Table */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* Table Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Sales History {loading ? '(Loading...)' : `(${filteredSales.length})`}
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
                      placeholder="Search sales..."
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
                <button className="px-4 py-2.5 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium">
                  Add Sale
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Document Number</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Reference</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Total</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount Due</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Printed</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Transaction Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="11" className="text-center py-8">
                        <div className="flex flex-col items-center justify-center">
                          <i className="ri-loader-4-line animate-spin text-4xl text-emerald-600 mb-2"></i>
                          <p className="text-gray-600">Loading sales...</p>
                        </div>
                      </td>
                    </tr>
                  ) : currentSales.length === 0 ? (
                    <tr>
                      <td colSpan="11" className="text-center py-8">
                        <div className="flex flex-col items-center justify-center">
                          <i className="ri-receipt-line text-4xl text-gray-400 mb-2"></i>
                          <p className="text-gray-600">No sales found</p>
                          {searchTerm && (
                            <p className="text-sm text-gray-500 mt-1">Try adjusting your search</p>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentSales.map((sale) => {
                      const avatarColors = getAvatarColors(sale.customerName);
                      return (
                        <tr key={sale.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className={`w-10 h-10 ${avatarColors.bg} rounded-full flex items-center justify-center`}>
                              <span className={`text-sm font-medium ${avatarColors.text}`}>
                                {sale.customerName.split(' ').map(word => word[0]).join('').slice(0, 2)}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-900 font-medium">{sale.id}</td>
                          <td className="py-3 px-4 text-gray-900 font-medium">{sale.customerName}</td>
                          <td className="py-3 px-4 text-gray-900">{sale.documentNumber}</td>
                          <td className="py-3 px-4 text-gray-900">{sale.reference}</td>
                          <td className="py-3 px-4 text-gray-600">{sale.date}</td>
                          <td className="py-3 px-4 text-gray-900 font-medium">${sale.total.toFixed(2)}</td>
                          <td className="py-3 px-4 text-gray-900">${sale.amountDue.toFixed(2)}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              sale.printed
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {sale.printed ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {sale.transactionType}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              sale.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : sale.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-orange-100 text-orange-800'
                            }`}>
                              {sale.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredSales.length)} of {filteredSales.length} sales{searchTerm && ` (filtered from ${sales.length} total)`}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 text-sm border rounded-md ${
                      currentPage === page
                        ? 'bg-emerald-500 text-white border-emerald-500'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
          </div>
        </main>
      </div>
    </div>
  )
}