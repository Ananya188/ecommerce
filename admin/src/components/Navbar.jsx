import React from 'react';
import { Link } from 'react-router-dom';
import { assets } from '../assets/assets.js';
import { toast } from 'react-toastify';

const Navbar = ({ setToken }) => {

  const handleLogout = () => {
    // 🔹 Remove token
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');

    // 🔹 Clear React state (this will re-render App to show <Login/>)
    setToken('');

  };

  return (
    <div className="flex items-center py-2 px-[4%] justify-between">
      <Link to="/">
        <img className="w-[max(25%,70px)]" src={assets.logo} alt="Logo" />
      </Link>
      <button
        onClick={handleLogout}
        className="bg-gray-600 text-white px-5 py-2 sm:px-7 sm:py-2 rounded-full text-xs sm:text-sm hover:bg-gray-700 transition"
      >
        Logout
      </button>
    </div>
  );
};

export default Navbar;
