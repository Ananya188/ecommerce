import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import Title from "../components/Title";

const Profile = () => {
  const { backendUrl, token } = useContext(ShopContext);

  const [user, setUser] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
  });

  const [form, setForm] = useState(user);
  const [isEditing, setIsEditing] = useState(false);
  const [coupons, setCoupons] = useState([]);

  // ✅ Load user details
  const loadUserData = async () => {
    try {
      if (!token) return;
      const response = await axios.get(`${backendUrl}/api/user/profile`, {
        headers: { token },
      });
      if (response.data.success) {
        setUser(response.data.user);
        setForm(response.data.user);
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  // ✅ Load coupons
  const loadCoupons = async () => {
    try {
      if (!token) return;
      const response = await axios.get(`${backendUrl}/api/user/coupons`, {
        headers: { token },
      });
      if (response.data.success) {
        setCoupons(response.data.coupons);
      }
    } catch (error) {
      console.error("Error loading coupons:", error);
    }
  };

  // ✅ Save updated profile
  const handleSave = async () => {
    try {
      const response = await axios.put(
        `${backendUrl}/api/user/update`,
        form,
        { headers: { token } }
      );
      if (response.data.success) {
        setUser(form);
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    loadUserData();
    loadCoupons();
  }, [token]);

  // ✅ Check if profile is empty (disable Edit)
  const isProfileEmpty = Object.values(user).every((val) => !val);

  return (
    <div className="flex flex-col items-center py-10">
      {/* Profile Section */}
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-md p-6">
          <div className='text-xl sm:text-2xl my-3'>
          <Title text1={'MY'} text2={'PROFILE'} />
        </div>

        {isEditing ? (
          <div className="space-y-6">
            {/* Basic Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Basic Info
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="firstname"
                  value={form.firstname || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                  placeholder="First Name"
                />
                <input
                  type="text"
                  name="lastname"
                  value={form.lastname || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                  placeholder="Last Name"
                />
                <input
                  type="email"
                  name="email"
                  value={form.email || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2 col-span-2"
                  placeholder="Email"
                />
                <input
                  type="text"
                  name="phone"
                  value={form.phone || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2 col-span-2"
                  placeholder="Phone"
                />
              </div>
            </div>

            {/* Address Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                Address Info
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="street"
                  value={form.street || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2 col-span-2"
                  placeholder="Street"
                />
                <input
                  type="text"
                  name="city"
                  value={form.city || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                  placeholder="City"
                />
                <input
                  type="text"
                  name="state"
                  value={form.state || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                  placeholder="State"
                />
                <input
                  type="text"
                  name="zipcode"
                  value={form.zipcode || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                  placeholder="Zipcode"
                />
                <input
                  type="text"
                  name="country"
                  value={form.country || ""}
                  onChange={handleChange}
                  className="border rounded-lg px-3 py-2"
                  placeholder="Country"
                />
              </div>
            </div>

            {/* Save + Cancel Buttons */}
            <div className="flex gap-4 mt-4">
              <button
                onClick={handleSave}
                disabled={JSON.stringify(form) === JSON.stringify(user)}
                className={`flex-1 py-2 rounded-lg font-medium 
                  ${
                    JSON.stringify(form) === JSON.stringify(user)
                      ? "bg-gray-400 cursor-not-allowed text-white"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
              >
                Save Changes
              </button>
              <button
                onClick={() => {
                  setForm(user);
                  setIsEditing(false);
                }}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Basic Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Basic Info
              </h3>
              <p><span className="font-semibold">First Name:</span> {user.firstname}</p>
              <p><span className="font-semibold">Last Name:</span> {user.lastname}</p>
              <p><span className="font-semibold">Email:</span> {user.email}</p>
              <p><span className="font-semibold">Phone:</span> {user.phone}</p>
            </div>

            {/* Address Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Address Info
              </h3>
              <p><span className="font-semibold">Street:</span> {user.street}</p>
              <p><span className="font-semibold">City:</span> {user.city}</p>
              <p><span className="font-semibold">State:</span> {user.state}</p>
              <p><span className="font-semibold">Zipcode:</span> {user.zipcode}</p>
              <p><span className="font-semibold">Country:</span> {user.country}</p>
            </div>

            {/* Edit button */}
            <button
              onClick={() => setIsEditing(true)}
              disabled={isProfileEmpty}
              className={`w-full py-2 rounded-lg mt-2 
                ${
                  isProfileEmpty
                    ? "bg-gray-400 cursor-not-allowed text-white"
                    : "bg-gray-800 hover:bg-gray-900 text-white"
                }`}
            >
              Edit Profile
            </button>
          </div>
        )}
      </div>

      {/* Coupons Section */}
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-6 mt-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">My Coupons 🎉</h2>
        {coupons.length === 0 ? (
          <p className="text-gray-500">No coupons available right now.</p>
        ) : (
          <div className="space-y-3">
            {coupons.map((coupon) => (
              <div
                key={coupon._id}
                className="flex justify-between items-center border rounded-lg p-3 hover:bg-gray-50"
              >
                <div>
                  <p className="font-semibold text-blue-600">{coupon.code}</p>
                  <p className="text-sm text-gray-600">{coupon.desc}</p>
                </div>
                <button
                  className="bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600"
                  onClick={() => navigator.clipboard.writeText(coupon.code)}
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
