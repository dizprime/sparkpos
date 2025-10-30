'use client'

import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Link from 'next/link'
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

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen)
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
                <h1 className="text-2xl font-bold">Welcome, Bradley Steynbergh</h1>
                <p className='text-gray-600'>Streamline your business with POS - fully integrated with Sage.</p>
              </div>
              <Link className='bg-emerald-500 text-white rounded-md px-4 py-3 text-lg font-medium' href={"/pages/pos"}>Open POS <i className="ri-arrow-right-line"></i></Link>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Total Sales Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">Total Sales</p>
                    <p className="text-2xl font-bold text-gray-900">45,231</p>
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
                    <p className="text-2xl font-bold text-gray-900">1,429</p>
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
                    <p className="text-2xl font-bold text-gray-900">23</p>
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
                    <p className="text-2xl font-bold text-gray-900">89</p>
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
                    <button className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors">1M</button>
                    <button className="px-3 py-1 text-sm bg-emerald-500 text-white rounded-md">3M</button>
                    <button className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors">1Y</button>
                  </div>
                </div>

                {/* Area Chart */}
                <div className="h-80">
                  <Line
                    data={{
                      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                      datasets: [
                        {
                          label: 'Sales',
                          data: [12000, 19000, 15000, 25000, 22000, 30000, 28000, 35000, 32000, 40000, 28000, 19000],
                          borderColor: 'rgb(16, 185, 129)',
                          backgroundColor: 'rgba(16, 185, 129, 0.1)',
                          fill: true,
                          tension: 0.4,
                          borderWidth: 2,
                        },
                        {
                          label: 'Returns',
                          data: [800, 1200, 900, 1500, 1100, 1800, 1600, 2000, 1800, 2200, 2000, 2400],
                          borderColor: 'rgb(239, 68, 68)',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          fill: true,
                          tension: 0.2,
                          borderWidth: 2,
                        },
                        {
                          label: 'Quotes',
                          data: [2000, 2800, 2200, 3500, 3200, 4000, 3800, 4500, 4200, 5000, 4800, 5500],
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
                      labels: ['Online Sales', 'In-Store', 'Wholesale', 'Returns'],
                      datasets: [
                        {
                          data: [45, 30, 20, 5],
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
                  <button className="px-3 py-1 text-sm bg-emerald-500 text-white rounded-md">Week</button>
                  <button className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors">Month</button>
                </div>
              </div>

              {/* Line Chart */}
              <div className="h-96">
                <div className='grid grid-cols-1 h-96'>
                  <Line
                    data={{
                      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                      datasets: [
                        {
                          label: 'Sales',
                          data: [4500, 5200, 4800, 6100, 5500, 6700, 5900],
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
                          data: [1200, 1400, 1100, 1600, 1300, 1800, 1500],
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
                              return '$' + value.toLocaleString();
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
                <button className="px-4 py-2 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 transition-colors text-sm font-medium">
                  View All
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">#</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Type</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Amount</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">#001</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Sale
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">John Smith</td>
                      <td className="py-3 px-4 text-gray-600">2025-10-30</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">$245.00</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          Completed
                        </span>
                      </td>
                    </tr>
                    <tr className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">#002</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Quote
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">Sarah Johnson</td>
                      <td className="py-3 px-4 text-gray-600">2025-10-29</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">$1,200.00</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Pending
                        </span>
                      </td>
                    </tr>
                    <tr className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">#003</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Return
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">Mike Davis</td>
                      <td className="py-3 px-4 text-gray-600">2025-10-28</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">-$89.00</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          Completed
                        </span>
                      </td>
                    </tr>
                    <tr className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">#004</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Sale
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">Emma Wilson</td>
                      <td className="py-3 px-4 text-gray-600">2025-10-27</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">$567.00</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          Completed
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">#005</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Quote
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">David Brown</td>
                      <td className="py-3 px-4 text-gray-600">2025-10-26</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">$890.00</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          Draft
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>


          </div>



        </main>
      </div>
    </div>
  )
}
