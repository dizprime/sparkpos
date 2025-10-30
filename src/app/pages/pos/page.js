'use client'

import { useState } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'

export default function POS() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [activeMode, setActiveMode] = useState('sale')
  const [cartItems, setCartItems] = useState([
    { id: 1, item: '', description: '', unit: 'Piece', qty: 1, price: 0, discount: 0, tax: 15, total: 0 },
    { id: 2, item: '', description: '', unit: 'Piece', qty: 1, price: 0, discount: 0, tax: 15, total: 0 },
    { id: 3, item: '', description: '', unit: 'Piece', qty: 1, price: 0, discount: 0, tax: 15, total: 0 },
    { id: 4, item: '', description: '', unit: 'Piece', qty: 1, price: 0, discount: 0, tax: 15, total: 0 }
  ])

  // Mock products data
  const products = [
    { id: 1, name: 'Laptop', description: 'Dell Inspiron 15', price: 25000, unit: 'Piece', tax: 15 },
    { id: 2, name: 'Mouse', description: 'Wireless Optical Mouse', price: 500, unit: 'Piece', tax: 15 },
    { id: 3, name: 'Keyboard', description: 'Mechanical Gaming Keyboard', price: 1200, unit: 'Piece', tax: 15 },
    { id: 4, name: 'Monitor', description: '27" 4K Display', price: 8500, unit: 'Piece', tax: 15 },
    { id: 5, name: 'Headphones', description: 'Wireless Noise Cancelling', price: 2200, unit: 'Piece', tax: 15 },
    { id: 6, name: 'Printer', description: 'All-in-One Laser Printer', price: 4500, unit: 'Piece', tax: 15 },
    { id: 7, name: 'USB Drive', description: '64GB USB 3.0 Flash Drive', price: 350, unit: 'Piece', tax: 15 },
    { id: 8, name: 'Webcam', description: '1080p HD Webcam', price: 800, unit: 'Piece', tax: 15 },
    { id: 9, name: 'Microphone', description: 'USB Condenser Microphone', price: 1500, unit: 'Piece', tax: 15 },
    { id: 10, name: 'Speakers', description: '5.1 Surround Sound System', price: 3200, unit: 'Piece', tax: 15 }
  ]

  const [dropdownStates, setDropdownStates] = useState({})
  const [searchTerms, setSearchTerms] = useState({})

  const [discountPercentage, setDiscountPercentage] = useState(0)
  const [documentNumber, setDocumentNumber] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [referenceOrderNumber, setReferenceOrderNumber] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [message, setMessage] = useState('')

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  const removeItem = (id) => {
    setCartItems(cartItems.filter(item => item.id !== id))
  }

  const updateItem = (id, field, value) => {
    setCartItems(prevItems => {
      const updatedItems = prevItems.map(item => {
        if (item.id === id) {
          const updatedItem = { ...item, [field]: value }
          
          // Recalculate total when relevant fields change
          if (field === 'qty' || field === 'price' || field === 'discount' || field === 'tax') {
            const qty = field === 'qty' ? Number(value) : updatedItem.qty
            const price = field === 'price' ? Number(value) : updatedItem.price
            const discount = field === 'discount' ? Number(value) : updatedItem.discount
            const tax = field === 'tax' ? Number(value) : updatedItem.tax
            
            const subtotal = qty * price
            const discountAmount = (subtotal * discount) / 100
            const taxableAmount = subtotal - discountAmount
            const taxAmount = (taxableAmount * tax) / 100
            updatedItem.total = taxableAmount + taxAmount
          }
          
          return updatedItem
        }
        return item
      })

      // Check if we need to add a new row (when last row has data)
      const lastItem = updatedItems[updatedItems.length - 1]
      if (lastItem && (lastItem.item || lastItem.description || lastItem.price > 0)) {
        const newId = Math.max(...updatedItems.map(item => item.id)) + 1
        updatedItems.push({ 
          id: newId, 
          item: '', 
          description: '', 
          unit: 'Piece', 
          qty: 1, 
          price: 0, 
          discount: 0, 
          tax: 15, 
          total: 0 
        })
      }

      return updatedItems
    })
  }

  const selectProduct = (rowId, product) => {
    updateItem(rowId, 'item', product.name)
    updateItem(rowId, 'description', product.description)
    updateItem(rowId, 'price', product.price)
    updateItem(rowId, 'unit', product.unit)
    updateItem(rowId, 'tax', product.tax)
    
    // Close dropdown
    setDropdownStates(prev => ({ ...prev, [rowId]: false }))
    setSearchTerms(prev => ({ ...prev, [rowId]: '' }))
  }

  const handleItemSearch = (rowId, searchTerm) => {
    setSearchTerms(prev => ({ ...prev, [rowId]: searchTerm }))
    setDropdownStates(prev => ({ ...prev, [rowId]: searchTerm.length > 0 }))
  }

  const getFilteredProducts = (searchTerm) => {
    if (!searchTerm) return products.slice(0, 5)
    
    const filtered = products.filter(product => 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    
    return filtered.slice(0, 5)
  }

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0)
  }

  const calculateDiscountAmount = () => {
    return (calculateSubtotal() * discountPercentage) / 100
  }

  const calculateTax = () => {
    const subtotalAfterDiscount = calculateSubtotal() - calculateDiscountAmount()
    return cartItems.reduce((sum, item) => sum + ((item.price * item.qty * item.tax) / 100), 0)
  }

  const calculatePayableAmount = () => {
    return calculateSubtotal() - calculateDiscountAmount() + calculateTax()
  }

  const modes = [
    {
      id: 'quotation',
      label: 'Quotation',
      icon: 'ri-file-text-line',
      colors: {
        primary: 'purple',
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        button: 'bg-purple-500 hover:bg-purple-600',
        buttonActive: 'bg-purple-500',
        text: 'text-purple-600',
        iconBg: 'bg-purple-100',
        focus: 'focus:ring-purple-500'
      }
    },
    {
      id: 'order',
      label: 'Order',
      icon: 'ri-shopping-cart-line',
      colors: {
        primary: 'blue',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        button: 'bg-blue-500 hover:bg-blue-600',
        buttonActive: 'bg-blue-500',
        text: 'text-blue-600',
        iconBg: 'bg-blue-100',
        focus: 'focus:ring-blue-500'
      }
    },
    {
      id: 'sale',
      label: 'Sale',
      icon: 'ri-cash-line',
      colors: {
        primary: 'emerald',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        button: 'bg-emerald-500 hover:bg-emerald-600',
        buttonActive: 'bg-emerald-500',
        text: 'text-emerald-600',
        iconBg: 'bg-emerald-100',
        focus: 'focus:ring-emerald-500'
      }
    },
    {
      id: 'return',
      label: 'Return',
      icon: 'ri-arrow-go-back-line',
      colors: {
        primary: 'orange',
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        button: 'bg-orange-500 hover:bg-orange-600',
        buttonActive: 'bg-orange-500',
        text: 'text-orange-600',
        iconBg: 'bg-orange-100',
        focus: 'focus:ring-orange-500'
      }
    }
  ]

  const activeModeData = modes.find(mode => mode.id === activeMode)

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <div className="flex-1 flex flex-col min-h-screen">
        <Navbar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <main className={`flex-1 transition-all duration-300 overflow-y-auto ${isSidebarOpen ? 'md:ml-0' : 'md:ml-0'}`}>
         <div className='h-[91vh] overflow-y-scroll p-6'>
          {/* Page Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-medium text-gray-900">Point of Sale</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-emerald-600">Dashboard</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">POS</span>
            </div>
          </div>

          {/* Main Grid Layout */}
          <div className="grid grid-cols-7 gap-6">
            {/* Left Side - Span 5 */}
            <div className="col-span-5 space-y-6">
              {/* Modes Card */}
              <div className={`bg-white rounded-lg border flex items-center justify-between shadow-sm p-6 ${activeModeData.colors.bg} ${activeModeData.colors.border}`}>
                <h3 className="text-lg font-semibold text-gray-900 ">Select Mode</h3>
                <div className="flex space-x-2">
                  {modes.map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => setActiveMode(mode.id)}
                      className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        activeMode === mode.id
                          ? `${mode.colors.buttonActive} text-white`
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <i className={`${mode.icon} mr-2`}></i>
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Order Details Section */}
              <div className={`bg-white rounded-lg border  shadow-sm ${activeModeData.colors.border}`}>
                <div className={`p-6 border-b ${activeModeData.colors.border}`}>
                  <h3 className="text-lg font-semibold text-gray-900">Order Details</h3>
                  <p className="text-gray-600 text-sm">Items in your current {activeModeData.label.toLowerCase()}</p>
                </div>

                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Item</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Description</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Unit</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Qty</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Price</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Disc(%)</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Tax</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Total</th>
                          <th className="text-left py-3 px-4 font-semibold text-gray-900">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cartItems.map((item, index) => (
                          <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                            {/* Item with Searchable Dropdown */}
                            <td className="py-3 px-4 relative">
                              <div className="relative">
                                <input
                                  type="text"
                                  value={searchTerms[item.id] || item.item}
                                  onChange={(e) => handleItemSearch(item.id, e.target.value)}
                                  onFocus={() => setDropdownStates(prev => ({ ...prev, [item.id]: true }))}
                                  onBlur={() => setTimeout(() => setDropdownStates(prev => ({ ...prev, [item.id]: false })), 200)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                  placeholder="Search products..."
                                />
                                {dropdownStates[item.id] && (
                                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                                    {getFilteredProducts(searchTerms[item.id] || item.item).map((product) => (
                                      <div
                                        key={product.id}
                                        onClick={() => selectProduct(item.id, product)}
                                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                      >
                                        <div className="font-medium text-sm text-gray-900">{product.name}</div>
                                        <div className="text-xs text-gray-600">{product.description}</div>
                                        <div className="text-xs text-green-600 font-medium">R{product.price.toLocaleString()}</div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                            
                            {/* Description */}
                            <td className="py-3 px-4">
                              <input
                                type="text"
                                value={item.description}
                                onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                placeholder="Description"
                              />
                            </td>
                            
                            {/* Unit */}
                            <td className="py-3 px-4">
                              <select
                                value={item.unit}
                                onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                              >
                                <option value="Piece">Piece</option>
                                <option value="Box">Box</option>
                                <option value="Kg">Kg</option>
                                <option value="Liter">Liter</option>
                                <option value="Meter">Meter</option>
                              </select>
                            </td>
                            
                            {/* Quantity */}
                            <td className="py-3 px-4">
                              <input
                                type="number"
                                min="1"
                                value={item.qty}
                                onChange={(e) => updateItem(item.id, 'qty', Number(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                              />
                            </td>
                            
                            {/* Price */}
                            <td className="py-3 px-4">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.price}
                                onChange={(e) => updateItem(item.id, 'price', Number(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                placeholder="0.00"
                              />
                            </td>
                            
                            {/* Discount */}
                            <td className="py-3 px-4">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={item.discount}
                                onChange={(e) => updateItem(item.id, 'discount', Number(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                placeholder="0"
                              />
                            </td>
                            
                            {/* Tax */}
                            <td className="py-3 px-4">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={item.tax}
                                onChange={(e) => updateItem(item.id, 'tax', Number(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                placeholder="15"
                              />
                            </td>
                            
                            {/* Total */}
                            <td className="py-3 px-4 text-sm font-medium text-gray-900">
                              R{item.total.toLocaleString()}
                            </td>
                            
                            {/* Action */}
                            <td className="py-3 px-4">
                              <button
                                onClick={() => removeItem(item.id)}
                                className="text-red-500 hover:text-red-700 transition-colors"
                                disabled={cartItems.length <= 4}
                              >
                                <i className="ri-delete-bin-line text-lg"></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Bottom Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Discount Card */}
                <div className={`bg-white rounded-lg border ${activeModeData.colors.border}  shadow-sm p-6 ${activeModeData.colors.bg}`}>
                  <div className="flex items-start space-x-3 mb-4">
                    <div className={`shrink-0 w-10 h-10 ${activeModeData.colors.iconBg} rounded-full flex items-center justify-center`}>
                      <i className={`ri-percent-line ${activeModeData.colors.text} text-lg`}></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Discount</h4>
                      <p className="text-gray-600 text-sm">Apply discount to the entire order</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Discount Percentage (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={discountPercentage}
                      onChange={(e) => setDiscountPercentage(Number(e.target.value))}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors`}
                      placeholder="Enter discount percentage"
                    />
                  </div>
                </div>

                {/* Total Calculation Card */}
                <div className={`bg-white rounded-lg border ${activeModeData.colors.border} shadow-sm p-6`}>
                  <h4 className="font-semibold text-gray-900 mb-4">Order Summary</h4>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-medium text-gray-900">R{calculateSubtotal().toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Discount ({discountPercentage}%):</span>
                      <span className="font-medium text-green-600">-R{calculateDiscountAmount().toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Discount Amount:</span>
                      <span className="font-medium text-green-600">R{calculateDiscountAmount().toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Tax:</span>
                      <span className="font-medium text-gray-900">R{calculateTax().toLocaleString()}</span>
                    </div>

                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-900">Payable Amount:</span>
                        <span className={`text-lg font-bold ${activeModeData.colors.text}`}>R{calculatePayableAmount().toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Span 2 */}
            <div className="col-span-2">
              <div className={`bg-white rounded-lg border ${activeModeData.colors.border} shadow-sm ${activeModeData.colors.border}`}>
                <div className={`p-6 border-b ${activeModeData.colors.border}`}>
                  <h3 className="text-xl font-semibold text-gray-900">Required Information</h3>
                  <p className="text-gray-600 text-lg">For {activeModeData.label}</p>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Document Number</label>
                    <input
                      type="text"
                      value={documentNumber}
                      onChange={(e) => setDocumentNumber(e.target.value)}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors`}
                      placeholder={`Enter ${activeMode} number`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Customer ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors`}
                      placeholder="Enter customer ID"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Reference Order Number</label>
                    <input
                      type="text"
                      value={referenceOrderNumber}
                      onChange={(e) => setReferenceOrderNumber(e.target.value)}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors`}
                      placeholder="Enter reference number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors`}
                    >
                      <option value="">Select payment method</option>
                      <option value="cash">Cash</option>
                      <option value="card">Card</option>
                      <option value="bank-transfer">Bank Transfer</option>
                      <option value="paypal">PayPal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={3}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors resize-none`}
                      placeholder="Enter any additional notes or messages"
                    />
                  </div>

                  <button
                    className={`w-full px-6 py-3 text-white rounded-lg text-sm font-semibold shadow-md ${activeModeData.colors.button}`}
                  >
                    <i className="ri-save-line mr-2"></i>
                    Save {activeModeData.label}
                  </button>
                </div>
              </div>
            </div>
          </div>
          </div>
        </main>
      </div>
    </div>
  )
}