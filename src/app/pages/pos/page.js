'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'
import axios from 'axios'
import toast, { Toaster } from 'react-hot-toast'

export default function POS() {
  const initialRow = () => ({
    selectionId: 0,
    item: "",
    description: "",
    unit: "",
    qty: 1,
    price: 0,
    tax: 0,
    discount: 0,
    showSuggestions: false,
  })

  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [activeMode, setActiveMode] = useState('sale')
  const [items, setItems] = useState(Array.from({ length: 3 }, () => initialRow()))
  const [itemList, setItemList] = useState([])
  const [loadingItems, setLoadingItems] = useState(true)
  const [paymentMethod, setPaymentMethod] = useState("")
  const [message, setMessage] = useState("")
  const [customerId, setCustomerId] = useState("")
  const [docnumb, setDocnumb] = useState("")
  const [posRef, setPosRef] = useState("")
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(null)
  const [keyboardTargetIndex, setKeyboardTargetIndex] = useState(null)
  const [showConfirmPopup, setShowConfirmPopup] = useState(false)
  const [pendingPayload, setPendingPayload] = useState(null)
  const [discount, setDiscount] = useState(0)

  // Fetch items on mount
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          console.log('No auth token found')
          toast.error('Please login to view items')
          setLoadingItems(false)
          return
        }

        const activeCompanyID = localStorage.getItem("activeCompanyID")
        if (!activeCompanyID) {
          console.log('No active company selected')
          toast.error('Please select a company first')
          setLoadingItems(false)
          return
        }

        const res = await axios.get(`/api/sage/items?companyId=${activeCompanyID}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        console.log("pos items response", res)

        const formatted = res.data.Results.map((item) => ({
          selectionId: item.ID || 0,
          name: item.Code || "N/A",
          description: item.Description || "",
          unit: item.Unit || "",
          category: item.Category?.Description || "Uncategorized",
          price: item.PriceExclusive ?? 0,
          priceInclusive: item.PriceInclusive ?? 0,
          stock: item.QuantityOnHand ?? 0,
        }))
        setItemList(formatted)
      } catch (err) {
        console.error("Error fetching items:", err)
        toast.error("Failed to fetch items")
      } finally {
        setLoadingItems(false)
      }
    }
    fetchItems()
  }, [])

  const filteredItems = items.filter((item) => item.item && item.price > 0)
  const subtotal = filteredItems.reduce((acc, curr) => acc + curr.price * curr.qty, 0)
  const totalTax = filteredItems.reduce((acc, curr) => acc + curr.tax, 0)
  const discountAmount = subtotal * (discount / 100)
  const payableAmount = subtotal - discountAmount + totalTax

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  const handleChange = (index, field, value) => {
    setItems(prevItems => {
      const updated = [...prevItems]
      updated[index][field] =
        field === "qty" || field === "price" || field === "tax" || field === "discount"
          ? parseFloat(value) || 0
          : value

      if (field === "item") {
        updated[index].showSuggestions = true
        setKeyboardTargetIndex(index)
        setActiveSuggestionIndex(0)
      }

      // Auto-add new row if last row is filled
      const lastRow = updated[updated.length - 1]
      const isLastRowFilled = lastRow.item && lastRow.price > 0 && lastRow.qty > 0
      if (isLastRowFilled && updated.length < 200) {
        updated.push(initialRow())
      }

      return updated
    })
  }

  const handleItemSelect = (index, selectedItem) => {
    setItems(prevItems => {
      const updated = [...prevItems]
      updated[index].item = selectedItem.name
      if (!updated[index].description) {
        updated[index].description = selectedItem.description
      }
      updated[index].selectionId = selectedItem.selectionId
      updated[index].unit = selectedItem.unit
      updated[index].price = selectedItem.price
      updated[index].tax =
        +(selectedItem.priceInclusive - selectedItem.price).toFixed(2) || 0
      updated[index].showSuggestions = false

      // Auto-add row after selecting an item if last row is filled
      const lastRow = updated[updated.length - 1]
      const isLastRowFilled = lastRow.item && lastRow.price > 0 && lastRow.qty > 0
      if (isLastRowFilled && updated.length < 200) {
        updated.push(initialRow())
      }

      return updated
    })
  }

  const handleSuggestionKeyDown = (e, index) => {
    if (keyboardTargetIndex !== index) return

    const suggestions = itemList.filter((i) =>
      i.name.toLowerCase().includes(items[index].item.toLowerCase())
    )

    if (!suggestions.length) return

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveSuggestionIndex((prev) =>
        prev === null ? 0 : Math.min(prev + 1, suggestions.length - 1)
      )
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveSuggestionIndex((prev) =>
        prev === null ? suggestions.length - 1 : Math.max(prev - 1, 0)
      )
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (activeSuggestionIndex !== null) {
        const selected = suggestions[activeSuggestionIndex]
        handleItemSelect(index, selected)
        setActiveSuggestionIndex(null)
        setKeyboardTargetIndex(null)
      }
    } else if (e.key === "Escape") {
      setActiveSuggestionIndex(null)
      const updated = [...items]
      updated[index].showSuggestions = false
      setItems(updated)
    }
  }

  const handleRemoveRow = (index) => {
    if (items.length > 1) {
      setItems(prev => prev.filter((_, i) => i !== index))
    }
  }

  const salePayload = () => {
    const lines = items
      .filter(item => item.item && item.price > 0)
      .map((item) => ({
        SelectionId: item.selectionId,
        TaxTypeId: -1,
        ID: 0,
        Description: item.description || item.item,
        LineType: 0,
        Quantity: item.qty,
        Unit: item.unit,
        UnitPriceExclusive: item.price,
        UnitPriceInclusive: (item.price + item.tax).toFixed(2),
        TaxPercentage: item.tax / item.price || 0,
        DiscountPercentage: (item.discount || 0) / 100,
        Exclusive: item.price,
        Discount: 0,
        Tax: item.tax,
        Total: (item.price * item.qty + item.tax).toFixed(2),
        Comments: item.description || "",
        CurrencyId: 1,
        UnitCost: item.price,
      }))

    return {
      companyId: parseInt(localStorage.getItem("activeCompanyID") || 0),
      DeliveryDate: new Date().toISOString().split("T")[0],
      Status: 2,
      CustomerId: customerId,
      Date: new Date().toISOString().split("T")[0],
      Inclusive: true,
      DiscountPercentage: discount === 100 ? 1 : discount / 100 || 0,
      TaxReference: "",
      DocumentNumber: docnumb || null,
      Reference: posRef || "",
      Message: `${message || ""}\n(Payment method: ${paymentMethod || "N/A"})`,
      Discount: discountAmount || 0,
      Exclusive: subtotal,
      Tax: totalTax,
      Total: payableAmount,
      AmountDue: payableAmount,
      Printed: false,
      Editable: true,
      Lines: lines,
    }
  }

  const quotationPayload = () => {
    const lines = items
      .filter(item => item.item && item.price > 0)
      .map((item) => ({
        SelectionId: item.selectionId,
        TaxTypeId: -1,
        Description: item.description || item.item,
        LineType: 0,
        Quantity: item.qty,
        UnitPriceExclusive: item.price,
        UnitPriceInclusive: (item.price + item.tax).toFixed(2),
        TaxPercentage: item.tax / item.price || 0,
        DiscountPercentage: (item.discount || 0) / 100,
        Exclusive: item.price,
        Discount: 0,
        Tax: item.tax,
        Total: (item.price * item.qty + item.tax).toFixed(2),
        Comments: item.description || "",
        UnitCost: item.price,
      }))

    return {
      companyId: parseInt(localStorage.getItem("activeCompanyID") || 0),
      CustomerId: customerId,
      Date: new Date().toISOString(),
      ExpiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      Inclusive: true,
      DiscountPercentage: discount === 100 ? 1 : discount / 100 || 0,
      TaxReference: "",
      DocumentNumber: docnumb || null,
      UseSystemDocumentNumber: true,
      Reference: posRef || "",
      Message: `${message || ""}\n(Payment method: ${paymentMethod || "N/A"})`,
      Status: 1,
      AmountDue: payableAmount,
      Exclusive: subtotal,
      InclusiveTotal: payableAmount,
      TaxInclusive: totalTax,
      Lines: lines,
    }
  }

  const returnPayload = () => {
    const lines = items
      .filter(item => item.item && item.price > 0)
      .map((item) => ({
        SelectionId: item.selectionId,
        TaxTypeId: -1,
        ID: 0,
        Description: item.description || item.item,
        LineType: 0,
        Quantity: item.qty,
        Unit: item.unit,
        UnitPriceExclusive: item.price,
        UnitPriceInclusive: (item.price + item.tax).toFixed(2),
        TaxPercentage: item.tax / item.price || 0,
        DiscountPercentage: (item.discount || 0) / 100,
        Exclusive: item.price,
        Discount: 0,
        Tax: item.tax,
        Total: (item.price * item.qty + item.tax).toFixed(2),
        Comments: item.description || "Returned item",
        CurrencyId: 1,
        UnitCost: item.price,
      }))

    return {
      companyId: parseInt(localStorage.getItem("activeCompanyID") || 0),
      Date: new Date().toISOString().split("T")[0],
      Status: 2,
      CustomerId: customerId,
      Inclusive: true,
      DiscountPercentage: discount === 100 ? 1 : discount / 100 || 0,
      TaxReference: "",
      DocumentNumber: docnumb || null,
      Reference: `Return-${posRef || "WebOrder-1001"}`,
      Message: `${message || "Return processed"}\n(Payment method: ${paymentMethod || "N/A"})`,
      Discount: discountAmount || 0,
      Exclusive: subtotal,
      Tax: totalTax,
      Total: payableAmount,
      AmountDue: 0,
      Printed: false,
      Editable: true,
      Lines: lines,
    }
  }

  const orderPayload = () => {
    const lines = items
      .filter(item => item.item && item.price > 0)
      .map((item) => ({
        SelectionId: item.selectionId,
        TaxTypeId: -1,
        ID: 0,
        Description: item.description || item.item,
        LineType: 0,
        Quantity: item.qty,
        Unit: item.unit,
        UnitPriceExclusive: item.price,
        UnitPriceInclusive: (item.price + item.tax).toFixed(2),
        TaxPercentage: item.tax / item.price || 0,
        DiscountPercentage: (item.discount || 0) / 100,
        Exclusive: item.price * item.qty,
        Discount: 0,
        Tax: item.tax,
        Total: (item.price * item.qty + item.tax).toFixed(2),
        Comments: item.description || "For stock replenishment",
        CurrencyId: 1,
        UnitCost: item.unitCost || item.price,
      }))

    return {
      companyId: parseInt(localStorage.getItem("activeCompanyID") || 0),
      SupplierId: customerId,
      DeliveryDate: new Date().toISOString().split("T")[0],
      Status: 2,
      Date: new Date().toISOString().split("T")[0],
      Inclusive: true,
      DiscountPercentage: discount === 100 ? 1 : discount / 100 || 0,
      TaxReference: "",
      DocumentNumber: docnumb || null,
      Reference: posRef || "WebPO-1001",
      Message: `${message || "Please deliver ASAP"}`,
      Discount: discountAmount || 0,
      Exclusive: subtotal,
      Tax: totalTax,
      Total: payableAmount,
      AmountDue: payableAmount,
      Printed: false,
      Editable: true,
      Lines: lines,
    }
  }

  const finalizeSave = async () => {
    toast.loading("Saving data, please wait...")
    try {
      if (pendingPayload && pendingPayload.type && pendingPayload.data) {
        const { type, data } = pendingPayload
        const token = localStorage.getItem('token')
        
        if (!token) {
          toast.dismiss()
          toast.error('Please login to continue')
          return
        }

        const config = {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }

        if (type === "sale") {
          await axios.post("/api/sage/sales-order", data, config)
          toast.dismiss()
          toast.success("Sale saved successfully!")
        } else if (type === "order") {
          await axios.post("/api/sage/purchase-order", data, config)
          toast.dismiss()
          toast.success("Order saved successfully!")
        } else if (type === "quotation") {
          await axios.post("/api/sage/quotation", data, config)
          toast.dismiss()
          toast.success("Quotation saved successfully!")
        } else if (type === "return") {
          await axios.post("/api/sage/customer-return", data, config)
          toast.dismiss()
          toast.success("Return saved successfully!")
        }

        // Reset form after success
        setItems(Array.from({ length: 3 }, () => initialRow()))
        setCustomerId("")
        setDocnumb("")
        setPosRef("")
        setMessage("")
        setPaymentMethod("")
        setDiscount(0)
      }
    } catch (error) {
      toast.dismiss()
      const errMsg = error.response?.data?.error || error.response?.data || error.message
      toast.error(`Error saving ${pendingPayload?.type}: ${errMsg}`)
    } finally {
      setShowConfirmPopup(false)
      setPendingPayload(null)
    }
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
      <Toaster position="top-right" />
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
                        {loadingItems ? (
                          <tr>
                            <td colSpan={9} className="text-center p-4 text-gray-600 italic">
                              Loading items, please wait...
                            </td>
                          </tr>
                        ) : (
                          items.map((row, index) => {
                            const total = (row.price * row.qty + row.tax).toFixed(2)
                            return (
                              <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                                {/* Item with Autocomplete */}
                                <td className="py-3 px-4 relative">
                                  <div className="relative">
                                    <input
                                      type="text"
                                      value={row.item}
                                      onChange={(e) => handleChange(index, "item", e.target.value)}
                                      onKeyDown={(e) => handleSuggestionKeyDown(e, index)}
                                      onFocus={() => {
                                        const updated = [...items]
                                        updated[index].showSuggestions = true
                                        setItems(updated)
                                        setKeyboardTargetIndex(index)
                                        setActiveSuggestionIndex(0)
                                      }}
                                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                      placeholder="Search items..."
                                    />
                                    {row.showSuggestions && row.item.length > 0 && (
                                      <div className="absolute z-10 w-[650px] mt-1 bg-white border border-gray-200 rounded-lg shadow-2xl max-h-64 overflow-hidden">
                                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-2 border-b border-gray-200">
                                          <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide flex items-center">
                                            <i className="ri-search-line mr-2 text-blue-600"></i>
                                            Search Results ({itemList.filter((i) => i.name.toLowerCase().includes(row.item.toLowerCase())).length})
                                          </p>
                                        </div>
                                        <div className="overflow-y-auto max-h-56">
                                          <table className="table-auto w-full">
                                            <thead className="sticky top-0 bg-gray-100 z-20 border-b border-gray-200">
                                              <tr>
                                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Code</th>
                                                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Description</th>
                                                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Stock</th>
                                                <th className="px-3 py-2 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
                                              </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-100">
                                              {itemList
                                                .filter((i) =>
                                                  i.name.toLowerCase().includes(row.item.toLowerCase())
                                                )
                                                .map((i, idx) => {
                                                  const isActive =
                                                    keyboardTargetIndex === index && activeSuggestionIndex === idx
                                                  return (
                                                    <tr
                                                      key={idx}
                                                      onClick={() => handleItemSelect(index, i)}
                                                      className={`cursor-pointer transition-colors ${
                                                        isActive ? "bg-blue-100 border-l-4 border-blue-500" : "hover:bg-gray-50"
                                                      }`}
                                                    >
                                                      <td className="px-3 py-2.5 text-xs font-medium text-gray-900">{i.name}</td>
                                                      <td className="px-3 py-2.5 text-xs text-gray-600">{i.description}</td>
                                                      <td className="px-3 py-2.5 text-xs text-center">
                                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                                          i.stock > 10 ? "bg-green-100 text-green-800" : i.stock > 0 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"
                                                        }`}>
                                                          {i.stock}
                                                        </span>
                                                      </td>
                                                      <td className="px-3 py-2.5 text-xs font-semibold text-right text-gray-900">R{i.price.toFixed(2)}</td>
                                                    </tr>
                                                  )
                                                })}
                                            </tbody>
                                          </table>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </td>
                            
                                {/* Description */}
                                <td className="py-3 px-4">
                                  <input
                                    type="text"
                                    value={row.description}
                                    onChange={(e) => handleChange(index, "description", e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                    placeholder="Description"
                                  />
                                </td>
                            
                                {/* Unit */}
                                <td className="py-3 px-4">
                                  <input
                                    type="text"
                                    value={row.unit}
                                    onChange={(e) => handleChange(index, "unit", e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                    placeholder="Unit"
                                  />
                                </td>
                            
                                {/* Quantity */}
                                <td className="py-3 px-4">
                                  <input
                                    type="number"
                                    min="1"
                                    value={row.qty}
                                    onChange={(e) => handleChange(index, "qty", e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                  />
                                </td>
                            
                                {/* Price */}
                                <td className="py-3 px-4">
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={row.price}
                                    onChange={(e) => handleChange(index, "price", e.target.value)}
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
                                    value={row.discount}
                                    onChange={(e) => handleChange(index, "discount", e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                    placeholder="0"
                                  />
                                </td>
                            
                                {/* Tax */}
                                <td className="py-3 px-4">
                                  <input
                                    type="number"
                                    min="0"
                                    value={row.tax}
                                    onChange={(e) => handleChange(index, "tax", e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                    placeholder="0"
                                  />
                                </td>
                            
                                {/* Total */}
                                <td className="py-3 px-4 text-sm font-medium text-gray-900">
                                  R{total}
                                </td>
                            
                                {/* Action */}
                                <td className="py-3 px-4">
                                  <button
                                    onClick={() => handleRemoveRow(index)}
                                    className="text-red-500 hover:text-red-700 transition-colors"
                                    disabled={items.length <= 1}
                                  >
                                    <i className="ri-delete-bin-line text-lg"></i>
                                  </button>
                                </td>
                              </tr>
                            )
                          })
                        )}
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
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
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
                      <span className="font-medium text-gray-900">R{subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Discount ({discount}%):</span>
                      <span className="font-medium text-green-600">-R{discountAmount.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Tax:</span>
                      <span className="font-medium text-gray-900">R{totalTax.toFixed(2)}</span>
                    </div>

                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-900">Payable Amount:</span>
                        <span className={`text-lg font-bold ${activeModeData.colors.text}`}>R{payableAmount.toFixed(2)}</span>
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
                      value={docnumb}
                      onChange={(e) => setDocnumb(e.target.value)}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors`}
                      placeholder={`Enter ${activeMode} number`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {activeMode === 'order' ? 'Supplier ID' : 'Customer ID'} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors`}
                      placeholder={`Enter ${activeMode === 'order' ? 'supplier' : 'customer'} ID`}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Reference Order Number</label>
                    <input
                      type="text"
                      value={posRef}
                      onChange={(e) => setPosRef(e.target.value)}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 ${activeModeData.colors.focus} focus:border-transparent transition-colors`}
                      placeholder="Enter reference number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-3">Payment Method</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPaymentMethod('cash')}
                        className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                          paymentMethod === 'cash'
                            ? `${activeModeData.colors.buttonActive} text-white`
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <i className="ri-coin-line mr-2 text-base"></i>
                        Cash
                      </button>
                      <button
                        onClick={() => setPaymentMethod('card')}
                        className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                          paymentMethod === 'card'
                            ? `${activeModeData.colors.buttonActive} text-white`
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <i className="ri-bank-card-line mr-2 text-base"></i>
                        Card
                      </button>
                      <button
                        onClick={() => setPaymentMethod('bank')}
                        className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                          paymentMethod === 'bank'
                            ? `${activeModeData.colors.buttonActive} text-white`
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <i className="ri-bank-line mr-2 text-base"></i>
                        Bank Transfer
                      </button>
                    </div>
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
                    onClick={() => {
                      let payload
                      if (activeMode === "sale") payload = salePayload()
                      else if (activeMode === "order") payload = orderPayload()
                      else if (activeMode === "quotation") payload = quotationPayload()
                      else if (activeMode === "return") payload = returnPayload()

                      setPendingPayload({ type: activeMode, data: payload })
                      setShowConfirmPopup(true)
                    }}
                    className={`w-full px-6 py-3 text-white rounded-lg text-sm font-semibold shadow-md ${activeModeData.colors.button}`}
                  >
                    <i className="ri-arrow-right-circle-line mr-2"></i>
                    Proceed to {activeModeData.label}
                  </button>
                </div>
              </div>
            </div>
          </div>
          </div>
        </main>
      </div>

      {/* Confirmation Popup */}
      {showConfirmPopup && pendingPayload && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <i className="ri-file-list-3-line mr-3 text-3xl"></i>
                Confirm {pendingPayload.type.charAt(0).toUpperCase() + pendingPayload.type.slice(1)}
              </h2>
              <p className="text-blue-100 text-sm mt-1">Please review the details before proceeding</p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="ri-user-line text-blue-600 text-lg"></i>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Customer/Supplier</p>
                      <p className="font-semibold text-gray-900">{pendingPayload.data.CustomerId || pendingPayload.data.SupplierId}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <i className="ri-file-text-line text-purple-600 text-lg"></i>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Document Number</p>
                      <p className="font-semibold text-gray-900">{pendingPayload.data.DocumentNumber || "Auto-Generated"}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <i className="ri-hashtag text-green-600 text-lg"></i>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Reference</p>
                      <p className="font-semibold text-gray-900">{pendingPayload.data.Reference || "N/A"}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <i className="ri-bank-card-line text-orange-600 text-lg"></i>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Payment Method</p>
                      <p className="font-semibold text-gray-900 capitalize">{paymentMethod || "Not specified"}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <i className="ri-shopping-cart-line mr-2 text-blue-600"></i>
                  Order Items
                </h3>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Item</th>
                          <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Qty</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Price</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Tax</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Total</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {pendingPayload.data.Lines.map((line, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900">{line.Description}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-center">{line.Quantity}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-right">R{line.UnitPriceExclusive.toFixed(2)}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-right">R{line.Tax.toFixed(2)}</td>
                            <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">R{line.Total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Totals Summary */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-5 border border-blue-200">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-semibold text-gray-900">R{pendingPayload.data.Exclusive.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Tax:</span>
                    <span className="font-semibold text-gray-900">R{pendingPayload.data.Tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Discount:</span>
                    <span className="font-semibold text-green-600">-R{pendingPayload.data.Discount.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-blue-300 pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-gray-900">Total Amount:</span>
                      <span className="text-2xl font-bold text-blue-600">R{pendingPayload.data.Total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {message && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Message/Notes:</p>
                  <p className="text-sm text-gray-900">{message}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmPopup(false)}
                className="px-6 py-2.5 bg-white border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100 hover:border-gray-400 transition-all"
              >
                <i className="ri-close-line mr-2"></i>
                Cancel
              </button>
              <button
                onClick={finalizeSave}
                className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all"
              >
                <i className="ri-check-double-line mr-2"></i>
                Confirm & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
