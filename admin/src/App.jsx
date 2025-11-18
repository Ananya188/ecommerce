import React, { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { Routes, Route } from 'react-router-dom'
import Add from './pages/Add'
import List from './pages/list'
import Orders from './pages/orders'
import Login from './components/Login'
import { ToastContainer } from 'react-toastify';
import Dashboard from './pages/Dashboard'
import Customer from './pages/Customer'
import Shipping from './pages/Shipping'
import Marketing from './pages/Marketing'
import Review from './components/Review'
import CreateAdmin from './components/CreateAdmin'
import ManageAdmin from './components/ManageAdmin'
import EditProduct from './pages/EditProduct'
import ProductDetail from './pages/ProductDetails'
import Category from './components/Category'
// import Product from './components/Product'


export const backendUrl = import.meta.env.VITE_BACKEND_URL
export const currency = '₹'

const App = () => {

  const [token, setToken] = useState(localStorage.getItem('token')?localStorage.getItem('token') : '');

  useEffect(()=>{
    localStorage.setItem('token',token)
  },[token])


  return (
    <div className='bg-gray-50'>
      <ToastContainer />
      {token === ""
        ? <Login setToken={setToken} />
        : <>
          <Navbar setToken={setToken} />
          <hr />
          <div className='flex w-full'>
            <Sidebar userRole="superadmin" />
            <div className='w-[70%] mx-auto ml-[max(5vw,25px)] my-8 text-gray-600 text-base'>
              <Routes>
                <Route path='/' element={<Dashboard />} />
                {/* <Route path='/product' element={<Product />}/> */}
                <Route path='/products/add' element={<Add token={token} />} />
                <Route path='/products/list' element={<List token={token} />} />
                <Route path='/orders' element={<Orders token={token} />} />
                <Route path='/customer' element={<Customer/>}/>
                <Route path='/shipping' element={<Shipping />}/>
                <Route path='/marketing' element={<Marketing/>}/>
                <Route path='/review' element={<Review />}/>
                <Route path='/edit-product/:id' element={<EditProduct token={token} />}/>
                <Route path='/product/:id' element={<ProductDetail/>}/>
                <Route path='/users/create-admin' element={<CreateAdmin token={token} />}/>
                <Route path='/users/manage-admins' element={<ManageAdmin />}/>
                <Route path='/category' element={<Category/>}/>

              </Routes>
            </div>
          </div>
        </>
      }
    </div>

  )
}

export default App