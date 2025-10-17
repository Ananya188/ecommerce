import React, { useMemo, useState } from "react";

// Admin Customer Management - Single-file React component (TailwindCSS)
// Default export: AdminCustomerPanel
// Features included:
// - Customer list with contact info & order history preview
// - Search + filters (loyalty, min spend, location)
// - Segmentation (new, regular, VIP) computed from spend or loyalty
// - Address book & saved payment details (modal)
// - Account verification toggle
// - Bulk actions and CSV export (client-side)

// NOTE: This is a self-contained UI mock. Replace mockData with API calls
// (fetch / axios / react-query) and replace handlers with real endpoints.

const mockData = [
  {
    id: "CUST001",
    name: "Ravi Kumar",
    email: "ravi.kumar@example.com",
    phone: "+91 98765 43210",
    location: "Mumbai, India",
    loyaltyPoints: 1200,
    totalSpend: 15400.5,
    createdAt: "2024-11-15",
    verified: true,
    orders: [
      { id: "ORD1001", date: "2025-03-10", amount: 2999.0, status: "Delivered" },
      { id: "ORD1024", date: "2025-06-02", amount: 4500.5, status: "Shipped" },
    ],
    addresses: [
      { id: "A1", label: "Home", line1: "12 MG Road", city: "Mumbai", pincode: "400001" },
    ],
    paymentMethods: [
      { id: "P1", type: "Card", brand: "Visa", last4: "4242", expiry: "08/26" },
    ],
  },
  {
    id: "CUST002",
    name: "Ananya Dutta",
    email: "ananya@example.com",
    phone: "+91 91234 56789",
    location: "Kolkata, India",
    loyaltyPoints: 80,
    totalSpend: 1200.0,
    createdAt: "2025-02-20",
    verified: false,
    orders: [{ id: "ORD2001", date: "2025-07-01", amount: 1200.0, status: "Delivered" }],
    addresses: [],
    paymentMethods: [],
  },
  {
    id: "CUST003",
    name: "Priya Singh",
    email: "priya.singh@example.com",
    phone: "+91 99887 77665",
    location: "Bengaluru, India",
    loyaltyPoints: 560,
    totalSpend: 8700.0,
    createdAt: "2023-12-05",
    verified: true,
    orders: [
      { id: "ORD3002", date: "2025-01-20", amount: 2000.0, status: "Returned" },
      { id: "ORD3020", date: "2025-04-18", amount: 6700.0, status: "Delivered" },
    ],
    addresses: [
      { id: "A2", label: "Office", line1: "Plot 42, Tech Park", city: "Bengaluru", pincode: "560045" },
    ],
    paymentMethods: [
      { id: "P2", type: "UPI", brand: "Google Pay", upiId: "priya@oksbi" },
    ],
  },
];

function formatCurrency(n) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
}

function getSegment(customer) {
  // simple segmentation logic: new (<6 months), regular, vip (>10k spend or >1000 points)
  const created = new Date(customer.createdAt);
  const months = (new Date() - created) / (1000 * 60 * 60 * 24 * 30);
  if (customer.totalSpend > 10000 || customer.loyaltyPoints >= 1000) return "VIP";
  if (months < 6) return "New";
  return "Regular";
}

