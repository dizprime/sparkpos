'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function Login() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!formData.email || !formData.password) {
        setError('Please fill in all fields')
        setLoading(false)
        return
      }

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Login failed')
      }

      // Store token and user data
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      toast.success('Login successful!')

      // Check for redirect parameter
      const urlParams = new URLSearchParams(window.location.search);
      const redirectTo = urlParams.get('redirect') || '/';

      // Redirect to the intended page or dashboard/POS
      router.push(redirectTo)

    } catch (error) {
      console.error('Login error:', error)
      if (error.message === 'Please verify your email before logging in') {
        setError(
          <span>
            {error.message}{' '}
            <Link href={`/verify-email?email=${encodeURIComponent(formData.email)}`} className="underline">
              Verify now
            </Link>
          </span>
        )
      } else {
        setError(error.message || 'Login failed. Please try again.')
        toast.error(error.message || 'Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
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
                  Welcome Back!
                </h2>
                <p className="text-lg text-gray-300 leading-relaxed">
                  Continue managing your business with Sage POS - your trusted point of sale solution
                  for efficient operations and growth.
                </p>

                <div className="grid grid-cols-2 gap-6 mt-8">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-400 mb-2">24/7</div>
                    <div className="text-sm text-gray-400">Support</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-400 mb-2">Secure</div>
                    <div className="text-sm text-gray-400">Platform</div>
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

          {/* Right Side - Login Form */}
          <div className="p-8 flex flex-col justify-center overflow-y-auto">
            <div className="max-w-md mx-auto w-full">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Sign In to Your Account</h2>
                <p className="text-gray-600">Access your Sage POS dashboard</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
                    <i className="ri-error-warning-line mr-2"></i>
                    <div>{error}</div>
                  </div>
                )}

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

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      <i className={`ri-eye${showPassword ? '-off' : ''}-line`}></i>
                    </button>
                  </div>
                </div>

                {/* Remember Me and Forgot Password */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      checked={formData.rememberMe}
                      onChange={(e) => handleInputChange('rememberMe', e.target.checked)}
                      className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                    />
                    <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-700">
                      Remember me
                    </label>
                  </div>
                  <Link
                    href="/forgot-password"
                    className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-500 text-white py-3 px-4 rounded-lg hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <i className="ri-loader-4-line animate-spin mr-2"></i>
                      Signing In...
                    </span>
                  ) : (
                    'Sign In'
                  )}
                </button>

                {/* Social Login Options */}
               

                {/* Signup Link */}
                <div className="text-center">
                  <p className="text-gray-600">
                    Don&apos;t have an account?{' '}
                    <Link href="/signup" className="text-emerald-600 hover:text-emerald-700 font-semibold">
                      Sign up here!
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