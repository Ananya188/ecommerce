import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import axios from 'axios';

const Orders = () => {
  const { backendUrl, token, currency } = useContext(ShopContext);
  const [orderData, setOrderData] = useState([]);

  const loadOrderData = async () => {
    try {
      if (!token) return;

      const response = await axios.get(
        `${backendUrl}/api/order/myorders`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        let allItems = [];

        response.data.orders.forEach(order => {
          order.items.forEach(item => {
            const product = item.product || {};

            const productImage =
              product?.images?.[0].url || "/placeholder.png";

            const productName =
              product?.name || item?.name || "Unknown Product";

            const productPrice =
              product?.price ?? item?.price ?? 0;

            const size =
              item?.size ||
              product?.size?.[0] ||
              "N/A";

            allItems.push({
              productImage,
              productName,
              productPrice,
              quantity: item.quantity,
              size,
              status: order.orderStatus,
              paymentMethod: order.paymentMethod,
              date: order.createdAt
            });
          });
        });

        setOrderData(allItems);
      }
    } catch (error) {
      console.log("Order load error:", error);
    }
  };

  useEffect(() => {
    loadOrderData();
  }, [token]);

  return (
    <div className="pt-16">

      <div className="text-2xl">
        <Title text1="MY" text2="ORDERS" />
      </div>

      <div className="mt-6">
        {orderData.length === 0 && (
          <p className="text-gray-500">No orders yet.</p>
        )}

        {orderData.map((item, index) => (
          <div
            key={index}
            className="py-4 border-b flex flex-col md:flex-row justify-between gap-4"
          >

            {/* LEFT SIDE */}
            <div className="flex gap-4 text-sm md:w-2/3">
              <img
                src={item.productImage}
                alt={item.productName}
                className="w-20 h-20 object-cover rounded"
              />

              <div>
                <p className="text-lg font-medium">{item.productName}</p>

                <p className="text-gray-600 mt-1">
                  {currency}{item.productPrice} × {item.quantity}
                </p>

                <p className="text-gray-600 mt-1">
                  Size: <span className="font-medium">{item.size}</span>
                </p>

                <p className="text-gray-600 mt-1">
                  Order Date:{" "}
                  <span className="text-gray-400">
                    {new Date(item.date).toLocaleDateString()}
                  </span>
                </p>

                <p className="text-gray-600 mt-1">
                  Payment: <span className="text-gray-400">{item.paymentMethod}</span>
                </p>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="md:w-1/3 flex flex-col justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    item.status === "Delivered"
                      ? "bg-green-500"
                      : item.status === "Shipped"
                      ? "bg-blue-500"
                      : item.status === "Processing"
                      ? "bg-orange-500"
                      : "bg-gray-400"
                  }`}
                ></span>

                <p className="text-sm md:text-base font-medium">
                  {item.status}
                </p>
              </div>

              <button
                onClick={loadOrderData}
                className="border px-4 py-2 rounded mt-2 text-sm"
              >
                Track Order
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};

export default Orders;
