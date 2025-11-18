import React, { useState, useContext, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/frontend_assets/asset';

const Navbar = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const { setShowSearch, getCartCount, navigate, token, setToken, setCartItems, location } = useContext(ShopContext);

  const logout = () => {
    navigate('/login');
    localStorage.removeItem('token');
    setToken('');
    setCartItems({});
    setVisible(false);
  };

  useEffect(() => {
    setEnabled(location.pathname === "/coming-soon");
  }, [location.pathname]);

  const handleToggle = () => {
    const newState = !enabled;
    setEnabled(newState);
    navigate(newState ? "/coming-soon" : "/");
  };

  const hideMenuLinks = ['/coming-soon'];

  const destinationLabel = enabled ? "Coming Soon" : "Click Me";

  return (
    <>
      <div className="flex items-center justify-between px-4 py-2 h-20 font-medium">
        {/* Toggle Button - Desktop only */}
        <div className="hidden sm:flex">
          <div
            role="button"
            tabIndex={0}
            aria-pressed={enabled}
            aria-label="Toggle destination"
            onClick={handleToggle}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleToggle();
              }
            }}
            className={`relative w-28 sm:w-40 h-8 sm:h-10 flex items-center rounded-full p-5 cursor-pointer transition-colors duration-300 ${enabled ? "bg-slate-700" : "bg-gray-400"
              }`}
          >
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-sm sm:text-xl font-medium text-white">
                {destinationLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Logo */}
        <Link to="/" className="flex-shrink-0">
          <img src={assets.logo} className="w-40 sm:w-50 cursor-pointer" alt="Logo" />
        </Link>

        {/* Desktop Navbar */}
        <div className="hidden sm:flex items-center gap-6">
          <img
            onClick={() => { setShowSearch(true); navigate("/collection"); }}
            src="https://cdn-icons-png.flaticon.com/128/751/751463.png"
            className="w-5 cursor-pointer"
            alt="Search"
          />

          {/* Profile Dropdown */}
          <div className="group relative">
            <img
              onClick={() => (token ? null : navigate("/login"))}
              className="w-5 cursor-pointer"
              src="https://cdn-icons-png.flaticon.com/128/1144/1144760.png"
              alt="Profile"
            />
            {token && (
              <div className="group-hover:block z-30 hidden absolute left-0 pt-4">
                <div className="flex flex-col gap-2 w-32 py-3 px-5 bg-slate-300 text-gray-500 rounded shadow-lg">
                  <p className="cursor-pointer hover:text-black" onClick={() => navigate('/profile')}>My Profile</p>
                  <p className="cursor-pointer hover:text-black" onClick={() => navigate("/orders")}>Orders</p>
                  <p className="cursor-pointer hover:text-black" onClick={logout}>Logout</p>
                </div>
              </div>
            )}
          </div>

          {/* Cart */}
          <Link to="/cart" className="relative mr-4">
            <img src="https://cdn-icons-png.flaticon.com/128/2838/2838895.png" className="w-6" alt="Cart" />
            <p className="absolute right-[-5px] bottom-[10px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
              {getCartCount()}
            </p>
          </Link>
        </div>

        {/* Mobile Icons */}
        <div className="flex sm:hidden items-center gap-4">
          {/* Simple toggle button for mobile */}
          <button
            onClick={handleToggle}
            className={`w-6 h-6 flex items-center justify-center rounded-full ${enabled ? "bg-slate-300" : "bg-gray-400"} cursor-pointer`}
          >
            {enabled ?  "✖" : "✔"}
          </button>


          {/* Cart */}
          <Link to="/cart" className="relative">
            <img src="https://cdn-icons-png.flaticon.com/128/2838/2838895.png" className="w-6" alt="Cart" />
            <p className="absolute right-[-5px] bottom-[10px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
              {getCartCount()}
            </p>
          </Link>

          {/* Hamburger Menu */}
          <img
            onClick={() => setVisible(true)}
            src="https://cdn-icons-png.flaticon.com/128/10513/10513594.png"
            className="w-6 cursor-pointer"
            alt="Menu"
          />
        </div>
      </div>

      {/* Mobile Sidebar */}
      {!hideMenuLinks.includes(location.pathname) && (
        <div
          className={`fixed top-0 right-0 bottom-0 z-50 overflow-hidden bg-white transition-all duration-300 shadow-lg ${visible ? "w-3/4" : "w-0"
            }`}
        >
          <div className="flex flex-col text-gray-600 h-full">
            <div
              onClick={() => setVisible(false)}
              className="flex items-center p-4 cursor-pointer border-b"
            >
              <img
                src="https://cdn-icons-png.flaticon.com/128/16202/16202733.png"
                className="h-6"
                alt="Back"
              />
              <p className="ml-2">Back</p>
            </div>

            <NavLink className="py-3 pl-6 border-b" to="/" onClick={() => setVisible(false)}>HOME</NavLink>
            <NavLink className="py-3 pl-6 border-b uppercase" to="/collection" onClick={() => setVisible(false)}>Fashionista</NavLink>
            <NavLink className="py-3 pl-6 border-b uppercase" to="/industry" onClick={() => setVisible(false)}>InduGuard</NavLink>
            <NavLink className="py-3 pl-6 border-b" to="/about" onClick={() => setVisible(false)}>ABOUT US</NavLink>
            <NavLink className="py-3 pl-6 border-b" to="/contact" onClick={() => setVisible(false)}>CONTACT</NavLink>

            {token ? (
              <>
                <p className="py-3 pl-6 border-b cursor-pointer" onClick={() => { navigate('/profile'); setVisible(false); }}>MY PROFILE</p>
                <p className="py-3 pl-6 border-b cursor-pointer" onClick={() => { navigate('/orders'); setVisible(false); }}>ORDERS</p>
                <p className="py-3 pl-6 border-b cursor-pointer" onClick={logout}>LOGOUT</p>
              </>
            ) : (
              <p className="py-3 pl-6 border-b cursor-pointer" onClick={() => { navigate('/login'); setVisible(false); }}>LOGIN</p>
            )}
          </div>
        </div>
      )}

      {/* Desktop Main Links */}
      {!hideMenuLinks.includes(location.pathname) && (
        <nav className='hidden sm:flex justify-center mt-2'>
          <ul className='flex gap-10 text-sm text-gray-700'>
            <NavLink to='/' className="flex flex-col items-center gap-1 uppercase">Dawn</NavLink>
            <NavLink to='/collection' className="flex flex-col items-center gap-1 uppercase">Fashionista</NavLink>
            <NavLink to='/industry' className="flex flex-col items-center gap-1 uppercase">InduGuard</NavLink>
            <NavLink to='/about' className="flex flex-col items-center gap-1 uppercase">About Us</NavLink>
            <NavLink to='/contact' className="flex flex-col items-center gap-1 uppercase">Contact</NavLink>
          </ul>
        </nav>
      )}
    </>
  );
};

export default Navbar;
