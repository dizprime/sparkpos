import React from 'react'
import Link from 'next/link'

function Navbar({ toggleSidebar, isSidebarOpen }) {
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
        <div className='bg-gray-50 text-black hover:bg-emerald-500/20 hover:text-emerald-600 h-10 px-2 flex items-center rounded-md border border-gray-100 hover:border-emerald-400'>
        <select className='border-none outline-0' name="companies" id="companies">
          <option value="company1">Company 1</option>
          <option value="company2">Company 2</option>
          <option value="company3">Company 3</option>
        </select>
        </div>
        <Link className='h-10 w-10 bg-gray-50 border border-gray-100 rounded-md flex items-center justify-center hover:bg-emerald-500/20 hover:text-emerald-700 hover:border-emerald-400 text-lg' href={"/pages/support"}><i className="ri-customer-service-2-fill"></i></Link>
        <Link className='h-10 w-10 bg-gray-50 border border-gray-100 rounded-md flex items-center justify-center hover:bg-emerald-500/20 hover:text-emerald-700 hover:border-emerald-400 text-lg' href={"/"}><i className="ri-logout-box-r-fill"></i></Link>
      </div>
    </nav>
  )
}

export default Navbar