'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function ForgotPassword() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!email) {
        setError('Please enter your email address')
        setLoading(false)
        return
      }

      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send reset email')
      }

      setSuccess(true)
      toast.success('Password reset code sent! Please check your email.')

    } catch (error) {
      console.error('Forgot password error:', error)
      setError(error.message || 'Failed to send reset email. Please try again.')
      toast.error(error.message || 'Failed to send reset email. Please try again.')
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
                  Forgot Your Password?
                </h2>
                <p className="text-lg text-gray-300 leading-relaxed">
                  Don't worry! Enter your email address and we'll send you a verification code
                  to reset your password.
                </p>

                <div className="grid grid-cols-2 gap-6 mt-8">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-400 mb-2">Quick</div>
                    <div className="text-sm text-gray-400">Recovery</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-emerald-400 mb-2">Secure</div>
                    <div className="text-sm text-gray-400">Process</div>
                  </div>
                </div>

                <div className="mt-8 p-6 bg-gray-800 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-100 mb-3">Password Reset Steps</h3>
                  <ul className="text-left space-y-2 text-gray-300">
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      Enter your email address
                    </li>
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      Receive verification code
                    </li>
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      Verify and reset password
                    </li>
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      Login with new credentials
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Forgot Password Form */}
          <div className="p-8 flex flex-col justify-center overflow-y-auto">
            <div className="max-w-md mx-auto w-full">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Reset Password</h2>
                <p className="text-gray-600">Enter your email to receive a verification code</p>
              </div>

              {success ? (
                <div className="space-y-6">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 text-center">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="ri-mail-check-line text-3xl text-emerald-600"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Check Your Email</h3>
                    <p className="text-gray-600 mb-4">
                      We've sent a verification code to <strong>{email}</strong>
                    </p>
                    <p className="text-sm text-gray-500 mb-6">
                      Please check your inbox and enter the code to reset your password.
                    </p>
                    <Link
                      href={`/reset-password?email=${encodeURIComponent(email)}`}
                      className="inline-block bg-emerald-500 text-white px-6 py-3 rounded-lg hover:bg-emerald-600 transition-colors font-medium"
                    >
                      Enter Verification Code
                    </Link>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-gray-600">
                      Didn't receive the email?{' '}
                      <button
                        onClick={() => setSuccess(false)}
                        className="text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        Try again
                      </button>
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                      <div className="flex items-center">
                        <i className="ri-error-warning-line mr-2"></i>
                        <span>{error}</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <i className="ri-mail-line text-gray-400"></i>
                      </div>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          if (error) setError('')
                        }}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-colors"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-emerald-500 text-white py-3 px-4 rounded-lg hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <i className="ri-loader-4-line animate-spin mr-2"></i>
                        Sending...
                      </span>
                    ) : (
                      'Send Verification Code'
                    )}
                  </button>

                  <div className="text-center space-y-3">
                    <Link
                      href="/login"
                      className="text-emerald-600 hover:text-emerald-700 font-medium text-sm flex items-center justify-center"
                    >
                      <i className="ri-arrow-left-line mr-1"></i>
                      Back to Login
                    </Link>
                  </div>
                </form>
              )}

              <div className="mt-8 pt-8 border-t border-gray-200">
                <p className="text-center text-sm text-gray-600">
                  Don't have an account?{' '}
                  <Link href="/signup" className="text-emerald-600 hover:text-emerald-700 font-medium">
                    Sign up
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
