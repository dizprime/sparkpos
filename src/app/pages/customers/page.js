'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'

export default function Customers() {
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

  // Sample customer data
  const customers = [
    { id: 'C001', name: 'ABC Corporation', category: 'Corporate', contactName: 'John Smith', mobile: '+1-555-0123', email: 'john@abc.com', balance: 2500.00, creditLimit: 5000.00, status: 'Active' },
    { id: 'C002', name: 'XYZ Industries', category: 'Manufacturing', contactName: 'Sarah Johnson', mobile: '+1-555-0124', email: 'sarah@xyz.com', balance: 1800.50, creditLimit: 3000.00, status: 'Active' },
    { id: 'C003', name: 'Tech Solutions Ltd', category: 'Technology', contactName: 'Mike Davis', mobile: '+1-555-0125', email: 'mike@techsol.com', balance: 0.00, creditLimit: 10000.00, status: 'Active' },
    { id: 'C004', name: 'Global Traders', category: 'Trading', contactName: 'Emma Wilson', mobile: '+1-555-0126', email: 'emma@global.com', balance: 4500.75, creditLimit: 7500.00, status: 'Active' },
    { id: 'C005', name: 'Retail Plus', category: 'Retail', contactName: 'David Brown', mobile: '+1-555-0127', email: 'david@retailplus.com', balance: 1200.25, creditLimit: 2500.00, status: 'Active' },
    { id: 'C006', name: 'Service Pro', category: 'Services', contactName: 'Lisa Chen', mobile: '+1-555-0128', email: 'lisa@servicepro.com', balance: 3200.00, creditLimit: 4000.00, status: 'Inactive' },
    { id: 'C007', name: 'Build Masters', category: 'Construction', contactName: 'Tom Anderson', mobile: '+1-555-0129', email: 'tom@buildmasters.com', balance: 6800.90, creditLimit: 8000.00, status: 'Active' },
    { id: 'C008', name: 'Food Express', category: 'Food & Beverage', contactName: 'Maria Garcia', mobile: '+1-555-0130', email: 'maria@foodexpress.com', balance: 950.00, creditLimit: 2000.00, status: 'Active' },
    { id: 'C009', name: 'Auto Parts Inc', category: 'Automotive', contactName: 'Robert Lee', mobile: '+1-555-0131', email: 'robert@autoparts.com', balance: 0.00, creditLimit: 6000.00, status: 'Active' },
    { id: 'C010', name: 'Fashion Hub', category: 'Fashion', contactName: 'Anna Taylor', mobile: '+1-555-0132', email: 'anna@fashionhub.com', balance: 2100.75, creditLimit: 3500.00, status: 'Active' },
    { id: 'C011', name: 'Health Care Plus', category: 'Healthcare', contactName: 'Dr. James Wilson', mobile: '+1-555-0133', email: 'james@healthcare.com', balance: 1500.00, creditLimit: 5000.00, status: 'Active' },
    { id: 'C012', name: 'EduTech Solutions', category: 'Education', contactName: 'Prof. Susan Miller', mobile: '+1-555-0134', email: 'susan@edutech.com', balance: 800.50, creditLimit: 3000.00, status: 'Active' },
  ]

  // Filter customers based on search term
  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Calculate pagination
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentCustomers = filteredCustomers.slice(startIndex, endIndex)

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
            <h1 className="text-2xl font-medium text-gray-900">Customers Overview</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-emerald-600">Dashboard</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Customers</span>
            </div>
            
          </div>

          {/* Customers Table */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* Table Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Customers</h3>
              <div className="flex items-center gap-3">
                {/* Search Bar */}
                <div className="border border-gray-300 rounded-lg p-2 bg-white">
                  <div className="flex items-center gap-2">
                    <div className="shrink-0">
                      <i className="ri-search-line text-gray-400 text-sm"></i>
                    </div>
                    <input
                      type="text"
                      placeholder="Search customers..."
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
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Contact Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Mobile</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Balance</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Credit Limit</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {currentCustomers.map((customer, index) => {
                    const avatarColors = getAvatarColors(customer.name);
                    return (
                    <tr key={customer.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className={`w-10 h-10 ${avatarColors.bg} rounded-full flex items-center justify-center`}>
                          <span className={`text-sm font-medium ${avatarColors.text}`}>
                            {customer.name.split(' ').map(word => word[0]).join('').slice(0, 2)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-900 font-medium">{customer.id}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">{customer.name}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {customer.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">{customer.contactName}</td>
                      <td className="py-3 px-4 text-gray-600">{customer.mobile}</td>
                      <td className="py-3 px-4 text-gray-600">{customer.email}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">${customer.balance.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-900">${customer.creditLimit.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          customer.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {customer.status}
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
                Showing {startIndex + 1} to {Math.min(endIndex, filteredCustomers.length)} of {filteredCustomers.length} customers{searchTerm && ` (filtered from ${customers.length} total)`}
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