export default function Customer() {
  const [customers, setCustomers] = useState(mockData);
  const [query, setQuery] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [filterLoyalty, setFilterLoyalty] = useState("");
  const [minSpend, setMinSpend] = useState(0);
  const [selected, setSelected] = useState(new Set());
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const locations = useMemo(() => [...new Set(customers.map((c) => c.location))], [customers]);

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (query) {
        const q = query.toLowerCase();
        if (!(`${c.name} ${c.email} ${c.phone} ${c.id}`.toLowerCase().includes(q))) return false;
      }
      if (filterLocation && c.location !== filterLocation) return false;
      if (filterLoyalty) {
        if (filterLoyalty === "high" && c.loyaltyPoints < 500) return false;
        if (filterLoyalty === "low" && c.loyaltyPoints >= 500) return false;
      }
      if (minSpend && c.totalSpend < minSpend) return false;
      return true;
    });
  }, [customers, query, filterLocation, filterLoyalty, minSpend]);

  function toggleSelect(id) {
    const s = new Set(selected);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    setSelected(s);
  }

  function openCustomer(c) {
    setActiveCustomer(c);
    setShowModal(true);
  }

  function toggleVerify(id) {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, verified: !c.verified } : c)));
  }

  function deleteCustomer(id) {
    if (!confirm("Delete this customer? This cannot be undone.")) return;
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    setSelected((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });
  }

  function exportCSV() {
    const rows = [
      ["id", "name", "email", "phone", "location", "totalSpend", "loyaltyPoints", "verified"],
      ...customers.map((c) => [c.id, c.name, c.email, c.phone, c.location, c.totalSpend, c.loyaltyPoints, c.verified]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function bulkVerify() {
    setCustomers((prev) => prev.map((c) => (selected.has(c.id) ? { ...c, verified: true } : c)));
    setSelected(new Set());
  }

  return (
    <div className="p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Customer Management</h1>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn px-3 py-2 rounded bg-slate-800 text-white">Export CSV</button>
          <button onClick={bulkVerify} className="btn px-3 py-2 rounded bg-green-600 text-white">Verify Selected</button>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, phone or id"
            className="flex-1 border rounded px-3 py-2"
          />
          <select value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} className="border rounded px-3">
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
          <select value={filterLoyalty} onChange={(e) => setFilterLoyalty(e.target.value)} className="border rounded px-3">
            <option value="">Loyalty</option>
            <option value="high">High (&gt;500)</option>
            <option value="low">Low (&lt;500)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input type="number" value={minSpend} onChange={(e) => setMinSpend(Number(e.target.value))} placeholder="Min spend" className="border rounded px-3 py-2 w-full" />
        </div>
      </section>

      <div className="overflow-x-auto bg-white shadow rounded">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2"><input type="checkbox" onChange={(e) => {
                if (e.target.checked) setSelected(new Set(customers.map(c => c.id)));
                else setSelected(new Set());
              }} checked={selected.size === customers.length} /></th>
              <th className="px-4 py-2 text-left">Customer</th>
              <th className="px-4 py-2 text-left">Contact</th>
              <th className="px-4 py-2 text-left">Segment</th>
              <th className="px-4 py-2 text-right">Spend</th>
              <th className="px-4 py-2 text-left">Orders</th>
              <th className="px-4 py-2 text-left">Verified</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="px-4 py-3"><input type="checkbox" checked={selected.has(c.id)} onChange={() => toggleSelect(c.id)} /></td>
                <td className="px-4 py-3">
                  <div className="font-medium">{c.name} <span className="text-xs text-slate-500">· {c.id}</span></div>
                  <div className="text-xs text-slate-500">Joined: {c.createdAt}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm">{c.email}</div>
                  <div className="text-xs text-slate-500">{c.phone} · {c.location}</div>
                </td>
                <td className="px-4 py-3">
                  <SegmentBadge segment={getSegment(c)} />
                </td>
                <td className="px-4 py-3 text-right">{formatCurrency(c.totalSpend)}</td>
                <td className="px-4 py-3">
                  <div className="text-sm">{c.orders.length} orders</div>
                </td>
                <td className="px-4 py-3">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={c.verified} onChange={() => toggleVerify(c.id)} />
                    <span className="text-sm">{c.verified ? "Verified" : "Unverified"}</span>
                  </label>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openCustomer(c)} className="px-2 py-1 rounded border">View</button>
                    <button onClick={() => deleteCustomer(c.id)} className="px-2 py-1 rounded border text-red-600">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-slate-500">No customers match the filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for customer details */}
      {showModal && activeCustomer && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full p-6 shadow-lg">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-semibold">{activeCustomer.name} <span className="text-sm text-slate-500">· {activeCustomer.id}</span></h2>
              <div className="flex gap-2">
                <button onClick={() => setShowModal(false)} className="px-3 py-1 rounded border">Close</button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium">Contact</h3>
                <div className="mt-2 text-sm text-slate-700">
                  <div>Email: {activeCustomer.email}</div>
                  <div>Phone: {activeCustomer.phone}</div>
                  <div>Location: {activeCustomer.location}</div>
                </div>

                <h3 className="mt-4 text-sm font-medium">Order history</h3>
                <div className="mt-2 space-y-2 max-h-48 overflow-auto">
                  {activeCustomer.orders.map((o) => (
                    <div key={o.id} className="p-2 border rounded">
                      <div className="flex justify-between items-center">
                        <div>
                          <div className="font-medium">{o.id} · {o.date}</div>
                          <div className="text-xs text-slate-500">{o.status}</div>
                        </div>
                        <div className="font-medium">{formatCurrency(o.amount)}</div>
                      </div>
                    </div>
                  ))}
                  {activeCustomer.orders.length === 0 && <div className="text-slate-500">No orders found.</div>}
                </div>

                <h3 className="mt-4 text-sm font-medium">Saved payment methods</h3>
                <div className="mt-2 space-y-2">
                  {activeCustomer.paymentMethods.length ? activeCustomer.paymentMethods.map((p) => (
                    <div key={p.id} className="p-2 border rounded text-sm">
                      <div>{p.type} · {p.brand ?? p.upiId ?? ''} {p.last4 ? `• **** ${p.last4}` : ''}</div>
                      <div className="text-xs text-slate-500">{p.expiry ? `Expiry ${p.expiry}` : ''}</div>
                    </div>
                  )) : <div className="text-slate-500">No saved payment methods.</div>}
                </div>

              </div>

              <aside className="p-4 border rounded">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">Segment</div>
                    <div className="mt-1"><SegmentBadge segment={getSegment(activeCustomer)} /></div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm">Spend</div>
                    <div className="font-medium">{formatCurrency(activeCustomer.totalSpend)}</div>
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="text-sm font-medium">Address book</h4>
                  <div className="mt-2 space-y-2">
                    {activeCustomer.addresses.length ? activeCustomer.addresses.map((a) => (
                      <div key={a.id} className="text-sm border rounded p-2">
                        <div className="font-medium">{a.label}</div>
                        <div className="text-xs">{a.line1}, {a.city} · {a.pincode}</div>
                      </div>
                    )) : <div className="text-slate-500 text-sm">No addresses saved.</div>}
                  </div>
                </div>

                <div className="mt-4">
                  <h4 className="text-sm font-medium">Account</h4>
                  <div className="mt-2">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={activeCustomer.verified} onChange={() => toggleVerify(activeCustomer.id)} />
                      <span className="text-sm">Verified</span>
                    </label>
                  </div>
                </div>

              </aside>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

function SegmentBadge({ segment }) {
  const base = "inline-flex items-center px-2 py-1 rounded text-xs font-medium";
  if (segment === "VIP") return <span className={base + " bg-yellow-100 text-yellow-800"}>VIP</span>;
  if (segment === "New") return <span className={base + " bg-blue-100 text-blue-800"}>New</span>;
  return <span className={base + " bg-slate-100 text-slate-800"}>Regular</span>;
}
