import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import { assets } from "../assets/frontend_assets/asset";
import CartTotal from "../components/CartTotal";

const Cart = () => {
  const { cartItems, currency, updateQuantity, removeFromCart, navigate, token } = useContext(ShopContext);
  const [cartData, setCartData] = useState([]);

  useEffect(() => {
    setCartData(cartItems || []);
  }, [cartItems]);

  const handleCheckout = () => {
    if (!cartData.length) {
      alert("Your cart is empty! Please add items before checkout.");
      return;
    }
    navigate(token ? "/place-order" : "/login");
  };

  return (
    <div className="pt-14">
      <div className="text-2xl mb-3">
        <Title text1={"YOUR"} text2={"CART"} />
      </div>

      <div>
        {cartData.map((item, index) => {
          const product = item.productDetails || [];
          
          // Extract productId, size, and attributes safely
          const productId = item.product?._id || item.product;
          const sizeArray = Array.isArray(item.size) ? item.size : [item.size];
          const attributes = item.attributes || [];

          // Handler for quantity change
          const onQuantityChange = (newQuantity) => {
            if (newQuantity > 0) {
              updateQuantity(productId, sizeArray, newQuantity, attributes);
            }
          };

          return (
            <div
              key={item._id || index}
              className="py-4 text-gray-700 grid grid-cols-[4fr_0.5fr_0.5fr] sm:grid-cols-[4fr_2fr_0.5fr] items-center gap-4"
            >
              <div className="flex items-start gap-6">
                <img
                  className="w-16 sm:w-20"
                  src={product.images?.[0]?.url || assets.placeholder_img}
                  alt={product.name || "Product"}
                />
                <div>
                  <p className="text-xs sm:text-lg font-medium">{product.name}</p>
                  <div className="flex items-center gap-5 mt-2">
                    <p>{currency}{item.price}</p>
                    {item.size && (
                      <p className="px-2 sm:px-3 sm:py-1 border bg-slate-50">{item.size}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Quantity input */}
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => onQuantityChange(Number(e.target.value))}
                className="border max-w-10 sm:max-w-20 px-1 sm:px-2 py-1"
              />

              {/* Remove button */}
              <img
                onClick={() => removeFromCart(item._id)}
                className="w-4 mr-4 sm:w-5 cursor-pointer"
                src={assets.bin_icon}
                alt="Remove"
              />
            </div>
          );
        })}
      </div>

      <div className="flex justify-end my-20">
        <div className="w-full sm:w-[450px]">
          <CartTotal />
          <div className="w-full text-end">
            <button
              onClick={handleCheckout}
              disabled={!cartData.length}
              className={`bg-black text-white text-sm my-8 px-8 py-3 ${!cartData.length ? "opacity-50 cursor-not-allowed" : ""
                }`}
            >
              PROCEED TO CHECKOUT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
