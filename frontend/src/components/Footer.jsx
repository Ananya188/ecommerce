import React from 'react'
import { assets } from '../assets/frontend_assets/asset'
import { asset } from '../assets/assets'

const Footer = () => {
  return (
    <div>
        <div className='flex flex-col sm:grid grid-cols-[3fr_2fr_2fr_2fr] gap-5 my-10 mt-20 text-sm'>
            <div>
                <img src={asset.logofoot} className='w-40 mb-5' alt="" />
                <p className='w-full md:w-2/3  text-gray-600'>
                In entertainment, a tagline is a short text which serves to clarify a thought for, or is designed with a form of, dramatic effect. 
                </p>
            </div>
            
            <div>
                <p className='text-xl font-medium mb-6'>COMPANY</p>
                  <ul className='flex flex-col gap-1 text-gray-600'>
                    <li>Home</li>
                    <li>About us</li>
                    <li>Delivery</li>
                    <li>Privacy Policy</li>
                  </ul>
            </div>

            <div>
                <p className='text-xl font-medium mb-6'>SOCIAL MEDIA</p>
                  <ul className='flex flex-col gap-1 text-gray-600'>
                    <li>@facebook</li>
                    <li>@instagram</li>
                    <li>@youtude</li>
                    <li>@linkedIn</li>
                  </ul>
            </div>

            <div>
              <p className='text-xl font-medium mb-6'>Get in Touch</p>
              <ul className='flex flex-col gap-1 text-gray-600'>
                <li>+1-212-456-48902</li>
                <li>contact@nitinuton.com</li>
              </ul>
            </div>
        </div>
        <div>
          <hr />
          <p className='py-5 text-sm text-center'>Copyright 2025@ nitinuton.com - All Right Reserved.</p>
        </div>
    </div>
  )
}

export default Footer