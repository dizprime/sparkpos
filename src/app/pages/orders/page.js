'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'

export default function Orders() {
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

  // Sample orders data
  const orders = [
    { id: 'ORD001', supplierName: 'Global Supply Co', documentNumber: 'PO-2025-001', reference: 'Monthly Supplies', date: '2025-10-25', total: 12500.00, amountDue: 0.00, printed: true, transactionType: 'Purchase Order', status: 'Received' },
    { id: 'ORD002', supplierName: 'Tech Components Inc', documentNumber: 'PO-2025-002', reference: 'Electronic Parts', date: '2025-10-24', total: 8750.50, amountDue: 8750.50, printed: false, transactionType: 'Purchase Order', status: 'Pending' },
    { id: 'ORD003', supplierName: 'Industrial Parts Ltd', documentNumber: 'PO-2025-003', reference: 'Machinery Components', date: '2025-10-23', total: 32000.00, amountDue: 0.00, printed: true, transactionType: 'Purchase Order', status: 'Received' },
    { id: 'ORD004', supplierName: 'Office Supplies Pro', documentNumber: 'PO-2025-004', reference: 'Stationery Bulk Order', date: '2025-10-22', total: 3200.75, amountDue: 1600.38, printed: true, transactionType: 'Purchase Order', status: 'Partial' },
    { id: 'ORD005', supplierName: 'Food Distributors', documentNumber: 'PO-2025-005', reference: 'Restaurant Supplies', date: '2025-10-21', total: 5600.25, amountDue: 5600.25, printed: false, transactionType: 'Purchase Order', status: 'Pending' },
    { id: 'ORD006', supplierName: 'Packaging Solutions', documentNumber: 'PO-2025-006', reference: 'Packaging Materials', date: '2025-10-20', total: 18900.00, amountDue: 0.00, printed: true, transactionType: 'Purchase Order', status: 'Received' },
    { id: 'ORD007', supplierName: 'Construction Materials', documentNumber: 'PO-2025-007', reference: 'Building Supplies', date: '2025-10-19', total: 45200.90, amountDue: 45200.90, printed: false, transactionType: 'Purchase Order', status: 'Pending' },
    { id: 'ORD008', supplierName: 'Fashion Fabrics', documentNumber: 'PO-2025-008', reference: 'Textile Materials', date: '2025-10-18', total: 7800.00, amountDue: 0.00, printed: true, transactionType: 'Purchase Order', status: 'Received' },
    { id: 'ORD009', supplierName: 'Auto Parts Warehouse', documentNumber: 'PO-2025-009', reference: 'Automotive Parts', date: '2025-10-17', total: 15600.00, amountDue: 15600.00, printed: true, transactionType: 'Purchase Order', status: 'Pending' },
    { id: 'ORD010', supplierName: 'Medical Supplies Co', documentNumber: 'PO-2025-010', reference: 'Healthcare Equipment', date: '2025-10-16', total: 12400.75, amountDue: 0.00, printed: false, transactionType: 'Purchase Order', status: 'Received' },
    { id: 'ORD011', supplierName: 'Chemical Distributors', documentNumber: 'PO-2025-011', reference: 'Laboratory Chemicals', date: '2025-10-15', total: 25600.00, amountDue: 12800.00, printed: true, transactionType: 'Purchase Order', status: 'Partial' },
    { id: 'ORD012', supplierName: 'Educational Resources', documentNumber: 'PO-2025-012', reference: 'School Supplies', date: '2025-10-14', total: 3200.50, amountDue: 3200.50, printed: false, transactionType: 'Purchase Order', status: 'Pending' },
  ]

  // Filter orders based on search term
  const filteredOrders = orders.filter(order =>
    order.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.transactionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.status.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Calculate pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentOrders = filteredOrders.slice(startIndex, endIndex)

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
              <h3 className="text-lg font-semibold text-gray-900">Orders History</h3>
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
                <button className="px-4 py-2.5 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium">
                  Add Order
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Supplier</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Supplier Name</th>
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
                  {currentOrders.map((order, index) => {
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
                      <td className="py-3 px-4 text-gray-900 font-medium">{order.id}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">{order.supplierName}</td>
                      <td className="py-3 px-4 text-gray-900">{order.documentNumber}</td>
                      <td className="py-3 px-4 text-gray-900">{order.reference}</td>
                      <td className="py-3 px-4 text-gray-600">{order.date}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">${order.total.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-900">${order.amountDue.toFixed(2)}</td>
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
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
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
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders{searchTerm && ` (filtered from ${orders.length} total)`}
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