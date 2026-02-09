'use client'

import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Sidebar from '../../components/Sidebar'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'
import PageLoader from '../../components/PageLoader'
import { useRouter } from 'next/navigation'
import dayjs from 'dayjs'

export default function Account() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [activeTab, setActiveTab] = useState('profile')
  const router = useRouter()
  const [showSagePopup, setShowSagePopup] = useState(false)
  const [showEditProfilePopup, setShowEditProfilePopup] = useState(false)
  const [showChangePasswordPopup, setShowChangePasswordPopup] = useState(false)
  const [editProfileData, setEditProfileData] = useState({
    firstName: '',
    lastName: '',
    mobileNumber: '',
    telephoneNumber: '',
    country: ''
  })
  const [editProfileLoading, setEditProfileLoading] = useState(false)
  const [editProfileError, setEditProfileError] = useState('')
  const [userData, setUserData] = useState(null)
  const [userDataLoading, setUserDataLoading] = useState(true)
  const [changePasswordData, setChangePasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [changePasswordLoading, setChangePasswordLoading] = useState(false)
  const [changePasswordError, setChangePasswordError] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [contactDetailsData, setContactDetailsData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    telephoneNumber: ''
  })
  const [contactDetailsLoading, setContactDetailsLoading] = useState(false)
  const [contactDetailsError, setContactDetailsError] = useState('')
  const [billingInfoData, setBillingInfoData] = useState({
    streetAddress: '',
    city: '',
    stateProvince: '',
    postalCode: '',
    country: '',
    contactName: '',
    contactEmail: '',
    contactPhone: ''
  })
  const [billingInfoLoading, setBillingInfoLoading] = useState(false)
  const [billingInfoError, setBillingInfoError] = useState('')
  const [billingInfoLoaded, setBillingInfoLoaded] = useState(false)
  const [sageLoginData, setSageLoginData] = useState({
    sageUsername: '',
    sagePassword: ''
  })
  const [sageLoginLoading, setSageLoginLoading] = useState(false)
  const [sageLoginError, setSageLoginError] = useState('')
  const [sageLoginLoaded, setSageLoginLoaded] = useState(false)
  const [showSagePassword, setShowSagePassword] = useState(false)
  
  // Subscription and Payment states
  const [mySubscription, setMySubscription] = useState(null)
  const [plan, setPlan] = useState('Free Trial')
  const [paymentHistory, setPaymentHistory] = useState([])
  const [subscriptionLoading, setSubscriptionLoading] = useState(true)
  
  const [dontShowSagePopup, setDontShowSagePopup] = useState(() => {
    // Initialize from localStorage
    if (typeof window !== 'undefined') {
      return localStorage.getItem('dontShowSagePopup') === 'true'
    }
    return false
  })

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

  // Load user data from API
  useEffect(() => {
    const loadUserData = async () => {
      setUserDataLoading(true)
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          console.error('No auth token found')
          setUserDataLoading(false)
          return
        }

        const response = await axios.get('/api/user/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.data && response.data.user) {
          setUserData(response.data.user)
        }
      } catch (error) {
        console.error('Error loading user data:', error)
        // Fallback to localStorage if API fails
        try {
          const userDataString = localStorage.getItem('user')
          if (userDataString) {
            const parsedUserData = JSON.parse(userDataString)
            setUserData(parsedUserData)
          }
        } catch (fallbackError) {
          console.error('Fallback error:', fallbackError)
        }
      } finally {
        setUserDataLoading(false)
      }
    }

    loadUserData()
  }, [])

  // Show guided popup on page load (if not disabled)
  useEffect(() => {
    if (!dontShowSagePopup) {
      // Small delay to ensure page is fully loaded
      const timer = setTimeout(() => {
        setShowSagePopup(true)
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [dontShowSagePopup])

  // Initialize contact details form when user data loads
  useEffect(() => {
    if (userData) {
      setContactDetailsData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        email: userData.email || '',
        mobileNumber: userData.mobileNumber || '',
        telephoneNumber: userData.telephoneNumber || ''
      })
    }
  }, [userData])

  // Load billing information
  useEffect(() => {
    const loadBillingInfo = async () => {
      if (!userData) return

      try {
        const token = localStorage.getItem('token')
        if (!token) return

        const response = await axios.get('/api/billing', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.data && response.data.billingInfo) {
          setBillingInfoData({
            streetAddress: response.data.billingInfo.streetAddress || '',
            city: response.data.billingInfo.city || '',
            stateProvince: response.data.billingInfo.stateProvince || '',
            postalCode: response.data.billingInfo.postalCode || '',
            country: response.data.billingInfo.country || '',
            contactName: response.data.billingInfo.contactName || '',
            contactEmail: response.data.billingInfo.contactEmail || '',
            contactPhone: response.data.billingInfo.contactPhone || ''
          })
        }
      } catch (error) {
        // Billing info not found is not an error, just leave form empty
        console.log('No billing info found for user')
      } finally {
        setBillingInfoLoaded(true)
      }
    }

    loadBillingInfo()
  }, [userData])

  // Load Sage login details
  useEffect(() => {
    const loadSageLogin = async () => {
      if (!userData) return

      try {
        const token = localStorage.getItem('token')
        if (!token) return

        const response = await axios.get('/api/sage-login', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.data) {
          setSageLoginData({
            sageUsername: response.data.sageUsername || '',
            sagePassword: response.data.sagePassword || ''
          })
        }
      } catch (error) {
        // Sage login details not found is not an error, just leave form empty
        console.log('No Sage login details found for user')
      } finally {
        setSageLoginLoaded(true)
      }
    }

    loadSageLogin()
  }, [userData])

  // Load subscription data and payment history
  useEffect(() => {
    const fetchSubscriptionData = async () => {
      if (!userData) return
      
      setSubscriptionLoading(true)
      try {
        // Fetch user's subscription transaction
        const token = localStorage.getItem('token')
        const response = await axios.get('/api/payments/mysubscription', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.data && response.data.transaction) {
          setMySubscription(response.data.transaction)
          if (response.data.transaction.status === 'success') {
            setPlan('Subscribed')
          }
        }
      } catch (error) {
        console.log('No subscription found for user:', error.response?.data?.error || error.message)
        // Set default values if no subscription exists
        setMySubscription({
          reference: 'N/A',
          amount: 0,
          currency: 'ZAR',
          status: 'trial',
          card_type: '-',
          card_last4: '-',
          bank: '-',
          paid_at: null
        })
        setPlan('Free Trial')
      } finally {
        setSubscriptionLoading(false)
      }
    }

    const fetchPaymentHistory = async () => {
      if (!userData?.email) return

      try {
        const token = localStorage.getItem('token')
        const response = await axios.get('/api/payments/history', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.data && response.data.transactions) {
          setPaymentHistory(response.data.transactions)
        } else {
          setPaymentHistory([])
        }
      } catch (error) {
        console.error('Error fetching payment history:', error.response?.data || error.message)
        setPaymentHistory([])
      }
    }

    if (activeTab === 'payments') {
      fetchSubscriptionData()
      fetchPaymentHistory()
    }
  }, [userData, activeTab])

  // Subscribe function using Paystack
  const handleSubscribe = () => {
    if (!userData?._id || !userData?.email) {
      toast.error('User not found. Please login again.')
      return
    }

    const handler = window.PaystackPop.setup({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
      email: userData.email,
      plan: process.env.NEXT_PUBLIC_PAYSTACK_PLAN_CODE,
      onClose: () => toast.error('Payment closed'),
      callback: async (response) => {
        toast.success(`Payment complete! Reference: ${response.reference}`)

        try {
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              reference: response.reference,
              userId: userData._id,
            }),
          })

          const data = await verifyRes.json()

          if (!data.success) {
            toast.error('Verification failed: ' + (data.error || 'Unknown error'))
          } else {
            toast.success('Transaction verified & saved successfully!')
            // Refresh subscription data
            setActiveTab('profile') // Trigger re-render
            setTimeout(() => setActiveTab('payments'), 100)
          }
        } catch (err) {
          console.error('Verify request failed:', err)
          toast.error('Error verifying transaction')
        }
      },
    })

    handler.openIframe()
  }

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  const handleClosePopup = () => {
    setShowSagePopup(false)
  }

  const handleDontShowAgain = () => {
    setDontShowSagePopup(true)
    localStorage.setItem('dontShowSagePopup', 'true')
    setShowSagePopup(false)
  }

  const handleEditProfileClick = () => {
    if (userData) {
      setEditProfileData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        mobileNumber: userData.mobileNumber || '',
        telephoneNumber: userData.telephoneNumber || '',
        country: userData.country || ''
      })
    }
    setEditProfileError('')
    setShowEditProfilePopup(true)
  }

  const handleCloseEditProfilePopup = () => {
    setShowEditProfilePopup(false)
    setEditProfileError('')
  }

  const handleEditProfileSubmit = async (e) => {
    e.preventDefault()
    setEditProfileLoading(true)
    setEditProfileError('')

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setEditProfileError('Authentication token not found. Please log in again.')
        return
      }

      const response = await axios.put('/api/user/profile', editProfileData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.data && response.data.user) {
        setUserData(response.data.user)
        // Update localStorage with new user data
        localStorage.setItem('user', JSON.stringify(response.data.user))
        setShowEditProfilePopup(false)
        toast.success('Profile updated successfully!')
      }
    } catch (error) {
      console.error('Edit profile error:', error)
      if (error.response && error.response.data && error.response.data.error) {
        setEditProfileError(error.response.data.error)
        toast.error(error.response.data.error)
      } else {
        setEditProfileError('Failed to update profile. Please try again.')
        toast.error('Failed to update profile. Please try again.')
      }
    } finally {
      setEditProfileLoading(false)
    }
  }

  const handleEditProfileInputChange = (field, value) => {
    setEditProfileData(prev => ({ ...prev, [field]: value }))
    if (editProfileError) setEditProfileError('')
  }

  const handleChangePasswordClick = () => {
    setShowChangePasswordPopup(true)
  }

  const handleCloseChangePasswordPopup = () => {
    setShowChangePasswordPopup(false)
    setChangePasswordError('')
    setChangePasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })
  }

  const handleChangePasswordInputChange = (field, value) => {
    setChangePasswordData(prev => ({ ...prev, [field]: value }))
    if (changePasswordError) setChangePasswordError('')
  }

  const validatePassword = (password) => {
    const minLength = password.length >= 8
    const hasUpperCase = /[A-Z]/.test(password)
    const hasLowerCase = /[a-z]/.test(password)
    const hasNumbers = /\d/.test(password)
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)
    
    return minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar
  }

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault()
    setChangePasswordLoading(true)
    setChangePasswordError('')

    try {
      // Validation
      if (!changePasswordData.currentPassword || !changePasswordData.newPassword || !changePasswordData.confirmPassword) {
        setChangePasswordError('Please fill in all fields')
        setChangePasswordLoading(false)
        return
      }

      if (changePasswordData.newPassword !== changePasswordData.confirmPassword) {
        setChangePasswordError('New passwords do not match')
        setChangePasswordLoading(false)
        return
      }

      if (!validatePassword(changePasswordData.newPassword)) {
        setChangePasswordError('Password does not meet requirements')
        setChangePasswordLoading(false)
        return
      }

      const token = localStorage.getItem('token')
      if (!token) {
        setChangePasswordError('Authentication token not found. Please log in again.')
        setChangePasswordLoading(false)
        return
      }

      const response = await axios.put('/api/auth/change-password', {
        currentPassword: changePasswordData.currentPassword,
        newPassword: changePasswordData.newPassword
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.data && response.data.message) {
        toast.success('Password changed successfully!')
        setShowChangePasswordPopup(false)
        setChangePasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
      }
    } catch (error) {
      console.error('Change password error:', error)
      if (error.response && error.response.data && error.response.data.error) {
        setChangePasswordError(error.response.data.error)
        toast.error(error.response.data.error)
      } else {
        setChangePasswordError('Failed to change password. Please try again.')
        toast.error('Failed to change password. Please try again.')
      }
    } finally {
      setChangePasswordLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      // Call logout API to clear server-side session
      await axios.post('/api/auth/logout')
    } catch (error) {
      console.error('Logout API error:', error)
      // Continue with client-side logout even if API fails
    }

    // Clear local storage
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    // Show success message
    toast.success('Logged out successfully!')

    // Redirect to login page
    router.push('/login')
  }

  const handleContactDetailsSubmit = async (e) => {
    e.preventDefault()
    setContactDetailsLoading(true)
    setContactDetailsError('')

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setContactDetailsError('Authentication token not found. Please log in again.')
        return
      }

      const response = await axios.put('/api/user/profile', contactDetailsData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.data && response.data.user) {
        setUserData(response.data.user)
        // Update localStorage with new user data
        localStorage.setItem('user', JSON.stringify(response.data.user))
        toast.success('Contact details updated successfully!')
      }
    } catch (error) {
      console.error('Contact details update error:', error)
      if (error.response && error.response.data && error.response.data.error) {
        setContactDetailsError(error.response.data.error)
        toast.error(error.response.data.error)
      } else {
        setContactDetailsError('Failed to update contact details. Please try again.')
        toast.error('Failed to update contact details. Please try again.')
      }
    } finally {
      setContactDetailsLoading(false)
    }
  }

  const handleContactDetailsInputChange = (field, value) => {
    setContactDetailsData(prev => ({ ...prev, [field]: value }))
    if (contactDetailsError) setContactDetailsError('')
  }

  const handleBillingInfoSubmit = async (e) => {
    e.preventDefault()
    setBillingInfoLoading(true)
    setBillingInfoError('')

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setBillingInfoError('Authentication token not found. Please log in again.')
        return
      }

      const response = await axios.post('/api/billing', billingInfoData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.data && response.data.billingInfo) {
        toast.success('Billing information saved successfully!')
      }
    } catch (error) {
      console.error('Billing info save error:', error)
      if (error.response && error.response.data && error.response.data.error) {
        setBillingInfoError(error.response.data.error)
        toast.error(error.response.data.error)
      } else {
        setBillingInfoError('Failed to save billing information. Please try again.')
        toast.error('Failed to save billing information. Please try again.')
      }
    } finally {
      setBillingInfoLoading(false)
    }
  }

  const handleBillingInfoInputChange = (field, value) => {
    setBillingInfoData(prev => ({ ...prev, [field]: value }))
    if (billingInfoError) setBillingInfoError('')
  }

  const handleSageLoginSubmit = async (e) => {
    e.preventDefault()
    setSageLoginLoading(true)
    setSageLoginError('')

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setSageLoginError('Authentication token not found. Please log in again.')
        return
      }

      const response = await axios.put('/api/sage-login', sageLoginData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.data && response.data.message) {
        toast.success('Sage login details updated successfully!')
      }
    } catch (error) {
      console.error('Sage login update error:', error)
      if (error.response && error.response.data && error.response.data.error) {
        setSageLoginError(error.response.data.error)
        toast.error(error.response.data.error)
      } else {
        setSageLoginError('Failed to update Sage login details. Please try again.')
        toast.error('Failed to update Sage login details. Please try again.')
      }
    } finally {
      setSageLoginLoading(false)
    }
  }

  const handleSageLoginInputChange = (field, value) => {
    setSageLoginData(prev => ({ ...prev, [field]: value }))
    if (sageLoginError) setSageLoginError('')
  }

  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'payments', label: 'Payments & Subscription' },
    { id: 'contact', label: 'Contact Details' },
    { id: 'billing', label: 'Billing Information' },
    { id: 'sage-login', label: 'Sage Login Details' },
  ]

  // Show loader while data is loading
  if (userDataLoading) {
    return <PageLoader />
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
            <h1 className="text-2xl font-medium text-gray-900">My Account</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Link href="/" className="hover:text-emerald-600">Dashboard</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Account</span>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="flex justify-between items-center mb-8 bg-white rounded-lg border border-gray-200 p-4">
            {/* Left Side Tabs */}
            <div className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Right Side Button */}
            <div className="relative">
              <button 
                onClick={() => setActiveTab('sage-login')}
                className="px-6 py-2 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium"
              >
                Connect with Sage
              </button>

              {/* Sage Connection Popup */}
              {showSagePopup && (
                <div className="absolute top-full right-0 mt-2 w-96 bg-yellow-50 rounded-lg shadow-xl border border-yellow-500 z-50">
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">Connect with Sage</h3>
                      <button
                        onClick={handleClosePopup}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <i className="ri-close-line text-xl"></i>
                      </button>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-start space-x-3 mb-3">
                        <div className="shrink-0 w-8 h-8 bg-yellow-100 border border-yellow-600 rounded-full flex items-center justify-center">
                          <i className="ri-lightbulb-line text-yellow-600"></i>
                        </div>
                        <div>
                          <p className="text-gray-600 text-sm leading-relaxed">
                            Click the &quot;Connect with Sage&quot; button above to connect Sage POS with resellers.accounting.sageone.co.za for enhanced accounting integration.
                          </p>
                        </div>
                      </div>

                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <h5 className="font-medium text-yellow-800 mb-2 text-sm">What you can do:</h5>
                        <ul className="text-xs text-yellow-700 space-y-1">
                          <li>• Sync sales data with Sage One accounting</li>
                          <li>• Automated invoice generation</li>
                          <li>• Real-time financial reporting</li>
                          <li>• Unified business management</li>
                        </ul>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={handleDontShowAgain}
                        className="px-3 py-1 text-xs text-gray-600 hover:text-gray-800 transition-colors"
                      >
                        Don&apos;t show again
                      </button>
                      <button
                        onClick={handleClosePopup}
                        className="px-3 py-1 bg-emerald-500 text-white text-xs rounded-md hover:bg-emerald-600 transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tab Content */}
          <div className="">
            {activeTab === 'profile' && (
              <div>
                {/* Enhanced Top Section */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h2>
                      <p className="text-gray-600 text-lg">Manage your account settings, security preferences, and personal information</p>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-semibold shadow-md"
                    >
                      <i className="ri-logout-box-line mr-2"></i>
                      Logout
                    </button>
                  </div>
                </div>

                {/* Two Separate Cards Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-8 gap-8 mb-8">
                  {/* Left Card - Profile Information */}
                  <div className="bg-white col-span-5 rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-6 border-b border-gray-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">Profile Information</h3>
                          <p className="text-gray-600 text-sm">Update your personal information and account details</p>
                        </div>
                        <button
                          onClick={handleEditProfileClick}
                          className="px-4 py-2 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium shadow-sm"
                        >
                          <i className="ri-edit-line mr-1"></i>
                          Edit Profile
                        </button>
                      </div>
                    </div>

                    <div className="p-6">
                      {/* Profile Avatar and Name */}
                      <div className="flex items-center gap-6 mb-6">
                        <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                          {userData ? `${userData.firstName?.[0] || ''}${userData.lastName?.[0] || ''}`.toUpperCase() : 'U'}
                        </div>
                        <div>
                          <h4 className="text-xl font-semibold text-gray-900">
                            {userData ? `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || 'User' : 'Loading...'}
                          </h4>
                          <p className="text-gray-600 text-lg">{userData?.email || 'Loading...'}</p>
                        </div>
                      </div>

                      {/* Profile Fields */}
                      <div className="grid grid-cols-1 gap-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                            <p className="text-gray-900 font-medium">{userData?.firstName || 'Not provided'}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                            <p className="text-gray-900 font-medium">{userData?.lastName || 'Not provided'}</p>
                          </div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                          <p className="text-gray-900 font-medium">{userData?.email || 'Not provided'}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                          <p className="text-gray-900 font-medium">{userData?.mobileNumber || 'Not provided'}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Telephone Number</label>
                          <p className="text-gray-900 font-medium">{userData?.telephoneNumber || 'Not provided'}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                            <p className="text-gray-900 font-medium">{userData?.country || 'Not provided'}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Where You Found Us</label>
                            <p className="text-gray-900 font-medium">{userData?.whereYouFoundUs || 'Not provided'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Card - Account Status */}
                  <div className="bg-white col-span-3 rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-6 border-b border-gray-200">
                      <h3 className="text-xl font-semibold text-gray-900">Account Status</h3>
                      <p className="text-gray-600 text-sm">Your account security and activity overview</p>
                    </div>

                    <div className="p-6 space-y-4">
                      {/* Email Verification Alert */}
                      {userData && !userData.emailVerified && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                          <div className="flex items-start space-x-3">
                            <div className="shrink-0 w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                              <i className="ri-alert-line text-yellow-600 text-lg"></i>
                            </div>
                            <div>
                              <h4 className="font-semibold text-yellow-800 mb-1">Email Not Verified</h4>
                              <p className="text-yellow-700 text-sm">Please verify your email address to secure your account.</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Email Verified Card */}
                      {userData && userData.emailVerified && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex items-start space-x-3">
                            <div className="shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <i className="ri-mail-check-line text-green-600 text-lg"></i>
                            </div>
                            <div>
                              <h4 className="font-semibold text-green-800 mb-1">Email Verified</h4>
                              <p className="text-green-700 text-sm">Your email address has been successfully verified.</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Member Since */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <i className="ri-calendar-line text-blue-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-blue-800 mb-1">Member Since</h4>
                            <p className="text-blue-700 text-sm">
                              {userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : 'Not available'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Last Login */}
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <i className="ri-time-line text-green-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-green-800 mb-1">Last Login</h4>
                            <p className="text-green-700 text-sm">
                              {userData?.lastLogin ? new Date(userData.lastLogin).toLocaleString() : 'Not available'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Separate Security & Privacy Card */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-xl font-semibold text-gray-900">Security & Privacy</h3>
                    <p className="text-gray-600 text-sm">Manage your account security settings</p>
                  </div>

                  <div className="p-6">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start space-x-4">
                          <div className="shrink-0 w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                            <i className="ri-shield-line text-yellow-600 text-xl"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-yellow-800 mb-2">Password Security</h4>
                            <p className="text-yellow-700 text-sm leading-relaxed">Your password was last updated 90 days ago. Consider updating it for better security.</p>
                          </div>
                        </div>
                        <button 
                          onClick={handleChangePasswordClick}
                          className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm font-medium shadow-md flex items-center gap-2"
                        >
                          <i className="ri-lock-line"></i>
                          Change Password
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'payments' && (
              <div>
                {subscriptionLoading ? (
                  <div className="flex justify-center items-center py-12">
                    <PageLoader />
                  </div>
                ) : (
                  <>
                    {/* Two Separate Cards Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-7 gap-8 mb-8">
                      {/* Left Card - Subscription Details */}
                      <div className="bg-white col-span-4 rounded-lg border border-gray-200 shadow-sm">
                        <div className="p-6 border-b border-gray-200">
                          <h3 className="text-xl font-semibold text-gray-900">Subscription Details</h3>
                          <p className="text-gray-600 text-sm">Your current subscription and package information</p>
                        </div>

                        <div className="p-6 space-y-6">
                          {/* Highlighted Subscription */}
                          <div className={`${plan === 'Subscribed' ? 'bg-emerald-50 border-emerald-200' : 'bg-yellow-50 border-yellow-200'} border-2 rounded-lg p-4`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className={`w-10 h-10 ${plan === 'Subscribed' ? 'bg-emerald-500' : 'bg-yellow-500'} rounded-full flex items-center justify-center`}>
                                  <i className={`${plan === 'Subscribed' ? 'ri-vip-crown-line' : 'ri-time-line'} text-white`}></i>
                                </div>
                                <div>
                                  <h4 className={`font-semibold ${plan === 'Subscribed' ? 'text-emerald-800' : 'text-yellow-800'}`}>
                                    {plan === 'Subscribed' ? 'Professional Plan' : 'Free Trial'}
                                  </h4>
                                  <p className={`${plan === 'Subscribed' ? 'text-emerald-600' : 'text-yellow-600'} text-sm`}>
                                    {plan === 'Subscribed' ? 'Billed monthly' : 'Trial period'}
                                  </p>
                                  {plan === 'Subscribed' && mySubscription?.paid_at && (
                                    <p className="text-emerald-600 text-sm">
                                      Next billing: {dayjs(mySubscription.paid_at).add(1, 'month').format('MMM DD, YYYY')}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className={`text-2xl font-bold ${plan === 'Subscribed' ? 'text-emerald-600' : 'text-yellow-600'}`}>
                                  {plan === 'Subscribed' ? `ZAR ${mySubscription?.amount || 120}` : 'FREE'}
                                </div>
                                <div className={`text-sm ${plan === 'Subscribed' ? 'text-emerald-600' : 'text-yellow-600'}`}>
                                  {plan === 'Subscribed' ? 'per month' : 'trial'}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Registration and Package Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Registration Information */}
                            <div className="space-y-3 bg-gray-50 border border-gray-100 rounded-lg p-4">
                              <h5 className="font-semibold text-gray-900 border-b border-gray-200 pb-2">Registration Information</h5>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Registered Name:</span>
                                  <span className="text-sm font-medium">{userData ? `${userData.firstName} ${userData.lastName}` : 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Registration Date:</span>
                                  <span className="text-sm font-medium">{userData?.createdAt ? dayjs(userData.createdAt).format('MMM DD, YYYY') : 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Expiry Date:</span>
                                  <span className="text-sm font-medium">{userData?.subscriptionExpireDate ? dayjs(userData.subscriptionExpireDate).format('MMM DD, YYYY') : 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Country:</span>
                                  <span className="text-sm font-medium">{userData?.country || 'Not provided'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Version:</span>
                                  <span className="text-sm font-medium">v2.1.4</span>
                                </div>
                              </div>
                            </div>

                            {/* Current Package */}
                            <div className="space-y-3 bg-gray-50 border border-gray-100 rounded-lg p-4">
                              <h5 className="font-semibold text-gray-900 border-b border-gray-200 pb-2">Current Package</h5>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Product Type:</span>
                                  <span className="text-sm font-medium">{plan === 'Subscribed' ? 'Professional' : 'Free Trial'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Payment Plan:</span>
                                  <span className="text-sm font-medium">{userData?.paymentPlan || plan}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">Company Licenses:</span>
                                  <span className="text-sm font-medium">{plan === 'Subscribed' ? '5' : '1'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-600">User Licenses:</span>
                                  <span className="text-sm font-medium">{plan === 'Subscribed' ? '25' : '2'}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                            {plan !== 'Subscribed' ? (
                              <button 
                                onClick={handleSubscribe}
                                className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
                              >
                                <i className="ri-arrow-up-line mr-1"></i>
                                Subscribe Now
                              </button>
                            ) : (
                              <>
                                <button 
                                  onClick={handleSubscribe}
                                  className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors text-sm font-medium"
                                >
                                  <i className="ri-arrow-up-line mr-1"></i>
                                  Upgrade Plan
                                </button>
                                <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium">
                                  <i className="ri-exchange-line mr-1"></i>
                                  Change Plan
                                </button>
                                <button className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium">
                                  <i className="ri-close-line mr-1"></i>
                                  Cancel Subscription
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Card - Payment Method */}
                      <div className="bg-white col-span-3 rounded-lg border border-gray-200 shadow-sm">
                        <div className="p-6 border-b border-gray-200">
                          <h3 className="text-xl font-semibold text-gray-900">Payment Method</h3>
                          <p className="text-gray-600 text-sm">Your current payment method and billing information</p>
                        </div>

                        <div className="p-6">
                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                            <h4 className="font-semibold text-gray-800 mb-3">{plan}</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-700">Recurring Payment Method:</span>
                                <span className="font-medium text-gray-800">Paystack - Secure Payment</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-700">Card Type:</span>
                                <span className="font-medium text-gray-800 uppercase">{mySubscription?.card_type || mySubscription?.card_brand || '-'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-700">Card / Account Number:</span>
                                <span className="font-medium text-gray-800">**** **** **** {mySubscription?.card_last4 || '-'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-700">Bank:</span>
                                <span className="font-medium text-gray-800 capitalize">{mySubscription?.bank || '-'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-700">Currency:</span>
                                <span className="font-medium text-gray-800">{mySubscription?.currency || 'ZAR'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-700">Last Paid At:</span>
                                <span className="font-medium text-gray-800">
                                  {mySubscription?.paid_at ? dayjs(mySubscription.paid_at).format('MMM DD, YYYY') : 'N/A'}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-700">Last Payment Amount:</span>
                                <span className="font-medium text-gray-800">{mySubscription?.currency || 'ZAR'} {mySubscription?.amount || '-'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Next Payment Due */}
                          {plan === 'Subscribed' && mySubscription?.paid_at && (
                            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
                              <div className="text-center">
                                <h5 className="font-semibold text-yellow-800 mb-2">Next Payment Due</h5>
                                <p className="text-yellow-700 text-sm mb-2">
                                  by {dayjs(mySubscription.paid_at).add(1, 'month').format('MMMM DD, YYYY')}
                                </p>
                                <p className="text-yellow-600 text-xs mb-3">(Amount may vary according to subscription changes)</p>
                                <div className="text-3xl font-bold text-yellow-600">
                                  {mySubscription?.currency || 'ZAR'} {mySubscription?.amount || 120}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Payment History Table */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                      <div className="p-6 border-b border-gray-200">
                        <h3 className="text-xl font-semibold text-gray-900">Payment History</h3>
                        <p className="text-gray-600 text-sm">View all your past payments and transactions</p>
                      </div>

                      <div className="p-6">
                        <div className="overflow-x-auto">
                          {paymentHistory.length > 0 ? (
                            <table className="w-full">
                              <thead>
                                <tr className="border-b border-gray-200">
                                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Description</th>
                                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount</th>
                                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                                  <th className="text-left py-3 px-4 font-semibold text-gray-900">Method</th>
                                </tr>
                              </thead>
                              <tbody>
                                {paymentHistory.map((tx, index) => (
                                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="py-3 px-4 text-sm text-gray-900">
                                      {dayjs(tx.paid_at || tx.created_at).format('MMM DD, YYYY')}
                                    </td>
                                    <td className="py-3 px-4 text-sm text-gray-900">
                                      Monthly Subscription - Professional Plan
                                    </td>
                                    <td className="py-3 px-4 text-sm font-medium text-gray-900">
                                      {tx.currency} {(tx.amount / 100).toFixed(2)}
                                    </td>
                                    <td className="py-3 px-4">
                                      <span className={`px-2 py-1 ${tx.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} text-xs rounded-full`}>
                                        {tx.status === 'success' ? 'Completed' : 'Failed'}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-sm text-gray-900">
                                      {tx.authorization?.card_type || 'Card'} ****{tx.authorization?.last4 || '****'}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <div className="text-center py-8 text-gray-500">
                              <i className="ri-file-list-3-line text-4xl mb-2"></i>
                              <p>No payment history found</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'contact' && (
              <div>
                {/* Top Section */}
            

                {/* Two Separate Cards Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-7 gap-8">
                  {/* Left Card - Contact Details Form */}
                  <div className="bg-white col-span-4 rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-6 border-b border-gray-200">
                      <h3 className="text-xl font-semibold text-gray-900">Contact Details</h3>
                      <p className="text-gray-600 text-sm">Update your personal contact information</p>
                    </div>

                    <div className="p-6">
                      <form onSubmit={handleContactDetailsSubmit} className="space-y-6">
                        
                        {/* Error Message */}
                        {contactDetailsError && (
                          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
                            <i className="ri-error-warning-line mr-2"></i>
                            <div>{contactDetailsError}</div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                            <input
                              type="text"
                              value={contactDetailsData.firstName}
                              onChange={(e) => handleContactDetailsInputChange('firstName', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              placeholder="Enter your first name"
                              disabled={contactDetailsLoading}
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                            <input
                              type="text"
                              value={contactDetailsData.lastName}
                              onChange={(e) => handleContactDetailsInputChange('lastName', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              placeholder="Enter your last name"
                              disabled={contactDetailsLoading}
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <input
                              type="email"
                              value={contactDetailsData.email}
                              onChange={(e) => handleContactDetailsInputChange('email', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              placeholder="Enter your email address"
                              disabled={contactDetailsLoading}
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                            <input
                              type="tel"
                              value={contactDetailsData.mobileNumber}
                              onChange={(e) => handleContactDetailsInputChange('mobileNumber', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              placeholder="Enter your phone number"
                              disabled={contactDetailsLoading}
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Telephone Number</label>
                            <input
                              type="tel"
                              value={contactDetailsData.telephoneNumber}
                              onChange={(e) => handleContactDetailsInputChange('telephoneNumber', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              placeholder="Enter your telephone number"
                              disabled={contactDetailsLoading}
                            />
                          </div>
                        </div>

                        <div className="pt-4 border-t border-gray-200">
                          <button
                            type="submit"
                            disabled={contactDetailsLoading}
                            className="w-full px-6 py-3 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:bg-emerald-300 disabled:cursor-not-allowed transition-colors text-sm font-semibold shadow-md flex items-center justify-center"
                          >
                            {contactDetailsLoading ? (
                              <>
                                <i className="ri-loader-4-line animate-spin mr-2"></i>
                                Saving...
                              </>
                            ) : (
                              <>
                                <i className="ri-save-line mr-2"></i>
                                Save Changes
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* Right Card - Why We Need Contact Info */}
                  <div className="bg-white col-span-3 rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-6 border-b border-gray-200">
                      <h3 className="text-xl font-semibold text-gray-900">Why We Need Your Contact Information</h3>
                      <p className="text-gray-600 text-sm">Understanding the importance of your contact details</p>
                    </div>

                    <div className="p-6 space-y-6">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <i className="ri-customer-service-line text-blue-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-blue-800 mb-2">Customer Support</h4>
                            <p className="text-blue-700 text-sm">Your contact information allows us to provide timely support and assistance when you need help with your Sage POS system.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <i className="ri-notification-line text-green-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-green-800 mb-2">Important Notifications</h4>
                            <p className="text-green-700 text-sm">Stay informed about system updates, security alerts, and important announcements that affect your business operations.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <i className="ri-file-list-line text-purple-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-purple-800 mb-2">Account Verification</h4>
                            <p className="text-purple-700 text-sm">Contact details are essential for account verification, password recovery, and ensuring the security of your account.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                            <i className="ri-building-line text-orange-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-orange-800 mb-2">Business Communications</h4>
                            <p className="text-orange-700 text-sm">Receive important business communications, invoices, receipts, and updates about your subscription and services.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="text-center">
                          <i className="ri-shield-check-line text-gray-600 text-2xl mb-2 block"></i>
                          <h5 className="font-semibold text-gray-800 mb-1">Data Privacy</h5>
                          <p className="text-gray-600 text-sm">Your contact information is securely stored and only used for legitimate business purposes. We never share your data with third parties.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'billing' && (
              <div>
                

                {/* Two Separate Cards Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Card - Billing Information */}
                  <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-6 border-b border-gray-200">
                      <h3 className="text-xl font-semibold text-gray-900">Billing Information</h3>
                      <p className="text-gray-600 text-sm">Update your billing address and contact details</p>
                    </div>

                    <div className="p-6 space-y-8">
                      <form onSubmit={handleBillingInfoSubmit} className="space-y-8">
                        
                        {/* Error Message */}
                        {billingInfoError && (
                          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
                            <i className="ri-error-warning-line mr-2"></i>
                            <div>{billingInfoError}</div>
                          </div>
                        )}

                        {/* Billing Address Section */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <i className="ri-map-pin-line mr-2 text-emerald-600"></i>
                          Billing Address
                        </h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Street Address</label>
                              <input
                                type="text"
                                value={billingInfoData.streetAddress}
                                onChange={(e) => handleBillingInfoInputChange('streetAddress', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                                placeholder="Enter street address"
                                disabled={billingInfoLoading}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                              <input
                                type="text"
                                value={billingInfoData.city}
                                onChange={(e) => handleBillingInfoInputChange('city', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                                placeholder="Enter city"
                                disabled={billingInfoLoading}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">State/Province</label>
                              <input
                                type="text"
                                value={billingInfoData.stateProvince}
                                onChange={(e) => handleBillingInfoInputChange('stateProvince', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                                placeholder="Enter state/province"
                                disabled={billingInfoLoading}
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Postal Code</label>
                              <input
                                type="text"
                                value={billingInfoData.postalCode}
                                onChange={(e) => handleBillingInfoInputChange('postalCode', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                                placeholder="Enter postal code"
                                disabled={billingInfoLoading}
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                            <select
                              value={billingInfoData.country}
                              onChange={(e) => handleBillingInfoInputChange('country', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              disabled={billingInfoLoading}
                            >
                              <option value="">Select a country</option>
                              <option value="ZA">South Africa</option>
                              <option value="US">United States</option>
                              <option value="GB">United Kingdom</option>
                              <option value="CA">Canada</option>
                              <option value="AU">Australia</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Billing Contact Details Section */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <i className="ri-phone-line mr-2 text-emerald-600"></i>
                          Billing Contact Details
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Contact Name</label>
                            <input
                              type="text"
                              value={billingInfoData.contactName}
                              onChange={(e) => handleBillingInfoInputChange('contactName', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              placeholder="Enter contact name"
                              disabled={billingInfoLoading}
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
                            <input
                              type="email"
                              value={billingInfoData.contactEmail}
                              onChange={(e) => handleBillingInfoInputChange('contactEmail', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              placeholder="Enter contact email"
                              disabled={billingInfoLoading}
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Contact Phone</label>
                            <input
                              type="tel"
                              value={billingInfoData.contactPhone}
                              onChange={(e) => handleBillingInfoInputChange('contactPhone', e.target.value)}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                              placeholder="Enter contact phone"
                              disabled={billingInfoLoading}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Save Button */}
                      <div className="pt-4 border-t border-gray-200">
                        <button
                          type="submit"
                          disabled={billingInfoLoading}
                          className="w-full px-6 py-3 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:bg-emerald-300 disabled:cursor-not-allowed transition-colors text-sm font-semibold shadow-md flex items-center justify-center"
                        >
                          {billingInfoLoading ? (
                            <>
                              <i className="ri-loader-4-line animate-spin mr-2"></i>
                              Saving...
                            </>
                          ) : (
                            <>
                              <i className="ri-save-line mr-2"></i>
                              Save Billing Information
                            </>
                          )}
                        </button>
                      </div>
                      </form>
                    </div>
                  </div>

                  {/* Right Card - Important Guidelines */}
                  <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-6 border-b border-gray-200">
                      <h3 className="text-xl font-semibold text-gray-900">Important Guidelines</h3>
                      <p className="text-gray-600 text-sm">Essential information about billing</p>
                    </div>

                    <div className="p-6 space-y-6">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <i className="ri-information-line text-blue-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-blue-800 mb-2">Accurate Information Required</h4>
                            <p className="text-blue-700 text-sm">Please ensure all billing information is accurate and up-to-date. This information is used for invoicing and tax purposes.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                            <i className="ri-alert-line text-yellow-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-yellow-800 mb-2">Tax Compliance</h4>
                            <p className="text-yellow-700 text-sm">Your billing address determines applicable taxes. Changes to your billing country may affect your subscription pricing.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <i className="ri-mail-send-line text-green-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-green-800 mb-2">Invoice Delivery</h4>
                            <p className="text-green-700 text-sm">Invoices and receipts will be sent to the billing contact email. Ensure this email address is accessible and monitored regularly.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <i className="ri-time-line text-purple-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-purple-800 mb-2">Update Timeline</h4>
                            <p className="text-purple-700 text-sm">Billing information changes typically take effect on your next billing cycle. For immediate changes, contact our support team.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                            <i className="ri-error-warning-line text-red-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-red-800 mb-2">Important Notice</h4>
                            <p className="text-red-700 text-sm">All billing information must be verified before processing payments. Incomplete or incorrect information may delay your service.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="text-center">
                          <i className="ri-customer-service-2-line text-gray-600 text-2xl mb-2 block"></i>
                          <h5 className="font-semibold text-gray-800 mb-1">Need Help?</h5>
                          <p className="text-gray-600 text-sm">Contact our billing support team if you have questions about your billing information or need assistance with updates.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sage-login' && (
              <div>
                

                {/* Two Separate Cards Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Card - Sage Login Details */}
                  <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-6 border-b border-gray-200">
                      <h3 className="text-xl font-semibold text-gray-900">Sage Login Details</h3>
                      <p className="text-gray-600 text-sm">Enter your Sage One reseller account credentials</p>
                    </div>

                    <div className="p-6 space-y-8">
                      <form onSubmit={handleSageLoginSubmit} className="space-y-8">
                        
                        {/* Error Message */}
                        {sageLoginError && (
                          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
                            <i className="ri-error-warning-line mr-2"></i>
                            <div>{sageLoginError}</div>
                          </div>
                        )}

                        {/* Sage Login Details Section */}
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <i className="ri-user-line mr-2 text-emerald-600"></i>
                            Sage Account Credentials
                          </h4>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Sage Username</label>
                              <input
                                type="text"
                                value={sageLoginData.sageUsername}
                                onChange={(e) => handleSageLoginInputChange('sageUsername', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                                placeholder="Enter your Sage username"
                                disabled={sageLoginLoading}
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Sage Password</label>
                              <div className="relative">
                                <input
                                  type={showSagePassword ? "text" : "password"}
                                  value={sageLoginData.sagePassword}
                                  onChange={(e) => handleSageLoginInputChange('sagePassword', e.target.value)}
                                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
                                  placeholder="Enter your Sage password"
                                  disabled={sageLoginLoading}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowSagePassword(!showSagePassword)}
                                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                                  disabled={sageLoginLoading}
                                >
                                  <i className={`ri-eye${showSagePassword ? '-off' : ''}-line`}></i>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Save Button */}
                        <div className="pt-4 border-t border-gray-200">
                          <button
                            type="submit"
                            disabled={sageLoginLoading}
                            className="w-full px-6 py-3 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:bg-emerald-300 disabled:cursor-not-allowed transition-colors text-sm font-semibold shadow-md flex items-center justify-center"
                          >
                            {sageLoginLoading ? (
                              <>
                                <i className="ri-loader-4-line animate-spin mr-2"></i>
                                Saving...
                              </>
                            ) : (
                              <>
                                <i className="ri-save-line mr-2"></i>
                                Save Sage Login Details
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* Right Card - Important Guidelines */}
                  <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-6 border-b border-gray-200">
                      <h3 className="text-xl font-semibold text-gray-900">Important Guidelines</h3>
                      <p className="text-gray-600 text-sm">Essential information about Sage integration</p>
                    </div>

                    <div className="p-6 space-y-6">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <i className="ri-information-line text-blue-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-blue-800 mb-2">Secure Storage</h4>
                            <p className="text-blue-700 text-sm">Your Sage credentials are encrypted and securely stored in our database. We use industry-standard encryption to protect your sensitive information.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                            <i className="ri-alert-line text-yellow-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-yellow-800 mb-2">Account Verification</h4>
                            <p className="text-yellow-700 text-sm">Ensure your Sage credentials are correct and your account is active. We'll use these credentials to sync data between your POS and Sage accounting systems.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <i className="ri-refresh-line text-green-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-green-800 mb-2">Automatic Sync</h4>
                            <p className="text-green-700 text-sm">Once configured, your sales data will automatically sync with Sage One, eliminating manual data entry and ensuring accurate financial reporting.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <div className="shrink-0 w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <i className="ri-shield-check-line text-purple-600 text-lg"></i>
                          </div>
                          <div>
                            <h4 className="font-semibold text-purple-800 mb-2">Data Privacy</h4>
                            <p className="text-purple-700 text-sm">We only access the minimum data required for integration. Your Sage credentials are never shared with third parties or used for any other purpose.</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="text-center">
                          <i className="ri-error-warning-line text-red-600 text-2xl mb-2 block"></i>
                          <h5 className="font-semibold text-red-800 mb-1">Important Notice</h5>
                          <p className="text-red-700 text-sm">Keep your Sage credentials up to date. If you change your Sage password, update it here immediately to maintain the integration.</p>
                        </div>
                      </div>

                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div className="text-center">
                          <i className="ri-customer-service-2-line text-gray-600 text-2xl mb-2 block"></i>
                          <h5 className="font-semibold text-gray-800 mb-1">Need Help?</h5>
                          <p className="text-gray-600 text-sm">Contact our support team if you have questions about Sage integration or encounter any issues with your credentials.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          </div>
        </main>
      </div>

      {/* Edit Profile Popup */}
      {showEditProfilePopup && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Edit Profile</h3>
                <button
                  onClick={handleCloseEditProfilePopup}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              {editProfileError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-start space-x-2">
                    <i className="ri-error-warning-line text-red-600 mt-0.5"></i>
                    <p className="text-sm text-red-800">{editProfileError}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleEditProfileSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input
                    type="text"
                    value={editProfileData.firstName}
                    onChange={(e) => handleEditProfileInputChange('firstName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Enter your first name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={editProfileData.lastName}
                    onChange={(e) => handleEditProfileInputChange('lastName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Enter your last name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={editProfileData.mobileNumber}
                    onChange={(e) => handleEditProfileInputChange('mobileNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Enter your mobile number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telephone Number</label>
                  <input
                    type="tel"
                    value={editProfileData.telephoneNumber}
                    onChange={(e) => handleEditProfileInputChange('telephoneNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Enter your telephone number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={editProfileData.country}
                    onChange={(e) => handleEditProfileInputChange('country', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Enter your country"
                  />
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={handleCloseEditProfilePopup}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                    disabled={editProfileLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-500 text-white text-sm rounded-md hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    disabled={editProfileLoading}
                  >
                    {editProfileLoading ? (
                      <>
                        <i className="ri-loader-4-line animate-spin mr-2"></i>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="ri-save-line mr-2"></i>
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Popup */}
      {showChangePasswordPopup && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Change Password</h3>
                <button
                  onClick={handleCloseChangePasswordPopup}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={changePasswordLoading}
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              {changePasswordError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-start space-x-2">
                    <i className="ri-error-warning-line text-red-600 mt-0.5"></i>
                    <p className="text-sm text-red-800">{changePasswordError}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={changePasswordData.currentPassword}
                      onChange={(e) => handleChangePasswordInputChange('currentPassword', e.target.value)}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder="Enter your current password"
                      disabled={changePasswordLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                      disabled={changePasswordLoading}
                    >
                      <i className={`ri-eye${showCurrentPassword ? '-off' : ''}-line`}></i>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={changePasswordData.newPassword}
                      onChange={(e) => handleChangePasswordInputChange('newPassword', e.target.value)}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder="Enter your new password"
                      disabled={changePasswordLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                      disabled={changePasswordLoading}
                    >
                      <i className={`ri-eye${showNewPassword ? '-off' : ''}-line`}></i>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={changePasswordData.confirmPassword}
                      onChange={(e) => handleChangePasswordInputChange('confirmPassword', e.target.value)}
                      className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder="Confirm your new password"
                      disabled={changePasswordLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                      disabled={changePasswordLoading}
                    >
                      <i className={`ri-eye${showConfirmPassword ? '-off' : ''}-line`}></i>
                    </button>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <div className="flex items-start space-x-2">
                    <i className="ri-information-line text-yellow-600 mt-0.5"></i>
                    <div className="text-sm text-yellow-800">
                      <p className="font-medium mb-1">Password Requirements:</p>
                      <ul className="text-xs space-y-1">
                        <li>• At least 8 characters long</li>
                        <li>• Include uppercase and lowercase letters</li>
                        <li>• Include at least one number</li>
                        <li>• Include at least one special character</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={handleCloseChangePasswordPopup}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                    disabled={changePasswordLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-yellow-500 text-white text-sm rounded-md hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    disabled={changePasswordLoading}
                  >
                    {changePasswordLoading ? (
                      <>
                        <i className="ri-loader-4-line animate-spin mr-2"></i>
                        Updating...
                      </>
                    ) : (
                      <>
                        <i className="ri-lock-line mr-2"></i>
                        Update Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}