import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/frontend_assets/asset'

const Footer = () => {
  return (
    <footer className="bg-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-[3fr_2fr_2fr_1fr] gap-8">
        
        {/* Logo & Description */}
        <div>
          <img src={assets.logo} className="w-40 mb-4" alt="Logo" />
          <p className="w-full md:w-3/4 text-gray-600 leading-relaxed">
            From tender hands, the world takes shape where moments weave, new creations bloom. 
            Whispers of love in every tale. From the hands that nurture, the heart that swells.
          </p>
        </div>

        {/* Company Links */}
        <div>
          <p className="text-xl font-semibold mb-4">COMPANY</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <Link to="/"><li className="hover:text-gray-800 transition">Home</li></Link>
            <Link to="/about"><li className="hover:text-gray-800 transition">About Us</li></Link>
            <Link to="/faq"><li className="hover:text-gray-800 transition">FAQ</li></Link>
            <li className="hover:text-gray-800 transition cursor-pointer">Privacy Policy</li>
          </ul>
        </div>

        {/* Social Media */}
        <div>
          <p className="text-xl font-semibold mb-4">SOCIAL MEDIA</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <li>@Facebook</li>
            <li>@Instagram</li>
            <li>@YouTube</li>
            <li>@LinkedIn</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="text-xl font-semibold mb-4">GET IN TOUCH</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <li>(+91) 9851199247</li>
            <li>contact@nitinuton.com</li>
          </ul>
        </div>

      </div>

      {/* Footer Bottom */}
      <div className="border-t border-gray-300">
        <p className="py-5 text-sm text-center text-gray-500">
          &copy; 2025 nitinuton.com - All Rights Reserved.
        </p>
      </div>
    </footer>
  )
}

export default Footer
