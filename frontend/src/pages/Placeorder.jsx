import React, { useContext, useState } from "react";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import { assets } from "../assets/frontend_assets/asset";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "react-toastify";

const Placeorder = () => {
  const [paymentMethod, setPaymentMethod] = useState("");
  const [loading, setLoading] = useState(false);
  const [razorpayKey, setRazorpayKey] = useState("");

  const {
    navigate,
    backendUrl,
    token,
    cartItems,
    setCartItems,
    getCartAmount,
    delivery_fee,
  } = useContext(ShopContext);

  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  // -------------------------
  // Razorpay Script Loader (Fix)
  // -------------------------
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isFormComplete = Object.values(formData).every(
    (v) => String(v).trim() !== ""
  );

  const formatOrderItems = () => {
    return cartItems.map((item) => ({
      _id: item.productId || item._id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      size: item.size,
    }));
  };

  // -------------------------
  // Razorpay Flow (Fixed)
  // -------------------------
  const handleRazorpayPayment = async (order,key) => {
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      toast.error("Failed to load Razorpay SDK. Check your internet.");
      return;
    }

    const options = {
      key:key,
      amount: order.amount,
      currency: "INR",
      name: "Shopify",
      description: "Order Payment",
      order_id: order.id,

      handler: async function (response) {
        try {
          const verifyRes = await axios.post(
            `${backendUrl}/api/order/verify-razorpay`,
            {
              ...response,
              address: formData,
              items: formatOrderItems(),
              amount: getCartAmount() + delivery_fee,
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (verifyRes.data.success) {
            toast.success("Payment successful!");

            await axios.delete(`${backendUrl}/api/cart/clear`, {
              headers: { Authorization: `Bearer ${token}` },
            });

            setCartItems([]);
            navigate("/orders");
          } else {
            toast.error("Payment verification failed");
          }
        } catch (err) {
          console.error(err);
          toast.error("Error verifying payment");
        }
      },

      prefill: {
        name: `${formData.firstname} ${formData.lastname}`,
        email: formData.email,
        contact: formData.phone,
      },
      theme: { color: "#000000" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();

    rzp.on("payment.failed", function () {
      toast.error("Payment failed. Try again.");
    });
  };

  // -------------------------
  // Submit Handler
  // -------------------------
  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (!isFormComplete) return toast.error("Please fill all delivery info.");
    if (!paymentMethod) return toast.error("Please select a payment method.");
    if (!token) return navigate("/login");
    if (cartItems.length === 0) return toast.error("Your cart is empty.");

    setLoading(true);

    try {
      const orderItems = formatOrderItems();
      const orderData = {
        address: formData,
        items: orderItems,
        amount: getCartAmount() + delivery_fee,
        paymentMethod,
      };

      let response;

      // ===========================
      // COD Order
      // ===========================
      if (paymentMethod === "cod") {
        response = await axios.post(`${backendUrl}/api/order/place`, orderData, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.success) {
          toast.success("Order placed successfully (COD)");

          await axios.delete(`${backendUrl}/api/cart/clear`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          setCartItems([]);
          navigate("/orders");
        } else {
          toast.error(response.data.message || "Order failed");
        }

        return;
      }

      // ===========================
      // Razorpay Payment
      // ===========================
      if (paymentMethod === "Razorpay") {
        const keyRes = await axios.get(`${backendUrl}/api/order/key`,  { headers: { Authorization: `Bearer ${token}` } });
        setRazorpayKey(keyRes.data.key);
        console.log("Razorpay frontend key:", keyRes.data.key);

        response = await axios.post(
          `${backendUrl}/api/order/razorpay`,
          { amount: getCartAmount() + delivery_fee },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success && response.data.order) {
          toast.info("Opening Razorpay...");
          handleRazorpayPayment(response.data.order,keyRes.data.key);
        } else {
          toast.error("Failed to start payment.");
        }

        return;
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Order failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex flex-col sm:flex-row justify-center items-start gap-8 sm:gap-12 px-4 sm:px-10 pt-8 sm:pt-12 min-h-[80vh] mx-auto max-w-6xl"
    >
      {/* DELIVERY FORM */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[460px]">
        <Title text1="DELIVERY" text2="INFORMATION" />
        {[
          ["firstname", "First Name"],
          ["lastname", "Last Name"],
          ["email", "Email Address"],
          ["street", "Street Address"],
          ["city", "City"],
          ["state", "State"],
          ["zipcode", "Zipcode"],
          ["country", "Country"],
          ["phone", "Phone Number"],
        ].map(([name, placeholder]) => (
          <input
            key={name}
            onChange={onChangeHandler}
            value={formData[name]}
            name={name}
            placeholder={placeholder}
            className="border border-gray-400 rounded py-2 px-3.5 w-full"
            type="text"
          />
        ))}
      </div>

      {/* DIVIDER */}
      <div className="hidden sm:block h-full w-[1px] bg-gray-300 mx-4"></div>

      {/* PAYMENT + CART */}
      <div className="mt-8 w-full sm:w-[380px]">
        <CartTotal />

        <div className="mt-10">
          <Title text1="PAYMENT" text2="METHOD" />

          <div className="flex flex-col gap-3 mt-3">
            {["Razorpay", "cod"].map((method) => (
              <div
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`flex items-center gap-3 border p-3 rounded cursor-pointer transition ${paymentMethod === method ? "border-black bg-gray-100" : ""
                  }`}
              >
                <p
                  className={`min-w-3.5 h-3.5 border rounded-full ${paymentMethod === method ? "bg-black" : ""
                    }`}
                ></p>

                {method === "Razorpay" ? (
                  <img className="h-5" src={assets.razorpay_logo} alt="razorpay" />
                ) : (
                  <p className="text-gray-700 font-medium">Cash on Delivery</p>
                )}
              </div>
            ))}
          </div>

          <div className="text-end mt-8">
            <button
              type="submit"
              disabled={!isFormComplete || !paymentMethod || loading}
              className={`px-16 py-3 text-sm rounded transition ${isFormComplete && paymentMethod && !loading
                  ? "bg-black text-white cursor-pointer"
                  : "bg-gray-400 text-gray-200 cursor-not-allowed"
                }`}
            >
              {loading ? "PROCESSING..." : "PLACE ORDER"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default Placeorder;
