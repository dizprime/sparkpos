'use client'

import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Link from 'next/link'
import axios from 'axios'
import toast from 'react-hot-toast'
import PageLoader from './components/PageLoader'
import dayjs from 'dayjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement,
} from 'chart.js'
import { Line, Doughnut } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
)

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('3M') // For sales trend chart
  const [weekOrMonth, setWeekOrMonth] = useState('Week') // For weekly performance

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

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true)
      try {
        const token = localStorage.getItem('token')
        if (!token) {
          console.log('No auth token found')
          toast.error('Please login to view dashboard')
          setLoading(false)
          return
        }

        const activeCompanyID = localStorage.getItem('activeCompanyID')
        if (!activeCompanyID) {
          console.log('No active company selected')
          toast.error('Please select a company first')
          setLoading(false)
          return
        }

        const response = await axios.get(`/api/dashboard/stats?companyId=${activeCompanyID}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        console.log('Dashboard data:', response.data)
        setDashboardData(response.data.data)
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
        if (error.response?.status === 400) {
          toast.error('Please configure your Sage credentials in account settings')
        } else if (error.response?.status === 403) {
          toast.error('Invalid Sage credentials. Please update in account settings')
        } else {
          toast.error('Failed to load dashboard data')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
  }

  // Show loader while data is loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex">
        <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
        <div className="flex-1 flex flex-col">
          <Navbar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />
          <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'md:ml-0' : 'md:ml-0'}`}>
            <div className='h-[91vh] flex items-center justify-center'>
              <PageLoader />
            </div>
          </main>
        </div>
      </div>
    )
  }

  // Show error state if no data
  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gray-100 flex">
        <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
        <div className="flex-1 flex flex-col">
          <Navbar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />
          <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'md:ml-0' : 'md:ml-0'}`}>
            <div className='h-[91vh] flex items-center justify-center'>
              <div className="text-center">
                <i className="ri-error-warning-line text-6xl text-gray-400 mb-4"></i>
                <p className="text-gray-600 text-lg">Failed to load dashboard data</p>
                <p className="text-gray-500 text-sm mt-2">Please check your Sage credentials and try again</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <div className="flex-1 flex flex-col">
        <Navbar toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />
        <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'md:ml-0' : 'md:ml-0'}`}>
          <div className='h-[91vh] overflow-y-scroll p-6'>

            <div className='bg-white rounded-lg border border-gray-200 p-6 flex justify-between items-center mb-6'>
              <div>
                <h1 className="text-2xl font-bold">Welcome, {dashboardData?.user?.name || 'User'}</h1>
                <p className='text-gray-600'>Streamline your business with POS - fully integrated with Sage.</p>
              </div>
              <Link className='bg-emerald-500 text-white rounded-md px-4 py-3 text-lg font-medium hover:bg-emerald-600 transition-colors' href={"/pages/pos"}>
                Open POS <i className="ri-arrow-right-line"></i>
              </Link>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Sales Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Sales</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R {parseFloat(dashboardData?.cards?.totalSales?.value || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{dashboardData?.cards?.totalSales?.count || 0} transactions</p>
                  </div>
                  <div className="bg-emerald-100 h-14 w-14 rounded-lg flex items-center justify-center">
                    <i className="ri-shopping-cart-line text-2xl text-emerald-600"></i>
                  </div>
                </div>
              </div>

              {/* Orders Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Orders</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R {parseFloat(dashboardData?.cards?.totalOrders?.value || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{dashboardData?.cards?.totalOrders?.count || 0} orders</p>
                  </div>
                  <div className="bg-emerald-100 h-14 w-14 rounded-lg flex items-center justify-center">
                    <i className="ri-file-list-line text-2xl text-emerald-600"></i>
                  </div>
                </div>
              </div>

              {/* Returns Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Returns</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R {parseFloat(dashboardData?.cards?.totalReturns?.value || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{dashboardData?.cards?.totalReturns?.count || 0} returns</p>
                  </div>
                  <div className="bg-emerald-100 h-14 w-14 rounded-lg flex items-center justify-center">
                    <i className="ri-arrow-go-back-line text-2xl text-emerald-600"></i>
                  </div>
                </div>
              </div>

              {/* Quotes Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Quotes</p>
                    <p className="text-2xl font-bold text-gray-900">
                      R {parseFloat(dashboardData?.cards?.totalQuotes?.value || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{dashboardData?.cards?.totalQuotes?.count || 0} quotes</p>
                  </div>
                  <div className="bg-emerald-100 h-14 w-14 rounded-lg flex items-center justify-center">
                    <i className="ri-file-text-line text-2xl text-emerald-600"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-7 gap-6 mt-6">
              {/* Left Side Chart - Sales Trend */}
              <div className="col-span-5 bg-white rounded-lg border border-gray-200 p-6">
                {/* Top Bar */}
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Sales Trend</h3>
                    <p className="text-sm text-gray-600">Monthly Performance Metrics</p>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => setTimeRange('1M')}
                      className={`px-3 py-1 text-sm ${timeRange === '1M' ? 'bg-emerald-500 text-white' : 'bg-gray-100 hover:bg-gray-200'} rounded-md transition-colors`}
                    >
                      1M
                    </button>
                    <button 
                      onClick={() => setTimeRange('3M')}
                      className={`px-3 py-1 text-sm ${timeRange === '3M' ? 'bg-emerald-500 text-white' : 'bg-gray-100 hover:bg-gray-200'} rounded-md transition-colors`}
                    >
                      3M
                    </button>
                    <button 
                      onClick={() => setTimeRange('1Y')}
                      className={`px-3 py-1 text-sm ${timeRange === '1Y' ? 'bg-emerald-500 text-white' : 'bg-gray-100 hover:bg-gray-200'} rounded-md transition-colors`}
                    >
                      1Y
                    </button>
                  </div>
                </div>

                {/* Area Chart */}
                <div className="h-80">
                  <Line
                    data={{
                      labels: dashboardData?.charts?.monthly?.labels || [],
                      datasets: [
                        {
                          label: 'Sales',
                          data: dashboardData?.charts?.monthly?.sales || [],
                          borderColor: 'rgb(16, 185, 129)',
                          backgroundColor: 'rgba(16, 185, 129, 0.1)',
                          fill: true,
                          tension: 0.4,
                          borderWidth: 2,
                        },
                        {
                          label: 'Returns',
                          data: dashboardData?.charts?.monthly?.returns || [],
                          borderColor: 'rgb(239, 68, 68)',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          fill: true,
                          tension: 0.2,
                          borderWidth: 2,
                        },
                        {
                          label: 'Quotes',
                          data: dashboardData?.charts?.monthly?.quotes || [],
                          borderColor: 'rgb(59, 130, 246)',
                          backgroundColor: 'rgba(59, 130, 246, 0.1)',
                          fill: true,
                          tension: 0.2,
                          borderWidth: 2,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top',
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          grid: {
                            color: 'rgba(0, 0, 0, 0.1)',
                          },
                          ticks: {
                            callback: function (value) {
                              return 'R' + value.toLocaleString();
                            }
                          }
                        },
                        x: {
                          grid: {
                            color: 'rgba(0, 0, 0, 0.1)',
                          },
                        },
                      },
                      elements: {
                        point: {
                          radius: 4,
                          hoverRadius: 6,
                        },
                      },
                    }}
                  />
                </div>
              </div>

              {/* Right Side Chart - Revenue Sources */}
              <div className="col-span-2 bg-white rounded-lg border border-gray-200 p-6">
                {/* Header with Dropdown */}
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Revenue Sources</h3>
                  <select className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white">
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>

                {/* Doughnut Chart */}
                <div className="h-80 flex items-center justify-center">
                  <Doughnut
                    data={{
                      labels: dashboardData?.charts?.revenueSources?.labels || [],
                      datasets: [
                        {
                          data: dashboardData?.charts?.revenueSources?.data || [],
                          backgroundColor: [
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(245, 158, 11, 0.8)',
                            'rgba(239, 68, 68, 0.8)',
                          ],
                          borderColor: [
                            'rgb(16, 185, 129)',
                            'rgb(59, 130, 246)',
                            'rgb(245, 158, 11)',
                            'rgb(239, 68, 68)',
                          ],
                          borderWidth: 2,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: {
                            padding: 20,
                            usePointStyle: true,
                          },
                        },
                      },
                      cutout: '60%',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Weekly Performance Chart */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
              {/* Top Bar */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Weekly Performance</h3>
                  <p className="text-sm text-gray-600">Sales and Quotes Trends</p>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => setWeekOrMonth('Week')}
                    className={`px-3 py-1 text-sm ${weekOrMonth === 'Week' ? 'bg-emerald-500 text-white' : 'bg-gray-100 hover:bg-gray-200'} rounded-md transition-colors`}
                  >
                    Week
                  </button>
                  <button 
                    onClick={() => setWeekOrMonth('Month')}
                    className={`px-3 py-1 text-sm ${weekOrMonth === 'Month' ? 'bg-emerald-500 text-white' : 'bg-gray-100 hover:bg-gray-200'} rounded-md transition-colors`}
                  >
                    Month
                  </button>
                </div>
              </div>

              {/* Line Chart */}
              <div className="h-96">
                <div className='grid grid-cols-1 h-96'>
                  <Line
                    data={{
                      labels: dashboardData?.charts?.weekly?.labels || [],
                      datasets: [
                        {
                          label: 'Sales',
                          data: dashboardData?.charts?.weekly?.sales || [],
                          borderColor: 'rgb(16, 185, 129)',
                          backgroundColor: 'rgba(16, 185, 129, 0.1)',
                          fill: false,
                          tension: 0.3,
                          borderWidth: 3,
                          pointBackgroundColor: 'rgb(16, 185, 129)',
                          pointBorderColor: '#fff',
                          pointBorderWidth: 2,
                          pointRadius: 5,
                          pointHoverRadius: 7,
                        },
                        {
                          label: 'Quotes',
                          data: dashboardData?.charts?.weekly?.quotes || [],
                          borderColor: 'rgb(59, 130, 246)',
                          backgroundColor: 'rgba(59, 130, 246, 0.1)',
                          fill: false,
                          tension: 0.3,
                          borderWidth: 3,
                          pointBackgroundColor: 'rgb(59, 130, 246)',
                          pointBorderColor: '#fff',
                          pointBorderWidth: 2,
                          pointRadius: 5,
                          pointHoverRadius: 7,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'top',
                          labels: {
                            usePointStyle: true,
                            padding: 20,
                          },
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          grid: {
                            color: 'rgba(0, 0, 0, 0.1)',
                          },
                          ticks: {
                            callback: function (value) {
                              return 'R' + value.toLocaleString();
                            }
                          }
                        },
                        x: {
                          grid: {
                            color: 'rgba(0, 0, 0, 0.1)',
                          },
                        },
                      },
                      elements: {
                        point: {
                          hoverBorderWidth: 3,
                        },
                        line: {
                          borderWidth: 2,
                        },
                      },
                      layout: {
                        padding: 10,
                      },
                      interaction: {
                        intersect: false,
                        mode: 'index',
                      },
                    }}
                  />
                </div>
              </div>
            </div>


            {/* Recent Transactions Table */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
              {/* Top Bar */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
                <Link href="/pages/sales" className="px-4 py-2 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium">
                  View All
                </Link>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                {dashboardData?.recentTransactions && dashboardData.recentTransactions.length > 0 ? (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">#</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Type</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Document #</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.recentTransactions.map((tx, index) => (
                        <tr key={tx.id || index} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-900">#{index + 1}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              tx.typeBadge === 'green' ? 'bg-green-100 text-green-800' : 
                              tx.typeBadge === 'blue' ? 'bg-blue-100 text-blue-800' : 
                              'bg-red-100 text-red-800'
                            }`}>
                              {tx.type}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-900">{tx.customer}</td>
                          <td className="py-3 px-4 text-gray-600">{tx.documentNumber}</td>
                          <td className="py-3 px-4 text-gray-600">{tx.date}</td>
                          <td className="py-3 px-4 text-gray-900 font-medium">
                            R {parseFloat(tx.total || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <i className="ri-file-list-3-line text-4xl mb-2"></i>
                    <p>No recent transactions found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
