import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "₹";
  const delivery_fee = 10;
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartItems, setCartItems] = useState([]); // now matches backend array
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // -------------------- 🟢 Add to Cart --------------------
  const addToCart = async (product, size, variantId = null, attributes = {}) => {
    if (!size) {
      toast.error("Select Product Size");
      return;
    }

    const productId = typeof product === "string" ? product : product?._id || product?.id;
    if (!productId) {
      toast.error("Invalid product");
      return;
    }

    if (!token) {
      toast.warning("Please login to add items to your cart");
      return navigate("/login");
    }

    try {
      const payload = {
        items: [{ productId, quantity: 1, size, variantId, attributes }],
      };

      const res = await axios.post(`${backendUrl}/api/cart/add`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCartItems(res.data.items || []);
      toast.success("Item added to cart!");
    } catch (error) {
      console.error("Add to cart error:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to add to cart");
    }
  };

  // -------------------- 🟡 Get Cart --------------------
  const getUserCart = async (tokenValue) => {
    try {
      const res = await axios.get(`${backendUrl}/api/cart/list`, {
        headers: { Authorization: `Bearer ${tokenValue}` },
      });
      setCartItems(res.data.items || []);
    } catch (error) {
      console.error("Get cart error:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to fetch cart");
    }
  };

  // -------------------- 🔵 Update Quantity --------------------
const updateQuantity = async (productId, size, quantity, attributes = {}) => {
  if (!token) return toast.warning("Please login to update your cart");

  try {
    const payload = {
      items: [
        {
          productId,
          size, // Can be "L" or ["L"] (controller normalizes it)
          quantity,
          attributes, // Optional, defaults to {}
        },
      ],
    };

    const res = await axios.put(
      `${backendUrl}/api/cart/update`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    setCartItems(res.data.items || []);
  } catch (error) {
    console.error("Update cart error:", error.response?.data || error);
    toast.error(error.response?.data?.message || "Failed to update cart");
  }
};

  // -------------------- 🔴 Remove Item --------------------
  const removeFromCart = async (itemId) => {
    if (!token) return toast.warning("Please login to update your cart");

    try {
      const res = await axios.delete(`${backendUrl}/api/cart/remove/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems(res.data.cart?.items || []);
      toast.success("Item removed");
    } catch (error) {
      console.error("Remove item error:", error.response?.data || error);
      toast.error(error.response?.data?.message || "Failed to remove item");
    }
  };

  // -------------------- 💰 Cart Amount --------------------
  const getCartAmount = () => {
      return cartItems.reduce((sum, item) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.quantity) || 0;
    return sum + price * qty;
  }, 0);
  };

  // -------------------- 🧮 Cart Count --------------------
  const getCartCount = () => {
      return cartItems.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    return sum + qty;
  }, 0);
  };

  // -------------------- 🛍️ Fetch Products --------------------
  const getProductData = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/product/list`);
      setProducts(res.data.products || []);
    } catch (error) {
      toast.error("Failed to fetch products");
      console.error(error);
    }
  };

  // -------------------- 📝 Reviews --------------------
  const getReviews = async (productId) => {
    try {
      const res = await axios.get(`${backendUrl}/api/reviews/list/${productId}`);
      return Array.isArray(res.data) ? res.data : res.data.reviews || [];
    } catch (error) {
      console.error("Error fetching reviews:", error);
      return [];
    }
  };

  const postReview = async (productId, reviewData) => {
    if (!token) return toast.error("Please login to post a review");

    try {
      const res = await axios.post(`${backendUrl}/api/reviews/${productId}`, reviewData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Review added successfully!");
      return res.data.review;
    } catch (error) {
      console.error("Post review error:", error);
      toast.error("Failed to post review");
    }
  };

  // -------------------- 🪄 Init --------------------
  useEffect(() => {
    getProductData();
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
      getUserCart(savedToken);
    }
  }, []);

  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    getCartCount,
    getCartAmount,
    updateQuantity,
    navigate,
    backendUrl,
    setToken,
    token,
    location,
    getReviews,
    postReview,
  };

  return <ShopContext.Provider value={value}>{props.children}</ShopContext.Provider>;
};

export default ShopContextProvider;
