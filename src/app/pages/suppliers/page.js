'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'

export default function Suppliers() {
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

  // Sample supplier data
  const suppliers = [
    { id: 'S001', name: 'Global Supply Co', category: 'Wholesale', contactName: 'John Smith', mobile: '+1-555-0201', email: 'john@globalsupply.com', balance: 12500.00, creditLimit: 25000.00, status: 'Active' },
    { id: 'S002', name: 'Tech Components Inc', category: 'Electronics', contactName: 'Sarah Johnson', mobile: '+1-555-0202', email: 'sarah@techcomp.com', balance: 8750.50, creditLimit: 15000.00, status: 'Active' },
    { id: 'S003', name: 'Industrial Parts Ltd', category: 'Manufacturing', contactName: 'Mike Davis', mobile: '+1-555-0203', email: 'mike@industrialparts.com', balance: 0.00, creditLimit: 30000.00, status: 'Active' },
    { id: 'S004', name: 'Office Supplies Pro', category: 'Stationery', contactName: 'Emma Wilson', mobile: '+1-555-0204', email: 'emma@officesupplies.com', balance: 3200.75, creditLimit: 10000.00, status: 'Active' },
    { id: 'S005', name: 'Food Distributors', category: 'Food & Beverage', contactName: 'David Brown', mobile: '+1-555-0205', email: 'david@fooddistr.com', balance: 5600.25, creditLimit: 20000.00, status: 'Active' },
    { id: 'S006', name: 'Packaging Solutions', category: 'Packaging', contactName: 'Lisa Chen', mobile: '+1-555-0206', email: 'lisa@packaging.com', balance: 18900.00, creditLimit: 25000.00, status: 'Inactive' },
    { id: 'S007', name: 'Construction Materials', category: 'Building', contactName: 'Tom Anderson', mobile: '+1-555-0207', email: 'tom@constmaterials.com', balance: 45200.90, creditLimit: 50000.00, status: 'Active' },
    { id: 'S008', name: 'Fashion Fabrics', category: 'Textiles', contactName: 'Maria Garcia', mobile: '+1-555-0208', email: 'maria@fashionfabrics.com', balance: 7800.00, creditLimit: 15000.00, status: 'Active' },
    { id: 'S009', name: 'Auto Parts Warehouse', category: 'Automotive', contactName: 'Robert Lee', mobile: '+1-555-0209', email: 'robert@autopartswh.com', balance: 0.00, creditLimit: 35000.00, status: 'Active' },
    { id: 'S010', name: 'Medical Supplies Co', category: 'Healthcare', contactName: 'Anna Taylor', mobile: '+1-555-0210', email: 'anna@medicalsup.com', balance: 12400.75, creditLimit: 20000.00, status: 'Active' },
    { id: 'S011', name: 'Chemical Distributors', category: 'Chemicals', contactName: 'Dr. James Wilson', mobile: '+1-555-0211', email: 'james@chemdistr.com', balance: 25600.00, creditLimit: 40000.00, status: 'Active' },
    { id: 'S012', name: 'Educational Resources', category: 'Education', contactName: 'Prof. Susan Miller', mobile: '+1-555-0212', email: 'susan@eduresources.com', balance: 3200.50, creditLimit: 15000.00, status: 'Active' },
  ]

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
              <h3 className="text-lg font-semibold text-gray-900">Suppliers</h3>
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
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Supplier</th>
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
                  {currentSuppliers.map((supplier, index) => {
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
                      <td className="py-3 px-4 text-gray-900 font-medium">{supplier.id}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">{supplier.name}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {supplier.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">{supplier.contactName}</td>
                      <td className="py-3 px-4 text-gray-600">{supplier.mobile}</td>
                      <td className="py-3 px-4 text-gray-600">{supplier.email}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">R{supplier.balance.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-900">R{supplier.creditLimit.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          supplier.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {supplier.status}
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
                Showing {startIndex + 1} to {Math.min(endIndex, filteredSuppliers.length)} of {filteredSuppliers.length} suppliers{searchTerm && ` (filtered from ${suppliers.length} total)`}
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