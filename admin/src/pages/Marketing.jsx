// AdminMarketingPage.jsx
import React, { useState } from "react";

const tabs = [
    "Coupons & Discounts",
    "Flash Sales & Offers",
    "Loyalty Points",
    "Email/SMS Campaigns",
    "Push Notifications",
];

const Marketing = () => {
    const [activeTab, setActiveTab] = useState(tabs[0]);

    const renderTabContent = () => {
        switch (activeTab) {
            case "Coupons & Discounts":
                return (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Manage Coupons & Discounts</h2>
                        <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mb-4">
                            Add New Coupon
                        </button>
                        {/* Table or list of coupons */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full bg-white border">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="py-2 px-4 border">Code</th>
                                        <th className="py-2 px-4 border">Discount</th>
                                        <th className="py-2 px-4 border">Expiry Date</th>
                                        <th className="py-2 px-4 border">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="py-2 px-4 border">WELCOME10</td>
                                        <td className="py-2 px-4 border">10%</td>
                                        <td className="py-2 px-4 border">2025-12-31</td>
                                        <td className="py-2 px-4 border">
                                            <button className="text-blue-500 hover:underline mr-2">Edit</button>
                                            <button className="text-red-500 hover:underline">Delete</button>
                                        </td>
                                    </tr>
                                    {/* More rows */}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case "Flash Sales & Offers":
                return (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Flash Sales & Offers</h2>
                        <button className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 mb-4">
                            Schedule New Offer
                        </button>
                        {/* List of flash sales */}
                        <ul className="list-disc pl-6">
                            <li>50% off on electronics (Oct 10 - Oct 15)</li>
                            <li>Buy 1 Get 1 on apparel (Oct 20 - Oct 25)</li>
                        </ul>
                    </div>
                );

            case "Loyalty Points":
                return (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Loyalty Points & Rewards</h2>
                        <button className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 mb-4">
                            Add Reward
                        </button>
                        {/* Table or list */}
                        <ul className="list-disc pl-6">
                            <li>100 points = $5 discount</li>
                            <li>500 points = Free shipping</li>
                        </ul>
                    </div>
                );

            case "Email/SMS Campaigns":
                return (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Email & SMS Campaigns</h2>
                        <button className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 mb-4">
                            Create New Campaign
                        </button>
                        {/* Campaign list */}
                        <ul className="list-disc pl-6">
                            <li>October Sale Email Campaign</li>
                            <li>New Arrivals SMS Notification</li>
                        </ul>
                    </div>
                );

            case "Push Notifications":
                return (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Push Notifications</h2>
                        <button className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600 mb-4">
                            Send Notification
                        </button>
                        {/* Notification list */}
                        <ul className="list-disc pl-6">
                            <li>Flash Sale Alert</li>
                            <li>Reward Points Update</li>
                        </ul>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="flex flex-col h-screen bg-gray-100">
            {/* Sidebar on top */}
            <aside className="w-full bg-white shadow-md">
                <div className="p-6 text-2xl font-bold border-b">Marketing Admin</div>
                <nav className="mt-4 flex flex-row gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            className={`text-left px-6 py-3 rounded hover:bg-gray-200 transition-colors ${activeTab === tab ? "bg-gray-200 font-semibold" : ""
                                }`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Main content below sidebar */}
            <main className="flex-1 p-8 overflow-y-auto">{renderTabContent()}</main>
        </div>

    );
};

export default Marketing