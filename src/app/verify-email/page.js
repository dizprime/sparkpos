'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'

function VerifyEmailForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email')

  const [verificationCode, setVerificationCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [timer, setTimer] = useState(0)

  useEffect(() => {
    if (!email) {
      router.push('/signup')
    }
  }, [email, router])

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(timer - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [timer])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!verificationCode || verificationCode.length !== 6) {
        setError('Please enter a valid 6-digit verification code')
        setLoading(false)
        return
      }

      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          verificationCode
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Verification failed')
      }

      setSuccess('Email verified successfully! Redirecting to login...')
      toast.success('Email verified successfully!')
      
      setTimeout(() => {
        router.push('/login')
      }, 2000)

    } catch (error) {
      console.error('Verification error:', error)
      setError(error.message || 'Failed to verify email. Please try again.')
      toast.error(error.message || 'Failed to verify email. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendCode = async () => {
    setResending(true)
    setError('')

    try {
      // This would need a resend verification endpoint
      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      if (!response.ok) {
        throw new Error('Failed to resend verification code')
      }

      setSuccess('Verification code sent! Please check your email.')
      setTimer(60) // 60 second cooldown
      toast.success('Verification code sent! Please check your email.')
      
    } catch (error) {
      setError('Failed to resend code. Please try again.')
      toast.error('Failed to resend code. Please try again.')
    } finally {
      setResending(false)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!email) {
    return null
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
                  Almost There!
                </h2>
                <p className="text-lg text-gray-300 leading-relaxed">
                  We've sent a 6-digit verification code to your email address. 
                  Please enter it below to complete your registration.
                </p>

                <div className="mt-8 p-6 bg-gray-800 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-100 mb-3">What's Next?</h3>
                  <ul className="text-left space-y-2 text-gray-300">
                    <li className="flex items-center">
                      <i className="ri-mail-line text-emerald-400 mr-2"></i>
                      Check your email inbox
                    </li>
                    <li className="flex items-center">
                      <i className="ri-number-1 text-emerald-400 mr-2"></i>
                      Enter the 6-digit code
                    </li>
                    <li className="flex items-center">
                      <i className="ri-check-line text-emerald-400 mr-2"></i>
                      Start using Sage POS
                    </li>
                    <li className="flex items-center">
                      <i className="ri-refresh-line text-emerald-400 mr-2"></i>
                      Check spam folder if needed
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Verification Form */}
          <div className="p-8 flex flex-col justify-center overflow-y-auto">
            <div className="max-w-md mx-auto w-full">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Verify Your Email</h2>
                <p className="text-gray-600">
                  We sent a verification code to<br />
                  <span className="font-semibold text-emerald-600">{email}</span>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
                    <i className="ri-error-warning-line mr-2"></i>
                    {error}
                  </div>
                )}

                {/* Success Message */}
                {success && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
                    <i className="ri-check-line mr-2"></i>
                    {success}
                  </div>
                )}

                {/* Verification Code Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    required
                    value={verificationCode}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6)
                      setVerificationCode(value)
                      if (error) setError('')
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors text-center text-2xl font-mono tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                  />
                  <p className="text-sm text-gray-500 text-center mt-2">
                    Enter the 6-digit code from your email
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || verificationCode.length !== 6}
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors shadow-md ${
                    loading || verificationCode.length !== 6
                      ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Verifying...
                    </div>
                  ) : (
                    'Verify Email'
                  )}
                </button>

                {/* Resend Code */}
                <div className="text-center">
                  <p className="text-gray-600 mb-2">
                    Didn't receive the code?
                  </p>
                  {timer > 0 ? (
                    <p className="text-gray-500">
                      Resend available in {formatTime(timer)}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={resending}
                      className="text-emerald-600 hover:text-emerald-700 font-semibold disabled:opacity-50"
                    >
                      {resending ? 'Sending...' : 'Resend Code'}
                    </button>
                  )}
                </div>

                {/* Back to Signup */}
                <div className="text-center pt-4 border-t border-gray-200">
                  <p className="text-gray-600">
                    Wrong email address?{' '}
                    <Link href="/signup" className="text-emerald-600 hover:text-emerald-700 font-semibold">
                      Go Back to Signup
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

export default function VerifyEmail() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <i className="ri-loader-4-line animate-spin text-4xl text-emerald-600"></i>
        </div>
      </div>
    }>
      <VerifyEmailForm />
    </Suspense>
  )
}