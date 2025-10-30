'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

export default function SupportCenter() {
  const [activeTab, setActiveTab] = useState('faq')
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    category: '',
    message: ''
  })

  const handleFormChange = (field, value) => {
    setContactForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Handle form submission here
    alert('Thank you for your message. We will get back to you soon!')
    setContactForm({ name: '', email: '', subject: '', category: '', message: '' })
  }

  const faqs = [
    {
      question: "How do I add new products to my inventory?",
      answer: "Go to the Items page from the sidebar, click 'Add New Item', fill in the product details including name, description, price, and category, then save."
    },
    {
      question: "How do I process a sale transaction?",
      answer: "Navigate to the POS page, select your transaction mode (Sale), search and add products to the cart, apply any discounts if needed, then complete the payment."
    },
    {
      question: "How do I generate reports?",
      answer: "Visit the Sales, Orders, or other relevant pages. Use the filter options to select date ranges and click 'Export' or 'Generate Report' to download your data."
    },
    {
      question: "How do I manage customer information?",
      answer: "Go to the Customers page, where you can view, add, edit, or search for customer details. Use the search bar to quickly find specific customers."
    },
    {
      question: "What payment methods are supported?",
      answer: "The system supports Cash, Card, Bank Transfer, and PayPal. You can configure payment methods in your account settings."
    },
    {
      question: "How do I apply discounts to transactions?",
      answer: "In the POS page, you can apply discounts per item in the order details table, or apply a global discount percentage in the Discount card on the right side."
    }
  ]

  const supportCategories = [
    {
      icon: 'ri-customer-service-2-line',
      title: 'Technical Support',
      description: 'Get help with system issues, bugs, and technical problems',
      contact: 'tech@sagepos.com',
      phone: '+1 (555) 123-4567'
    },
    {
      icon: 'ri-money-dollar-circle-line',
      title: 'Billing & Subscription',
      description: 'Questions about billing, payments, and subscription plans',
      contact: 'billing@sagepos.com',
      phone: '+1 (555) 123-4568'
    },
    {
      icon: 'ri-user-settings-line',
      title: 'Account Management',
      description: 'Help with account settings, user permissions, and profile',
      contact: 'accounts@sagepos.com',
      phone: '+1 (555) 123-4569'
    },
    {
      icon: 'ri-shopping-cart-line',
      title: 'Sales & POS',
      description: 'Assistance with point of sale operations and sales processes',
      contact: 'sales@sagepos.com',
      phone: '+1 (555) 123-4570'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <i className="ri-arrow-left-line text-xl"></i>
                <span className="font-medium">Back to Dashboard</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Support Center</h1>
            </div>
            <div className="w-32"></div> {/* Spacer for centering */}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}

         <Image src="/logo.svg" alt="Sage POS Logo" width={240} height={50} className="h-10 w-auto mb-5" />
        <div className="bg-emerald-600 rounded-lg p-8 text-white mb-8">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold mb-4">How can we help you today?</h2>
            <p className="text-xl opacity-90 mb-6">
              Get the support you need with our comprehensive help resources, FAQs, and direct contact options.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center space-x-2">
                <i className="ri-phone-line text-2xl"></i>
                <span className="font-semibold">24/7 Support</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="ri-mail-line text-2xl"></i>
                <span className="font-semibold">Email Support</span>
              </div>
              <div className="flex items-center space-x-2">
                <i className="ri-file-text-line text-2xl"></i>
                <span className="font-semibold">Documentation</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {[
                { id: 'faq', label: 'FAQ', icon: 'ri-question-line' },
                { id: 'contact', label: 'Contact Us', icon: 'ri-mail-line' },
                { id: 'categories', label: 'Support Categories', icon: 'ri-customer-service-2-line' },
                { id: 'resources', label: 'Help Resources', icon: 'ri-book-line' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <i className={`${tab.icon} text-lg`}></i>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* FAQ Tab */}
            {activeTab === 'faq' && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Frequently Asked Questions</h3>
                <div className="space-y-4">
                  {faqs.map((faq, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg">
                      <details className="group">
                        <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50">
                          <span className="font-medium text-gray-900">{faq.question}</span>
                          <i className="ri-arrow-down-s-line text-gray-500 group-open:rotate-180 transition-transform"></i>
                        </summary>
                        <div className="px-4 pb-4 text-gray-600">
                          {faq.answer}
                        </div>
                      </details>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Us Tab */}
            {activeTab === 'contact' && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Contact Our Support Team</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                          <input
                            type="text"
                            required
                            value={contactForm.name}
                            onChange={(e) => handleFormChange('name', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Your full name"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                          <input
                            type="email"
                            required
                            value={contactForm.email}
                            onChange={(e) => handleFormChange('email', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="your@email.com"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
                          <input
                            type="text"
                            required
                            value={contactForm.subject}
                            onChange={(e) => handleFormChange('subject', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            placeholder="Brief description"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                          <select
                            value={contactForm.category}
                            onChange={(e) => handleFormChange('category', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                          >
                            <option value="">Select category</option>
                            <option value="technical">Technical Support</option>
                            <option value="billing">Billing & Subscription</option>
                            <option value="account">Account Management</option>
                            <option value="sales">Sales & POS</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Message *</label>
                        <textarea
                          required
                          rows={6}
                          value={contactForm.message}
                          onChange={(e) => handleFormChange('message', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                          placeholder="Please describe your issue or question in detail..."
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-emerald-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-emerald-700 transition-colors"
                      >
                        <i className="ri-send-plane-line mr-2"></i>
                        Send Message
                      </button>
                    </form>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-blue-50 p-6 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Response Time</h4>
                      <p className="text-gray-600 text-sm">
                        We typically respond to support requests within 24 hours during business days.
                        For urgent technical issues, please call our support line.
                      </p>
                    </div>

                    <div className="bg-green-50 p-6 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Emergency Support</h4>
                      <p className="text-gray-600 text-sm">
                        For critical system outages or urgent issues, call our emergency support line available 24/7.
                      </p>
                      <p className="font-semibold text-green-700 mt-2">+1 (555) 911-SAGE</p>
                    </div>

                    <div className="bg-purple-50 p-6 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Live Chat</h4>
                      <p className="text-gray-600 text-sm">
                        Need immediate help? Start a live chat with our support team.
                      </p>
                      <button className="mt-3 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors">
                        <i className="ri-chat-1-line mr-2"></i>
                        Start Live Chat
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Support Categories Tab */}
            {activeTab === 'categories' && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Support Categories</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {supportCategories.map((category, index) => (
                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start space-x-4">
                        <div className="shrink-0">
                          <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                            <i className={`${category.icon} text-2xl text-emerald-600`}></i>
                          </div>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">{category.title}</h4>
                          <p className="text-gray-600 text-sm mb-4">{category.description}</p>
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2 text-sm">
                              <i className="ri-mail-line text-gray-400"></i>
                              <span className="text-gray-600">{category.contact}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm">
                              <i className="ri-phone-line text-gray-400"></i>
                              <span className="text-gray-600">{category.phone}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Help Resources Tab */}
            {activeTab === 'resources' && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-6">Help Resources</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="ri-book-open-line text-3xl text-green-600"></i>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">User Guide</h4>
                      <p className="text-gray-600 text-sm mb-4">Complete documentation for all features</p>
                      <button className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
                        View Guide
                      </button>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="ri-download-line text-3xl text-orange-600"></i>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">System Updates</h4>
                      <p className="text-gray-600 text-sm mb-4">Latest features and improvements</p>
                      <button className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors">
                        View Changelog
                      </button>
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="ri-tools-line text-3xl text-red-600"></i>
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">User Documentation</h4>
                      <p className="text-gray-600 text-sm mb-4">Developer resources and APIs</p>
                      <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
                        View Documentation
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-phone-line text-2xl text-emerald-600"></i>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Phone Support</h4>
            <p className="text-gray-600 text-sm mb-3">Speak directly with our experts</p>
            <p className="font-semibold text-emerald-600">+1 (555) 123-4567</p>
            <p className="text-xs text-gray-500 mt-1">Mon-Fri 9AM-6PM EST</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-mail-line text-2xl text-emerald-600"></i>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Email Support</h4>
            <p className="text-gray-600 text-sm mb-3">Get detailed help via email</p>
            <p className="font-semibold text-emerald-600">support@sagepos.com</p>
            <p className="text-xs text-gray-500 mt-1">24-48 hour response</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-chat-1-line text-2xl text-emerald-600"></i>
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Live Chat</h4>
            <p className="text-gray-600 text-sm mb-3">Instant help via live chat</p>
            <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
              Start Chat
            </button>
            <p className="text-xs text-gray-500 mt-2">Available 24/7</p>
          </div>
        </div>
      </div>
    </div>
  )
}