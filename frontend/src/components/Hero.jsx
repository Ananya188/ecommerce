import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/frontend_assets/asset'

const Hero = () => {
  // Replace with multiple images for slider
  const sliderImages = [
     "https://picsum.photos/600/400?random=2",
    assets.about_img,
    "https://picsum.photos/600/400?random=2",
    "https://picsum.photos/600/400?random=3",
  ]

  const [currentIndex, setCurrentIndex] = useState(0)

  // Auto slide every 3s
  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide()
    }, 3000)
    return () => clearInterval(interval)
  }, [currentIndex])

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev === sliderImages.length - 1 ? 0 : prev + 1
    )
  }

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? sliderImages.length - 1 : prev - 1
    )
  }

  const goToSlide = (index) => {
    setCurrentIndex(index)
  }

  return (
    <div className="relative top-8 flex flex-col sm:flex-row border border-gray-100">
      {/* Hero Left Side */}
      <div className="w-full sm:w-1/2 flex items-center justify-center py-10 sm:py-0">
        <div className="text-[#414141] px-6">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">
            Welcome to Our Store
          </h1>
          <p className="text-gray-600 mb-6">
            Explore the latest collections and offers.
          </p>
        <Link to="/collection"><button className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 transition">
            Shop Now
          </button></Link>
        </div>
      </div>

      {/* Hero Right Side (Slider) */}
      <div className="relative w-full sm:w-1/2 h-[300px] sm:h-[400px] overflow-hidden">
        {/* Images */}
        <div
          className="flex transition-transform ease-in-out duration-700 h-full"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {sliderImages.map((img, index) => (
            <img
              key={index}
              src={img}
              alt="slide"
              className="w-full h-full object-cover flex-shrink-0"
            />
          ))}
        </div>

        {/* Left Arrow */}
        <button
          onClick={prevSlide}
          className="absolute top-1/2 left-4 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full"
        >
          ◀
        </button>

        {/* Right Arrow */}
        <button
          onClick={nextSlide}
          className="absolute top-1/2 right-4 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full"
        >
          ▶
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {sliderImages.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full ${
                currentIndex === index ? "bg-white" : "bg-gray-400"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Hero
