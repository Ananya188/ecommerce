import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { backendUrl, currency } from "../App";
import { toast } from "react-toastify";
import { assets } from "../assets/assets";

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const printRef = useRef();

  // Fetch all orders
  const fetchAllOrders = async () => {
    if (!token) return;
    try {
      const response = await axios.post(
        backendUrl + "/api/order/list",
        {},
        { headers: { token } }
      );
      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Update order status
  const statusHandler = async (event, orderId) => {
    try {
      const response = await axios.post(
        backendUrl + "/api/order/status",
        { orderId, status: event.target.value },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success("Order status updated");
        fetchAllOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Generate invoice
  const printInvoice = (order) => {
    setSelectedOrder(order);
    setTimeout(() => window.print(), 400);
  };

  // Filtered list
  const filteredOrders =
    filterStatus === "all"
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  return (
    <div className="p-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
        <h3 className="text-xl font-semibold mb-2 md:mb-0">Orders</h3>
        <div className="flex gap-2">
          <select
            className="border px-3 py-2 rounded-md"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Orders</option>
            <option value="Order Placed">Order Placed</option>
            <option value="Packing">Packing</option>
            <option value="Shipped">Shipped</option>
            <option value="Out of Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Returned">Returned</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders list */}
      <div>
        {filteredOrders.map((order, index) => (
          <div
            key={index}
            className="grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-200 p-5 md:p-8 my-3 text-xs sm:text-sm text-gray-700 rounded-lg"
          >
            <img className="w-12" src={assets.parcel_icon} alt="" />

            {/* Product details */}
            <div>
              <div>
                {order.items.map((item, idx) => (
                  <p key={idx} className="py-0.5">
                    {item.name} x {item.quantity}{" "}
                    <span className="text-gray-500">{item.size}</span>
                    {idx !== order.items.length - 1 ? "," : ""}
                  </p>
                ))}
              </div>

              {/* Customer + Address */}
              <p className="mt-3 mb-2 font-medium">
                {order.address.firstname + " " + order.address.lastname}
              </p>
              <div className="text-gray-600">
                <p>{order.address.street},</p>
                <p>
                  {order.address.city}, {order.address.state},{" "}
                  {order.address.country}, {order.address.zipcode}
                </p>
              </div>
              <p>{order.address.phone}</p>
            </div>

            {/* Order summary */}
            <div>
              <p className="text-sm sm:text-[15px]">
                Items : {order.items.length}
              </p>
              <p className="mt-3">Method: {order.paymentMethod}</p>
              <p>Payment: {order.payment ? "Done" : "Pending"}</p>
              <p>Date: {new Date(order.date).toLocaleDateString()}</p>
            </div>

            <p className="text-sm sm:text-[15px] font-medium">
              {currency}
              {order.amount}
            </p>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <select
                onChange={(event) => statusHandler(event, order._id)}
                value={order.status}
                className="p-2 font-semibold border rounded-md"
              >
                <option value="Order Placed">Order Placed</option>
                <option value="Packing">Packing</option>
                <option value="Shipped">Shipped</option>
                <option value="Out of Delivery">Out for Delivery</option>
                <option value="Delivered">Delivered</option>
                <option value="Returned">Returned</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <button
                onClick={() => setSelectedOrder(order)}
                className="px-3 py-1 border rounded-md text-sm hover:bg-gray-100"
              >
                View Details
              </button>
              <button
                onClick={() => printInvoice(order)}
                className="px-3 py-1 border rounded-md text-sm hover:bg-gray-100"
              >
                Generate Invoice
              </button>
            </div>
          </div>
        ))}

        {filteredOrders.length === 0 && (
          <p className="text-center text-gray-500 mt-8">No orders found.</p>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <div className="bg-white w-full max-w-2xl rounded-lg p-4 shadow-lg overflow-auto max-h-[90vh]">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-lg font-semibold">
                Order #{selectedOrder._id}
              </h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-600 hover:text-black"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Items */}
              <div>
                <h3 className="font-medium mb-2">Items</h3>
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm py-1">
                    <span>
                      {item.name} ({item.size})
                    </span>
                    <span>
                      {item.quantity} × {currency}
                      {item.price}
                    </span>
                  </div>
                ))}
                <div className="mt-3 font-medium">
                  Total: {currency}
                  {selectedOrder.amount}
                </div>
              </div>

              {/* Shipping */}
              <div>
                <h3 className="font-medium mb-2">Shipping Info</h3>
                <p>{selectedOrder.address.firstname} {selectedOrder.address.lastname}</p>
                <p>{selectedOrder.address.street}</p>
                <p>
                  {selectedOrder.address.city}, {selectedOrder.address.state},{" "}
                  {selectedOrder.address.country}
                </p>
                <p>{selectedOrder.address.zipcode}</p>
                <p className="mt-2 text-sm">📞 {selectedOrder.address.phone}</p>

                <div className="mt-3 text-sm">
                  <p>Payment: {selectedOrder.paymentMethod}</p>
                  <p>Status: {selectedOrder.status}</p>
                </div>
              </div>
            </div>

            {/* Return Request */}
            <div className="mt-5 border-t pt-3">
              <h3 className="font-medium mb-2">Return / Refund</h3>
              {selectedOrder.status === "Delivered" ? (
                <button
                  className="px-3 py-1 border rounded-md text-sm"
                  onClick={() => toast.info("Return request sent")}
                >
                  Request Return
                </button>
              ) : (
                <p className="text-sm text-gray-500">Return not available.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Printable Invoice */}
      {selectedOrder && (
        <div className="hidden print:block" ref={printRef}>
          <div className="p-8 text-sm">
            <h1 className="text-2xl font-bold mb-4">
              Invoice — {selectedOrder._id}
            </h1>
            <p>
              Customer: {selectedOrder.address.firstname}{" "}
              {selectedOrder.address.lastname}
            </p>
            <p>Date: {new Date(selectedOrder.date).toLocaleDateString()}</p>
            <hr className="my-3" />
            <table className="w-full border-collapse border">
              <thead>
                <tr>
                  <th className="border px-2 py-1 text-left">Product</th>
                  <th className="border px-2 py-1">Qty</th>
                  <th className="border px-2 py-1">Price</th>
                  <th className="border px-2 py-1">Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="border px-2 py-1">{item.name}</td>
                    <td className="border px-2 py-1 text-center">
                      {item.quantity}
                    </td>
                    <td className="border px-2 py-1 text-right">
                      {currency}
                      {item.price}
                    </td>
                    <td className="border px-2 py-1 text-right">
                      {currency}
                      {item.price * item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right mt-4 font-medium">
              Total: {currency}
              {selectedOrder.amount}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
