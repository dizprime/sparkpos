'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

export default function Signup() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    country: '',
    password: '',
    foundUs: ''
  })

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Handle signup logic here
    console.log('Signup data:', formData)
    alert('Account created successfully! Please check your email for verification.')
  }

  const countries = [
    'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany',
    'France', 'Italy', 'Spain', 'Netherlands', 'Switzerland', 'Japan',
    'South Korea', 'Singapore', 'India', 'Brazil', 'Mexico', 'South Africa'
  ]

  const foundUsOptions = [
    'Search Engine (Google, Bing, etc.)',
    'Social Media (Facebook, Twitter, LinkedIn)',
    'Referral from a friend/colleague',
    'Online advertisement',
    'Trade show/Conference',
    'Blog/Article',
    'Other'
  ]

  const passwordRequirements = [
    'At least 8 characters long',
    'Contains at least one uppercase letter',
    'Contains at least one lowercase letter',
    'Contains at least one number',
    'Contains at least one special character (!@#$%^&*)'
  ]

  const checkPasswordRequirement = (password, requirement) => {
    switch (requirement) {
      case 'At least 8 characters long':
        return password.length >= 8
      case 'Contains at least one uppercase letter':
        return /[A-Z]/.test(password)
      case 'Contains at least one lowercase letter':
        return /[a-z]/.test(password)
      case 'Contains at least one number':
        return /\d/.test(password)
      case 'Contains at least one special character (!@#$%^&*)':
        return /[!@#$%^&*]/.test(password)
      default:
        return false
    }
  }

  const isPasswordValid = () => {
    if (!formData.password) return false
    return passwordRequirements.every(req => checkPasswordRequirement(formData.password, req))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full h-screen">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 h-full bg-white overflow-hidden">

          {/* Left Side - Logo and Description */}
          <div className="bg-gray-900 text-white p-12 flex flex-col justify-center items-center text-center">
            <div className="max-w-md">
              {/* Logo */}
              <div className="mb-8">
                <Image
                  src="/logolight.svg"
                  alt="Sage POS Logo"
                  width={160}
                  height={160}
                  className="mx-auto"
                />
              </div>

              {/* Description */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-100">
                  Join Thousands of Businesses
                </h2>
                <p className="text-lg text-gray-300 leading-relaxed">
                  Start your journey with Sage POS - the complete point of sale solution
                  that helps you manage your business efficiently and grow your revenue.
                </p>

                <div className="grid grid-cols-2 gap-6 mt-8">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-400 mb-2">10K+</div>
                    <div className="text-sm text-gray-400">Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-400 mb-2">500+</div>
                    <div className="text-sm text-gray-400">Businesses</div>
                  </div>
                </div>

                <div className="mt-8 p-6 bg-gray-800 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-100 mb-3">Why Choose Sage POS?</h3>
                  <ul className="text-left space-y-2 text-gray-300">
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      Easy-to-use interface
                    </li>
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      Real-time inventory tracking
                    </li>
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      Comprehensive reporting
                    </li>
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      24/7 customer support
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Signup Form */}
          <div className="p-8 flex flex-col justify-center overflow-y-auto">
            <div className="max-w-md mx-auto w-full">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Your Account</h2>
                <p className="text-gray-600">Join Sage POS and transform your business</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="john.doe@example.com"
                  />
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.mobileNumber}
                    onChange={(e) => handleInputChange('mobileNumber', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country *
                  </label>
                  <select
                    required
                    value={formData.country}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  >
                    <option value="">Select your country</option>
                    {countries.map((country) => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                </div>

                {/* Password */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                      formData.password && !isPasswordValid()
                        ? 'border-red-500 bg-red-50 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-emerald-500 focus:border-transparent'
                    }`}
                    placeholder="Create a strong password"
                  />
                  <div className="mt-2 bg-white border border-gray-200 rounded-lg p-3">
                    <p className="font-medium text-xs text-gray-700 mb-2">Password must contain:</p>
                    <ul className="space-y-1">
                      {passwordRequirements.map((req, index) => {
                        const isMet = checkPasswordRequirement(formData.password, req)
                        return (
                          <li key={index} className="flex items-center text-xs">
                            <i className={`ri-${isMet ? 'check' : 'close'}-line mr-2 ${isMet ? 'text-green-500' : 'text-red-500'}`}></i>
                            <span className={isMet ? 'text-green-700' : 'text-red-700'}>{req}</span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </div>

                {/* Where You Found Us */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Where did you find us?
                  </label>
                  <select
                    value={formData.foundUs}
                    onChange={(e) => handleInputChange('foundUs', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                  >
                    <option value="">How did you hear about us?</option>
                    {foundUsOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Terms and Privacy */}
                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    required
                    className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                  />
                  <div className="text-sm text-gray-600">
                    I agree to the{' '}
                    <Link href="/terms" className="text-emerald-600 hover:text-emerald-700 font-medium">
                      Terms of Service
                    </Link>
                    {' '}and{' '}
                    <Link href="/privacy" className="text-emerald-600 hover:text-emerald-700 font-medium">
                      Privacy Policy
                    </Link>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full bg-emerald-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-emerald-700 transition-colors shadow-md"
                >
                  Create Account
                </button>

                {/* Login Link */}
                <div className="text-center">
                  <p className="text-gray-600">
                    Already have an account?{' '}
                    <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-semibold">
                      Login Here!
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}