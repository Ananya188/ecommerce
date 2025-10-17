import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { backendUrl } from '../App';
import { toast } from 'react-toastify';
import { Eye, EyeOff } from 'lucide-react'; // 👁️ for show/hide icons
import { useNavigate } from 'react-router-dom';

const Login = ({ setToken }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // 🔹 Auto-redirect if already logged in
  useEffect(() => {
    const savedToken = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    if (savedToken) {
      setToken(savedToken);
      navigate('/'); // 🚀 Directly go to dashboard
    }
  }, [navigate, setToken]);

  // 🔹 Load saved email (for "Remember Me")
  useEffect(() => {
    const savedEmail = localStorage.getItem('adminEmail');
    if (savedEmail) setEmail(savedEmail);
  }, []);

  // 🔹 Handle form submit
  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${backendUrl}/api/admin/login`, { email, password });

      if (response.data.success) {
        const token = response.data.token;
        setToken(token);

        // ✅ Save token & email based on Remember Me
        if (rememberMe) {
          localStorage.setItem('adminToken', token);
          localStorage.setItem('adminEmail', email);
        } else {
          sessionStorage.setItem('adminToken', token);
        }

        toast.success('Login successful!');
        navigate('/'); // 🚀 Redirect to dashboard after login
      } else {
        toast.error(response.data.message || 'Login failed');
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center w-full bg-gray-50">
      <div className="bg-white shadow-md rounded-lg px-8 py-6 max-w-md w-full">
        <h1 className="text-2xl font-bold mb-6 text-center">Admin Login</h1>

        <form onSubmit={onSubmitHandler}>
          {/* Email Field */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-600 mb-2">Email Address</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-md w-full px-3 py-2 border border-gray-300 outline-none focus:ring-2 focus:ring-black"
              type="email"
              placeholder="your@email.com"
              required
            />
          </div>

          {/* Password Field with Show/Hide */}
          <div className="mb-4 relative">
            <label className="block text-sm font-medium text-gray-600 mb-2">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-md w-full px-3 py-2 border border-gray-300 outline-none pr-10 focus:ring-2 focus:ring-black"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              required
            />
            <button
              type="button"
              className="absolute right-3 top-9 text-gray-500"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Remember Me + Forgot Password */}
          <div className="flex items-center justify-between mb-4">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Remember Me
            </label>
            <a href="/forgot-password" className="text-sm text-blue-600 hover:underline">
              Forgot Password?
            </a>
          </div>

          {/* Submit Button */}
          <button
            disabled={loading}
            className={`mt-2 w-full py-2 px-4 rounded-md text-white bg-black hover:bg-gray-900 transition ${
              loading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
            type="submit"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
