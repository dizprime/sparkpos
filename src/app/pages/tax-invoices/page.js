'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'

export default function TaxInvoices() {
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

  // Sample tax invoices data
  const taxInvoices = [
    { id: 'TAX001', customerName: 'ABC Corporation', documentNumber: 'TI-2025-001', reference: 'Monthly Services', date: '2025-10-25', total: 2500.00, amountDue: 0.00, printed: true, transactionType: 'Tax Invoice', status: 'Paid' },
    { id: 'TAX002', customerName: 'XYZ Industries', documentNumber: 'TI-2025-002', reference: 'Equipment Rental', date: '2025-10-24', total: 1800.50, amountDue: 1800.50, printed: false, transactionType: 'Tax Invoice', status: 'Pending' },
    { id: 'TAX003', customerName: 'Tech Solutions Ltd', documentNumber: 'TI-2025-003', reference: 'Software License', date: '2025-10-23', total: 3200.00, amountDue: 0.00, printed: true, transactionType: 'Tax Invoice', status: 'Paid' },
    { id: 'TAX004', customerName: 'Global Traders', documentNumber: 'TI-2025-004', reference: 'Import Services', date: '2025-10-22', total: 4500.75, amountDue: 2250.38, printed: true, transactionType: 'Tax Invoice', status: 'Partial' },
    { id: 'TAX005', customerName: 'Retail Plus', documentNumber: 'TI-2025-005', reference: 'Store Supplies', date: '2025-10-21', total: 1200.25, amountDue: 1200.25, printed: false, transactionType: 'Tax Invoice', status: 'Pending' },
    { id: 'TAX006', customerName: 'Service Pro', documentNumber: 'TI-2025-006', reference: 'Maintenance Contract', date: '2025-10-20', total: 3200.00, amountDue: 0.00, printed: true, transactionType: 'Tax Invoice', status: 'Paid' },
    { id: 'TAX007', customerName: 'Build Masters', documentNumber: 'TI-2025-007', reference: 'Construction Materials', date: '2025-10-19', total: 6800.90, amountDue: 6800.90, printed: false, transactionType: 'Tax Invoice', status: 'Pending' },
    { id: 'TAX008', customerName: 'Food Express', documentNumber: 'TI-2025-008', reference: 'Catering Services', date: '2025-10-18', total: 950.00, amountDue: 0.00, printed: true, transactionType: 'Tax Invoice', status: 'Paid' },
    { id: 'TAX009', customerName: 'Auto Parts Inc', documentNumber: 'TI-2025-009', reference: 'Parts Supply', date: '2025-10-17', total: 2100.00, amountDue: 2100.00, printed: true, transactionType: 'Tax Invoice', status: 'Pending' },
    { id: 'TAX010', customerName: 'Fashion Hub', documentNumber: 'TI-2025-010', reference: 'Fashion Collection', date: '2025-10-16', total: 4100.75, amountDue: 0.00, printed: false, transactionType: 'Tax Invoice', status: 'Paid' },
    { id: 'TAX011', customerName: 'Health Care Plus', documentNumber: 'TI-2025-011', reference: 'Medical Equipment', date: '2025-10-15', total: 1500.00, amountDue: 750.00, printed: true, transactionType: 'Tax Invoice', status: 'Partial' },
    { id: 'TAX012', customerName: 'EduTech Solutions', documentNumber: 'TI-2025-012', reference: 'Educational Software', date: '2025-10-14', total: 2800.50, amountDue: 2800.50, printed: false, transactionType: 'Tax Invoice', status: 'Pending' },
  ]

  // Filter tax invoices based on search term
  const filteredTaxInvoices = taxInvoices.filter(taxInvoice =>
    taxInvoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    taxInvoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    taxInvoice.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    taxInvoice.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    taxInvoice.transactionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    taxInvoice.status.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Calculate pagination
  const totalPages = Math.ceil(filteredTaxInvoices.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentTaxInvoices = filteredTaxInvoices.slice(startIndex, endIndex)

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
                <button className="px-4 py-2.5 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium">
                  Add Tax Invoice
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
                  {currentTaxInvoices.map((taxInvoice, index) => {
                    const avatarColors = getAvatarColors(taxInvoice.customerName);
                    return (
                    <tr key={taxInvoice.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className={`w-10 h-10 ${avatarColors.bg} rounded-full flex items-center justify-center`}>
                          <span className={`text-sm font-medium ${avatarColors.text}`}>
                            {taxInvoice.customerName.split(' ').map(word => word[0]).join('').slice(0, 2)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-900 font-medium">{taxInvoice.id}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">{taxInvoice.customerName}</td>
                      <td className="py-3 px-4 text-gray-900">{taxInvoice.documentNumber}</td>
                      <td className="py-3 px-4 text-gray-900">{taxInvoice.reference}</td>
                      <td className="py-3 px-4 text-gray-600">{taxInvoice.date}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">${taxInvoice.total.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-900">${taxInvoice.amountDue.toFixed(2)}</td>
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
                          {taxInvoice.transactionType}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          taxInvoice.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : taxInvoice.status === 'Pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-orange-100 text-orange-800'
                        }`}>
                          {taxInvoice.status}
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
                Showing {startIndex + 1} to {Math.min(endIndex, filteredTaxInvoices.length)} of {filteredTaxInvoices.length} tax invoices{searchTerm && ` (filtered from ${taxInvoices.length} total)`}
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