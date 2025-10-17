import React, { useState } from "react";
import { assets } from "../assets/frontend_assets/asset";

const ComingSoon = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Thanks for signing up! We'll notify you at: ${email}`);
    setEmail("");
  };

  return (
    <div className="py-8 md:py-5 flex flex-col md:flex-row">
      {/* Left Section */}
      <div className="w-full md:w-1/2 bg-slate-600 text-white flex flex-col justify-center px-6 md:px-12 py-8">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-center md:text-left">
          Coming Soon
        </h1>
        <p className="text-base md:text-lg text-gray-300 mb-8 leading-relaxed text-center md:text-left">
          Where fashion meets individuality.  
          We create{" "}
          <span className="text-white font-semibold">
            customized designer clothing
          </span>{" "}
          crafted exclusively for you.
        </p>

        {/* Trial Form */}
        <div className="bg-white/10 p-6 rounded-2xl shadow-lg max-w-md w-full mx-auto md:mx-0 backdrop-blur">
          <h2 className="text-lg md:text-xl font-semibold mb-2 text-center">
            Get Early Access
          </h2>
          <p className="text-gray-400 text-sm text-center mb-4">
            Join our trial and be the first to experience tailor-made designs.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="email"
              required
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="p-3 rounded-lg border border-gray-600 bg-black text-white focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button
              type="submit"
              className="bg-white text-black font-semibold py-3 rounded-lg hover:bg-gray-200 transition"
            >
              Join the Trial
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-sm text-gray-400 mt-10 text-center md:text-left">
          © {new Date().getFullYear()} Nitinuton — Designer Wear, Custom for You.
        </p>
      </div>

      {/* Right Section - Fashion Image */}
      <div className="w-full md:w-1/2 relative h-64 md:h-auto">
        <img
          src={assets.coming_soon}
          alt="Designer Clothing"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg text-center px-4">
            Exclusive. Elegant. Yours.
          </h2>
        </div>
      </div>
    </div>
  );
};

export default ComingSoon;
