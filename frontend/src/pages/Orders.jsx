import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import axios from 'axios';

const Orders = () => {
  const { backendUrl, token, currency } = useContext(ShopContext);
  const [orderData, setorderData] = useState([]);

  const loadOrderData = async () => {
    try {
      if (!token) return null;

      const response = await axios.post(
        backendUrl + '/api/order/userorders',
        {},
        { headers: { token } }
      );

      if (response.data.success) {
        let allOrdersItem = [];
        response.data.orders.map((order) => {
          order.items.map((item) => {
            item['status'] = order.status;
            item['payment'] = order.payment;
            item['paymentMethod'] = order.paymentMethod;
            item['date'] = order.date;
            allOrdersItem.push(item);
          });
        });
        setorderData(allOrdersItem.reverse());
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadOrderData();
  }, [token]);

  const returnStatement =
    'You can return your order within 15 days of delivery. Ensure the items are unused and in original packaging.';
  const contactNumber = '+1-234-567-890';

  return (
    <div className="pt-16">
      <div className="text-2xl">
        <Title text1={'MY'} text2={'ORDERS'} />
      </div>
      <div>
        {orderData.map((item, index) => (
          <div
            key={index}
            className="py-4 text-gray-700 flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-gray-200"
          >
            {/* Order Item Details */}
            <div className="flex items-start gap-6 text-sm md:w-2/3">
              <img className="w-16 sm:w-20" src={item.image[0]} alt="" />
              <div>
                <p className="sm:text-base font-medium">{item.name}</p>
                <div className="flex items-center gap-3 mt-2 text-base text-gray-600">
                  <p>
                    {currency}
                    {item.price}
                  </p>
                  <p>Quantity: {item.quantity}</p>
                  <p>Size: {item.size}</p>
                </div>
                <p className="mt-2">
                  Date:{' '}
                  <span className="text-gray-400">
                    {new Date(item.date).toDateString()}
                  </span>
                </p>
                <p className="mt-2">
                  Payment:{' '}
                  <span className="text-gray-400">{item.paymentMethod}</span>
                </p>

                {/* Return & Contact Section */}
                <div className="mt-3 p-3 bg-gray-100 rounded-md">
                  <p className="text-sm mb-1">{returnStatement}</p>
                  <p className="text-sm">
                    Contact us:{' '}
                    <a
                      href={`tel:${contactNumber}`}
                      className="text-blue-600 hover:underline"
                    >
                      {contactNumber}
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Status & Actions */}
            <div className="md:w-1/3 flex flex-col md:justify-between gap-2">
              <div className="flex items-center gap-2">
                <p className="min-w-2 h-2 rounded-full bg-green-500"></p>
                <p className="text-sm md:text-base">{item.status}</p>
              </div>
              <button
                onClick={loadOrderData}
                className="border px-4 py-2 text-sm font-medium rounded-sm mt-2 md:mt-0"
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
