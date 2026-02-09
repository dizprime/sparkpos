import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import axios from 'axios'

function Navbar({ toggleSidebar, isSidebarOpen }) {
  const router = useRouter()
  const [companies, setCompanies] = useState([])
  const [selectedCompany, setSelectedCompany] = useState('')
  const [loadingCompanies, setLoadingCompanies] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  // Ensure component is hydrated before accessing localStorage
  useEffect(() => {
    setIsHydrated(true)
    const savedCompanyID = localStorage.getItem('activeCompanyID')
    console.log('Loading activeCompanyID from localStorage:', savedCompanyID)
    if (savedCompanyID) {
      setSelectedCompany(savedCompanyID)
    }
  }, [])

  // Save selectedCompany to localStorage whenever it changes
  useEffect(() => {
    if (isHydrated && selectedCompany) {
      localStorage.setItem('activeCompanyID', selectedCompany)
      console.log('Saved activeCompanyID to localStorage:', selectedCompany)
    }
  }, [selectedCompany, isHydrated])

  // Fetch Sage companies on component mount
  useEffect(() => {
    if (!isHydrated) return

    const fetchCompanies = async () => {
      setLoadingCompanies(true)
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          console.log('No auth token found')
          return
        }

        const response = await axios.get('/api/sage/companies', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        console.log('Companies data:', response.data)
        
        if (response.data && Array.isArray(response.data)) {
          setCompanies(response.data)
          // Set first company as default if available
          if (response.data.length > 0 && response.data[0].ID) {
            const companyId = response.data[0].ID.toString()
            setSelectedCompany(companyId)
            localStorage.setItem('activeCompanyID', companyId)
            console.log('Set initial company ID:', companyId)
          }
        } else if (response.data && response.data.Results && Array.isArray(response.data.Results)) {
          // Handle if data is wrapped in Results
          setCompanies(response.data.Results)
          if (response.data.Results.length > 0 && response.data.Results[0].ID) {
            const companyId = response.data.Results[0].ID.toString()
            setSelectedCompany(companyId)
            localStorage.setItem('activeCompanyID', companyId)
            console.log('Set initial company ID:', companyId)
          }
        }
      } catch (error) {
        console.error('Error fetching companies:', error)
        // Don't show error toast on mount, just log it
        if (error.response?.status !== 400) {
          // Only show error if it's not missing credentials
          console.log('Failed to load Sage companies. Please configure your Sage credentials.')
        }
      } finally {
        setLoadingCompanies(false)
      }
    }

    fetchCompanies()
  }, [isHydrated])

  const handleLogout = async () => {
    try {
      // Call logout API to clear server-side cookie
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Clear client-side authentication data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('activeCompanyID');

        toast.success('Logged out successfully!')

        // Redirect to login page
        router.push('/login');
      } else {
        console.error('Logout failed');
        // Still clear localStorage and redirect even if API call fails
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('activeCompanyID');
        toast.success('Logged out successfully!')
        router.push('/login');
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Clear localStorage and redirect even if there's an error
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('activeCompanyID');
      toast.success('Logged out successfully!')
      router.push('/login');
    }
  }

  return (
    <nav className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
      <div className="flex items-center">
        <button
          onClick={toggleSidebar}
          className=" mr-4 h-10 w-10 hover:bg-emerald-500/20 hover:text-emerald-600 rounded-md bg-gray-50 text-black cursor-pointer hover:border-emerald-400 border border-gray-100 flex items-center justify-center"
        >
          <i className={`text-xl ${isSidebarOpen ? 'ri-menu-2-line' : 'ri-menu-4-line'}`}></i>
        </button>
      </div>
      <div className="hidden md:flex items-center space-x-2">
        <div className='bg-gray-50 text-black hover:bg-emerald-500/20 hover:text-emerald-600 h-10 px-2 flex items-center rounded-md border border-gray-100 hover:border-emerald-400 max-w-xs'>
          <select 
            className='border-none outline-0 bg-transparent truncate' 
            name="companies" 
            id="companies"
            value={selectedCompany}
            onChange={(e) => {
              setSelectedCompany(e.target.value)
              localStorage.setItem('activeCompanyID', e.target.value)
            }}
            disabled={loadingCompanies}
          >
            {loadingCompanies ? (
              <option key="loading" value="">Loading companies...</option>
            ) : companies.length === 0 ? (
              <option key="no-companies" value="">No companies available</option>
            ) : (
              companies.map((company, index) => (
                <option key={company.ID || `company-${index}`} value={company.ID} title={company.Name}>
                  {company.Name || company.DisplayName}
                </option>
              ))
            )}
          </select>
        </div>
        <Link className='h-10 w-10 bg-gray-50 border border-gray-100 rounded-md flex items-center justify-center hover:bg-emerald-500/20 hover:text-emerald-700 hover:border-emerald-400 text-lg' href={"/pages/support"}><i className="ri-customer-service-2-fill"></i></Link>
        <button
          onClick={handleLogout}
          className='h-10 w-10 bg-gray-50 border border-gray-100 rounded-md flex items-center justify-center hover:bg-red-500/20 hover:text-red-700 hover:border-red-400 text-lg transition-colors'
          title="Logout"
        >
          <i className="ri-logout-box-r-fill"></i>
        </button>
      </div>
    </nav>
  )
}

export default Navbar