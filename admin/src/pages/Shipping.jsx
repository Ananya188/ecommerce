// src/pages/AdminCourierPanel.jsx
import React, { useState, useEffect } from "react";

const couriers = ["FedEx", "DHL", "Shiprocket"];

const Shipping = () => {
  const [selectedCourier, setSelectedCourier] = useState(couriers[0]);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shipmentStatus, setShipmentStatus] = useState(null);
  const [deliveryCharges, setDeliveryCharges] = useState(0);
  const [deliveryZones, setDeliveryZones] = useState(["Zone 1", "Zone 2"]);
  const [returnShipments, setReturnShipments] = useState([]);

  // Mock function for fetching shipment status
  const trackShipment = async () => {
    // Replace this with actual courier API call
    setShipmentStatus(`Shipment ${trackingNumber} is In Transit`);
  };

  // Mock function for generating shipping label
  const generateLabel = () => {
    alert(`Shipping label generated for ${selectedCourier}!`);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Courier Management</h1>

      {/* Courier Selection */}
      <div className="mb-6">
        <label className="block mb-2 font-semibold">Select Courier:</label>
        <select
          className="border p-2 rounded w-full"
          value={selectedCourier}
          onChange={(e) => setSelectedCourier(e.target.value)}
        >
          {couriers.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Shipping Label */}
      <div className="mb-6">
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          onClick={generateLabel}
        >
          Generate & Print Shipping Label
        </button>
      </div>

      {/* Track Shipment */}
      <div className="mb-6">
        <label className="block mb-2 font-semibold">Tracking Number:</label>
        <input
          type="text"
          className="border p-2 rounded w-full mb-2"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
        />
        <button
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          onClick={trackShipment}
        >
          Track Shipment
        </button>
        {shipmentStatus && (
          <p className="mt-2 text-gray-700 font-medium">{shipmentStatus}</p>
        )}
      </div>

      {/* Delivery Charges & Zones */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Delivery Charges & Zones</h2>
        <div className="flex gap-4 items-center mb-2">
          <input
            type="number"
            className="border p-2 rounded w-32"
            value={deliveryCharges}
            onChange={(e) => setDeliveryCharges(e.target.value)}
          />
          <span>₹ Delivery Charges</span>
        </div>
        <ul className="list-disc list-inside">
          {deliveryZones.map((zone, idx) => (
            <li key={idx}>{zone}</li>
          ))}
        </ul>
      </div>

      {/* Return Shipments */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Return Shipments (RTO/RTD)</h2>
        {returnShipments.length === 0 ? (
          <p>No return shipments yet.</p>
        ) : (
          <ul className="list-disc list-inside">
            {returnShipments.map((r, idx) => (
              <li key={idx}>{r}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Shipping;

