'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'

export default function Items() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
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

  // Sample items data
  const items = [
    { id: 'I001', code: 'LAPTOP-001', description: 'Dell Inspiron 15 Laptop', category: 'Electronics', price: 899.99, stock: 25, status: 'Active' },
    { id: 'I002', code: 'MOUSE-001', description: 'Wireless Optical Mouse', category: 'Accessories', price: 29.99, stock: 150, status: 'Active' },
    { id: 'I003', code: 'KEYBOARD-001', description: 'Mechanical Gaming Keyboard', category: 'Accessories', price: 129.99, stock: 45, status: 'Active' },
    { id: 'I004', code: 'MONITOR-001', description: '27" 4K UHD Monitor', category: 'Electronics', price: 349.99, stock: 12, status: 'Active' },
    { id: 'I005', code: 'CHAIR-001', description: 'Ergonomic Office Chair', category: 'Furniture', price: 299.99, stock: 8, status: 'Active' },
    { id: 'I006', code: 'PRINTER-001', description: 'All-in-One Laser Printer', category: 'Electronics', price: 199.99, stock: 0, status: 'Out of Stock' },
    { id: 'I007', code: 'PAPER-001', description: 'A4 Copy Paper (500 sheets)', category: 'Stationery', price: 9.99, stock: 200, status: 'Active' },
    { id: 'I008', code: 'PEN-001', description: 'Premium Ballpoint Pens (12-pack)', category: 'Stationery', price: 4.99, stock: 300, status: 'Active' },
    { id: 'I009', code: 'COFFEE-001', description: 'Premium Coffee Beans (1kg)', category: 'Food & Beverage', price: 24.99, stock: 75, status: 'Active' },
    { id: 'I010', code: 'WATER-001', description: 'Bottled Mineral Water (24-pack)', category: 'Food & Beverage', price: 8.99, stock: 120, status: 'Active' },
    { id: 'I011', code: 'CABLE-001', description: 'HDMI Cable (2m)', category: 'Accessories', price: 14.99, stock: 85, status: 'Active' },
    { id: 'I012', code: 'SPEAKER-001', description: 'Bluetooth Portable Speaker', category: 'Electronics', price: 79.99, stock: 0, status: 'Discontinued' },
    { id: 'I013', code: 'DESK-001', description: 'Adjustable Standing Desk', category: 'Furniture', price: 449.99, stock: 5, status: 'Active' },
    { id: 'I014', code: 'HEADSET-001', description: 'Wireless Headphones', category: 'Electronics', price: 159.99, stock: 30, status: 'Active' },
    { id: 'I015', code: 'CALCULATOR-001', description: 'Scientific Calculator', category: 'Stationery', price: 39.99, stock: 60, status: 'Active' },
  ]

  // Filter items based on search term
  const filteredItems = items.filter(item =>
    item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.status.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Calculate pagination
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentItems = filteredItems.slice(startIndex, endIndex)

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
            <h1 className="text-2xl font-medium text-gray-900">Items Overview</h1>

            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-emerald-600">Dashboard</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Items</span>
            </div>
            
          </div>

          {/* Items Table */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* Table Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Items</h3>
              <div className="flex items-center gap-3">
                {/* Search Bar */}
                <div className="border border-gray-300 rounded-lg p-2 bg-white">
                  <div className="flex items-center gap-2">
                    <div className="shrink-0">
                      <i className="ri-search-line text-gray-400 text-sm"></i>
                    </div>
                    <input
                      type="text"
                      placeholder="Search items..."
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
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Item ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Code</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Description</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Price</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Stock</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map((item, index) => (
                    <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900 font-medium">{item.id}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">{item.code}</td>
                      <td className="py-3 px-4 text-gray-900">{item.description}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900 font-medium">${item.price.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-900">
                        <span className={`font-medium ${item.stock === 0 ? 'text-red-600' : item.stock < 10 ? 'text-orange-600' : 'text-green-600'}`}>
                          {item.stock}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.status === 'Out of Stock'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredItems.length)} of {filteredItems.length} items{searchTerm && ` (filtered from ${items.length} total)`}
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