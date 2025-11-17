import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

function Sidebar({ isOpen, toggleSidebar }) {
  const pathname = usePathname()
  const [userData, setUserData] = useState(null)
  const menuItems = [
    // Menu Section
    { icon: 'ri-dashboard-line', text: 'Dashboard', href: '/', section: 'menu' },
    { icon: 'ri-user-line', text: 'Customers', href: '/pages/customers', section: 'menu' },
    { icon: 'ri-truck-line', text: 'Suppliers', href: '/pages/suppliers', section: 'menu' },
    { icon: 'ri-shopping-bag-line', text: 'Items', href: '/pages/items', section: 'menu' },
    
    // Transactions Section
    { icon: 'ri-shopping-cart-line', text: 'Sales', href: '/pages/sales', section: 'transactions' },
    { icon: 'ri-file-list-line', text: 'Orders', href: '/pages/orders', section: 'transactions' },
    { icon: 'ri-arrow-go-back-line', text: 'Returns', href: '/pages/returns', section: 'transactions' },
    { icon: 'ri-file-text-line', text: 'Quotes', href: '/pages/quotes', section: 'transactions' },
    { icon: 'ri-receipt-line', text: 'Tax Invoices', href: '/pages/tax-invoices', section: 'transactions' },
  ]

  // Load user data from localStorage
  useEffect(() => {
    const loadUserData = () => {
      try {
        const userDataString = localStorage.getItem('user')
        if (userDataString) {
          const parsedUserData = JSON.parse(userDataString)
          setUserData(parsedUserData)
        }
      } catch (error) {
        console.error('Error loading user data from localStorage:', error)
      }
    }

    loadUserData()
  }, [])

  // Generate initials from first and last name
  const getInitials = (firstName, lastName) => {
    const first = firstName?.[0] || ''
    const last = lastName?.[0] || ''
    return (first + last).toUpperCase() || 'U'
  }

  // Get full name
  const getFullName = (firstName, lastName) => {
    const first = firstName || ''
    const last = lastName || ''
    return (first + ' ' + last).trim() || 'User'
  }

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <div
        className={`h-screen bg-white shadow-lg transform transition-all duration-300 ease-in-out md:shadow-none overflow-hidden border-r border-gray-200 ${
          isOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 md:w-20'
        } fixed top-0 left-0 z-50 md:static md:z-auto`}
      >
        <div className="p-4">
          <div className={`flex items-center mb-7 ${isOpen ? 'justify-between' : 'justify-center'}`}>
            {isOpen ? <Image src="/logo.svg" alt="SagePOS Logo" width={160} height={40} /> : <Image src="/icon.svg" alt="SagePOS Logo" width={40} height={40} />}
            
          </div>
          <div className="space-y-6">
            {/* Menu Section */}
            <div>
              <p className={`text-sm text-gray-500 px-2 mb-3 ${isOpen ? '' : 'text-center'}`}>{isOpen ? 'MENU' : '...'}</p>
              <ul className="space-y-2">
                {menuItems.filter(item => item.section === 'menu').map((item, index) => (
                  <li key={index}>
                    <a
                      href={item.href}
                      className={`flex items-center py-2 px-3 rounded-md transition-all duration-200 ${
                        isOpen ? 'justify-start space-x-3' : 'justify-center'
                      } ${
                        pathname === item.href 
                          ? 'bg-emerald-500/20 text-emerald-700' 
                          : 'hover:bg-emerald-500/20 hover:text-emerald-700'
                      }`}
                    >
                      <i className={`${item.icon} text-xl`}></i>
                      {isOpen && <span className="font-medium">{item.text}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Transactions Section */}
            <div>
              <p className={`text-sm px-2 text-gray-500 mb-3 ${isOpen ? '' : 'text-center'}`}>{isOpen ? 'TRANSACTIONS' : '...'}</p>
              <ul className="space-y-2">
                {menuItems.filter(item => item.section === 'transactions').map((item, index) => (
                  <li key={index}>
                    <a
                      href={item.href}
                      className={`flex items-center py-2 px-3 rounded-md transition-all duration-200 ${
                        isOpen ? 'justify-start space-x-3' : 'justify-center'
                      } ${
                        pathname === item.href 
                          ? 'bg-emerald-500/20 text-emerald-700' 
                          : 'hover:bg-emerald-500/20 hover:text-emerald-700'
                      }`}
                    >
                      <i className={`${item.icon} text-xl`}></i>
                      {isOpen && <span className="font-medium">{item.text}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Profile Section */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className={`flex items-center ${isOpen ? 'justify-between' : 'justify-center'} p-3 rounded-md hover:bg-emerald-500/20 hover:text-emerald-700 transition-all duration-200`}>
              <Link href="/pages/account" className={`flex items-center ${isOpen ? 'space-x-3' : 'space-x-0'} cursor-pointer`}>
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg">
                  {getInitials(userData?.firstName, userData?.lastName)}
                </div>
                {isOpen && (
                  <div>
                    <p className="text-sm font-medium">My account</p>
                    <p className="text-xs text-gray-500">{getFullName(userData?.firstName, userData?.lastName)}</p>
                  </div>
                )}
              </Link>
              {isOpen && (
                <button
                  className="p-2 rounded-md hover:bg-gray-200 transition-colors"
                  title="Go to Account"
                >
                  <i className="ri-arrow-right-line text-lg text-gray-600"></i>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar