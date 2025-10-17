import React, { useState, useEffect } from 'react'
import { DollarSign, RefreshCw, ShoppingCart, Users, Box } from "lucide-react";
import { ResponsiveContainer, LineChart, XAxis, YAxis, Tooltip, Line, BarChart, Bar, PieChart, Pie, Cell } from "recharts"
import KpiCard from '../components/KpiCard';

const revenueData = [
  { period: "2025-09-01", revenue: 4200 },
  { period: "2025-09-02", revenue: 5300 },
  { period: "2025-09-03", revenue: 4800 },
  { period: "2025-09-04", revenue: 6100 },
  { period: "2025-09-05", revenue: 7000 },
  { period: "2025-09-06", revenue: 6700 },
  { period: "2025-09-07", revenue: 7200 },
];

const ordersStatusData = [
  { name: "Completed", value: 240 },
  { name: "Pending", value: 45 },
  { name: "Cancelled", value: 12 },
  { name: "Returned", value: 8 },
];

const products = [
  { id: 1, name: "Wireless Headphones", sold: 420, stock: 12, revenue: 84000 },
  { id: 2, name: "Smart Watch", sold: 315, stock: 5, revenue: 63000 },
  { id: 3, name: "Bluetooth Speaker", sold: 210, stock: 3, revenue: 25200 },
  { id: 4, name: "Gaming Mouse", sold: 180, stock: 25, revenue: 18000 },
  { id: 5, name: "4K Monitor", sold: 150, stock: 2, revenue: 90000 },
];

const sessionsData = [
  { period: "Mon", sessions: 1200, newUsers: 400 },
  { period: "Tue", sessions: 1500, newUsers: 500 },
  { period: "Wed", sessions: 1700, newUsers: 580 },
  { period: "Thu", sessions: 1300, newUsers: 420 },
  { period: "Fri", sessions: 1900, newUsers: 700 },
  { period: "Sat", sessions: 2500, newUsers: 900 },
  { period: "Sun", sessions: 2200, newUsers: 800 },
];

const COLORS = ["#4F46E5", "#06B6D4", "#F59E0B", "#EF4444"];
const Dashboard = () => {
  const [kpis, setKpis] = useState({
    totalSales: 1287,
    revenueDaily: 7200,
    evenueWeekly: 45200,
    revenueMonthly: 182300,
    orders: { completed: 240, pending: 45, cancelled: 12, returned: 8 },
    activeUsers: 5240,
    abandonedCarts: 32,
  })
  const [timeframe, setTimeframe] = useState("weekly");
  const [topProducts, setTopProducts] = useState(products);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    const low = products.filter((p) => p.stock <= 5);
    setLowStock(low);
  }, []);

  function refreshData() {
    setKpis((k) => ({ ...k, totalSales: k.totalSales + Math.floor(Math.random() * 5) }))
  }
  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500">Overview of analytics & KPIs</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
            <span>Timeframe:</span>
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="border rounded-md px-2 py-1 bg-white">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <button onClick={refreshData} className="inline-flex items-center gap-2 px-3 py-2 bg-white border rounded shadow-sm hover:shadow"
            title="Refresh data">
            <RefreshCw className='w-4 h-4 text-gray-600' />
            Refresh
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={<DollarSign className='w-6 h-6' />} label="Revenue (Monthly)" value={`₹ ${kpis.revenueMonthly.toLocaleString()}`} />
        <KpiCard icon={<ShoppingCart className='w-6 h-6' />} label="Total Sales" value={kpis.totalSales} />
        <KpiCard icon={<Users className='w-6 h-6' />} label="Active Users" value={kpis.activeUsers} />
        <KpiCard icon={<Box className='w-6 h-6' />} label="Abandoned Carts" value={kpis.abandonedCarts} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main charts column */}
        <div className='xl:col-span-2 space-y-6'>
          <section className='bg-white rounded-lg shadow p-4'>
            <div className='flex items-start justify-between mb-3'>
              <h2 className='text-lg font-medium text-gray-800'>Revenue Trends</h2>
              <div className='text-sm text-gray-500'>{timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}</div>
            </div>
            <div className='h-[300px] sm:h-[350px] md:h-[400px]'>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Line type="monotone" dataKey="revenue" stroke='#4F46E5' strokeWidth={3} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="bg-white rounded-lg shadow p-4">
            <h2 className='text-lg font-medium text-gray-800 mb-3'>Order Overview</h2>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div className='h-56'>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={products} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="sold" fill='#06B6D4' />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className='flex flex-col justify-center items-center'>
                <div className='w-full max-w-xs'>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={ordersStatusData} dataKey="value" nameKey="name" outerRadius={70} label>
                        {ordersStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className='mt-4 grid grid-cols-2 gap-2 text-sm'>
                    {ordersStatusData.map((s, i) => (
                      <div key={s.name} className='flex items-center gap-2'>
                        <span className="w-3 h-3 rounded" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-gray-700">{s.name}</span>
                        <span className="ml-auto font-medium">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right column */}
        <aside className='space-y-6'>
          <section className='bg-white rounded-lg shadow p-4'>
            <div className='flex items-center justify-between mb-3'>
              <h3 className="text-md font-medium">Top-selling Products</h3>
              <span className="text-sm text-gray-500">Last 30 days</span>
            </div>

            <div className='flow-root'>
              <ul className='divide-y'>
                {topProducts.map((p) => (
                  <li key={p.id} className='py-3 flex items-center justify-between'>
                    <div>
                      <div className='text-sm font-medium text-gray-900'>{p.name}</div>
                      <div className='text-xs text-gray-500'>Sold: {p.sold} • Revenue: ₹{p.revenue.toLocaleString()}</div>
                    </div>
                    <div className='text-right'>
                      <div className={`text-sm font-semibold ${p.stock <= 5 ? "text-red-600" : "text-gray-700"}`}>{p.stock} in stock</div>
                      {p.stock <= 5 && <div className='text-xs text-red-500'>Low stock</div>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className='bg-white rounded-lg shadow p-4'>
            <h3 className='text-md font-medium mb-3'>Inventory Alerts</h3>
            {lowStock.length === 0 ? (
              <div className='text-sm text-gray-500'>No low-stock alerts</div>
            ) : (
              <ul className='text-sm'>
                {lowStock.map((l) => (
                  <li key={l.id} className='py-2 flex items-center justify-between'>
                    <div>
                      <div className='font-medium'>{l.name}</div>
                      <div className='text-xs text-gray-500'>Stock: {l.stock}</div>
                    </div>
                    <button className='text-sm px-2 py-1 border rounded'>Create PO</button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className='bg-white rounded-lg shadow p-4'>
            <h3 className='text-md font-medium mb-3'>Active Users & Sessions</h3>
            <div className='h-36'>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sessionsData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="sessions" stroke='#10B981' strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="newUsers" stroke='#6366F1' strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </aside>
      </div>

      {/* Abandoned Carts & Recent Orders table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <section className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className='text-md font-medium'>Abandoned Carts</h3>
            <span className='text-sm text-gray-500'>Potential recovery</span>
          </div>
          <div className='text-sm text-gray-700'>
            <ul className='divide-y'>
              <li className='py-3 flex justify-between'>
                <div>
                  <div className="font-medium">Ananya D.</div>
                  <div className='text-xs text-gray-500'>3 items • ₹ 4,200</div>
                </div>
                <div className="flex items-center gap-2">
                  <button className='px-2 py-1 text-xs border rounded'>Send Reminder</button>
                  <button className='px-2 py-1 text-xs border rounded'>View</button>
                </div>
              </li>

              <li className='py-3 flex justify-between'>
                <div>
                  <div className='font-medium'>Rahul S.</div>
                  <div className='text-xs text-gray-500'>1 items • ₹ 1,299</div>
                </div>
                <div className='flex items-center gap-2'>
                  <button className='px-2 py-1 text-xs border rounded'>Send Reminder</button>
                  <button className='px-2 py-1 text-xs border rounded'>View</button>
                </div>
              </li>
            </ul>
          </div>
        </section>

        <section className='bg-white rounded-lg shadow p-4'>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-md font-medium">Recent Orders</h3>
<span className="text-sm text-gray-500">Last 24 hours</span>
          </div>
          <div className='overflow-x-auto'>
            <table className='min-w-full text-sm'>
              <thead>
                <tr className="text-left text-xs text-gray-500">
                  <th className='py-2'>Order</th>
                  <th className='py-2'>Customer</th>
                  <th className='py-2'>TOtal</th>
                  <th className='py-2'>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className='border-t'>
                  <td className='py-3'>#1254</td>
                  <td className='py-3'>Neha M.</td>
                  <td className='py-3'> ₹ 3,499</td>
                  <td className='py-3 text-green-600'>Completed</td>
                </tr>
                <tr className='border-t'>
                      <td className='py-3'>#1254</td>
                  <td className='py-3'>Neha M.</td>
                  <td className='py-3'> ₹ 3,499</td>
                  <td className='py-3 text-yellow-600'>Pending</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard