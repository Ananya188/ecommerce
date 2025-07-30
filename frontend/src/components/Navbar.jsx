import React, { useState, useContext } from 'react'
import { asset } from '../assets/assets'
import { Link, NavLink } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/frontend_assets/asset';



const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const { setShowSearch, getCartCount, navigate, token, setToken, setCartItems } = useContext(ShopContext);

  const logout = () => {
      navigate('/login')
      localStorage.removeItem('token')
      setToken('')
      setCartItems({})
  }
  return (
    <div className='flex items-center justify-between h-25 font-medium'>
      <Link to='/'><img src={asset.logo} className='w-36' alt="Logo" /></Link>

      <ul className='hidden sm:flex gap-5 text-sm text-gray-700'>
        <NavLink to='/' className="flex flex-col items-center gap-1">
          <p>
            HOME
          </p>
          <hr className='w-2/4 border-none h-[1.5px] bg-gray-700 hidden' />
        </NavLink>
        <NavLink to='/collection' className="flex flex-col items-center gap-1">
          <p>
            COLLECTION
          </p>
          <hr className='w-2/4 border-none h-[1.5px] bg-gray-700  hidden' />
        </NavLink>
        <NavLink to='/about' className="flex flex-col items-center gap-1">
          <p>
            BLOGS
          </p>
          <hr className='w-2/4 border-none h-[1.5px] bg-gray-700  hidden' />
        </NavLink>
        <NavLink to='/contact' className="flex flex-col items-center gap-1">
          <p>
            CONTACT
          </p>
          <hr className='w-2/4 border-none h-[1.5px] bg-gray-700  hidden' />
        </NavLink>
      </ul>

      <div className='flex items-center gap-6'>
        <img onClick={() => setShowSearch(true)} src="https://cdn-icons-png.flaticon.com/128/751/751463.png" className='w-5 cursor-pointer' alt="" />

        <div className='group relative'>
          <img onClick={()=> token ? null : navigate('/login')} className='w-5 cursor-pointer' src="https://cdn-icons-png.flaticon.com/128/1144/1144760.png" alt="" />
          {/* DropDown Menu */}
          {token && 
          <div className='group-hover:block hidden absolute droupdown-menu right-0 pt-4'>
            <div className='flex flex-col gap-2 w-36 py-3 px-5 bg-slate-100 text-gray-500 rounded'>
              <p className='cursor-pointer hover:text-black'>My Profile</p>
              <p onClick={()=>navigate('/orders')} className='cursor-pointer hover:text-black'>Order</p>
              <p onClick={logout} className='cursor-pointer hover:text-black'>Logout</p>
            </div>
          </div>}
        </div>
        <Link to='/cart' className='relative'>
          <img src="https://cdn-icons-png.flaticon.com/128/2838/2838895.png" className='w-5 min-w-5' alt="" />
          <p className='absolute right-[-5px] bottom-[10px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]'>{getCartCount()}</p>
        </Link>
        <img onClick={() => setVisible(true)} src="https://cdn-icons-png.flaticon.com/128/10513/10513594.png" className='w-5 cursor-pointer sm:hidden' alt="" />
      </div>

      {/* SideBar menu for small screens */}
      <div className={`absolute top-0 right-0 bottom-0 overflow-hidden bg-white transition-all ${visible ? 'w-full' : 'w-0'}`}>
        <div className='flex flex-col text-gray-600'>
          <div onClick={() => setVisible(false)} className='flex items-center p-3 cursor-pointer'>
            <img src="https://cdn-icons-png.flaticon.com/128/16202/16202733.png" className='h-6' alt="" />
            <p>Back</p>
          </div>
          <NavLink className="py-2 pl-6 " to='/'>HOME</NavLink>
          <NavLink className="py-2 pl-6 " to='/collection'>COLLECTION</NavLink>
          <NavLink className="py-2 pl-6 " to='/about'>ABOUT</NavLink>
          <NavLink className="py-2 pl-6 " to='/contact'>CONTACT</NavLink>
        </div>
      </div>
    </div>
  )
}

export default Navbar