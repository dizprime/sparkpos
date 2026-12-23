import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

function Navbar({ toggleSidebar, isSidebarOpen }) {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      // Call logout API to clear server-side cookie
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // Clear client-side authentication data
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      toast.success('Logged out successfully!')

      // Redirect to login page
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Clear localStorage and redirect even if there's an error
      localStorage.removeItem('token');
      localStorage.removeItem('user');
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