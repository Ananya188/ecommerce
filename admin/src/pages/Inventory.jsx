// AdminInventoryPanel.jsx
// React + Tailwind single-file admin panel scaffold for multi-category e-commerce (clothing, grocery, home, etc.)
// Supports nested categories/sub-categories, perishable items (expiry/batches), multi-warehouse stock,
// suppliers, auto-restock triggers, and variant attributes.
// Replace mock data with real API calls. Recommended: React Query (@tanstack/react-query) or RTK Query.

import React, { useMemo, useState, useEffect } from 'react';

// --- MOCK DATA (replace with API responses) ---
const mockCategories = [
  { id: 'clothing', name: 'Clothing', sub: [{ id: 'tshirts', name: 'T-Shirts' }, { id: 'jackets', name: 'Jackets' }] },
  { id: 'grocery', name: 'Grocery', sub: [{ id: 'dairy', name: 'Dairy' }, { id: 'snacks', name: 'Snacks' }] },
  { id: 'home', name: 'Home & Living', sub: [{ id: 'bedding', name: 'Bedding' }, { id: 'kitchen', name: 'Kitchen' }] },
];

const mockWarehouses = [
  { id: 'W1', name: 'Main Warehouse - Mumbai' },
  { id: 'W2', name: 'Secondary Warehouse - Delhi' },
  { id: 'Store1', name: 'Retail Store - Bangalore' },
];

const mockSuppliers = [
  { id: 'S1', name: 'Alpha Apparel', leadDays: 10 },
  { id: 'S2', name: 'GroceryMart', leadDays: 3 },
  { id: 'S3', name: 'HomeBasics', leadDays: 14 },
];

const mockProducts = [
  // Clothing (non-perishable, variants)
  {
    id: 1,
    sku: 'TSH-001',
    name: 'Classic Tee',
    type: 'clothing',
    category: 'clothing',
    subcategory: 'tshirts',
    qty: 120,
    minStock: 30,
    reorderQty: 200,
    supplierId: 'S1',
    warehouses: [{ id: 'W1', qty: 70 }, { id: 'W2', qty: 50 }],
    variants: [{ attr: 'size', value: 'S' }, { attr: 'size', value: 'M' }, { attr: 'size', value: 'L' }],
    perishable: false,
    batches: [],
  },
  // Grocery (perishable, batches + expiry)
  {
    id: 2,
    sku: 'MLK-100',
    name: 'Full Cream Milk - 1L',
    type: 'grocery',
    category: 'grocery',
    subcategory: 'dairy',
    qty: 45,
    minStock: 100,
    reorderQty: 500,
    supplierId: 'S2',
    warehouses: [{ id: 'W1', qty: 30 }, { id: 'Store1', qty: 15 }],
    perishable: true,
    batches: [
      { batch: 'M-0825-A', exp: '2025-10-20', qty: 20 },
      { batch: 'M-0827-B', exp: '2025-11-02', qty: 25 },
    ],
  },
  // Home product
  {
    id: 3,
    sku: 'BDS-300',
    name: 'Cotton Bed Sheet King',
    type: 'home',
    category: 'home',
    subcategory: 'bedding',
    qty: 8,
    minStock: 5,
    reorderQty: 40,
    supplierId: 'S3',
    warehouses: [{ id: 'W2', qty: 8 }],
    perishable: false,
    batches: [],
  },
  // Snack with expiry
  {
    id: 4,
    sku: 'SNK-555',
    name: 'Potato Chips 100g',
    type: 'grocery',
    category: 'grocery',
    subcategory: 'snacks',
    qty: 250,
    minStock: 50,
    reorderQty: 300,
    supplierId: 'S2',
    warehouses: [{ id: 'W1', qty: 200 }, { id: 'W2', qty: 50 }],
    perishable: true,
    batches: [{ batch: 'P-1225', exp: '2026-02-01', qty: 250 }],
  },
];

// Helper lookups
const supplierById = (id) => mockSuppliers.find(s => s.id === id) || { name: 'Unknown' };

export default function Inventory() {
  const [products, setProducts] = useState(mockProducts);
  const [categories] = useState(mockCategories);
  const [warehouses] = useState(mockWarehouses);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedSubcategory, setSelectedSubcategory] = useState('ALL');
  const [selectedWarehouse, setSelectedWarehouse] = useState('ALL');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [showPerishablesOnly, setShowPerishablesOnly] = useState(false);
  const [alerts, setAlerts] = useState([]);

  // Derived subcategories based on selected category
  const subcategories = useMemo(() => {
    if (selectedCategory === 'ALL') return ['ALL', ...categories.flatMap(c => c.sub.map(s => s.id))];
    const cat = categories.find(c => c.id === selectedCategory);
    return ['ALL', ...(cat ? cat.sub.map(s => s.id) : [])];
  }, [selectedCategory, categories]);

  useEffect(() => {
    // Low-stock alerts (global) and soon-to-expire alerts for perishables
    const low = products.filter(p => p.qty <= p.minStock).map(p => ({ id: p.id, sku: p.sku, name: p.name, qty: p.qty, minStock: p.minStock }));

    const expSoon = products.flatMap(p => (p.perishable ? p.batches.map(b => ({ productId: p.id, sku: p.sku, name: p.name, batch: b.batch, exp: b.exp, qty: b.qty })) : []))
      .filter(b => {
        const expDate = new Date(b.exp);
        const today = new Date();
        const diffDays = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));
        return diffDays <= 14; // expiring within 14 days
      });

    setAlerts({ low, expSoon });
  }, [products]);

  // Filtering
  const visibleProducts = useMemo(() => {
    return products.filter(p => {
      if (showLowStockOnly && p.qty > p.minStock) return false;
      if (showPerishablesOnly && !p.perishable) return false;
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (selectedSubcategory !== 'ALL' && p.subcategory !== selectedSubcategory) return false;
      if (selectedWarehouse !== 'ALL') {
        const w = p.warehouses.find(w => w.id === selectedWarehouse);
        if (!w || w.qty <= 0) return false;
      }
      if (!query) return true;
      const q = query.toLowerCase();
      return [p.name, p.sku, supplierById(p.supplierId).name, p.category, p.subcategory].some(field => field && field.toLowerCase().includes(q));
    });
  }, [products, query, selectedCategory, selectedSubcategory, selectedWarehouse, showLowStockOnly, showPerishablesOnly]);

  // Actions
  function adjustStock(productId, delta, warehouseId = null) {
    setProducts(prev => prev.map(p => {
      if (p.id !== productId) return p;
      const updated = { ...p, qty: Math.max(0, p.qty + delta) };
      if (warehouseId) {
        updated.warehouses = p.warehouses.map(w => w.id === warehouseId ? { ...w, qty: Math.max(0, w.qty + delta) } : w);
      }
      return updated;
    }));
  }

  function transferStock(productId, fromW, toW, qty) {
    setProducts(prev => prev.map(p => {
      if (p.id !== productId) return p;
      const ws = p.warehouses.map(w => {
        if (w.id === fromW) return { ...w, qty: Math.max(0, w.qty - qty) };
        if (w.id === toW) return { ...w, qty: (w.qty || 0) + qty };
        return w;
      });
      return { ...p, warehouses: ws };
    }));
  }

  function triggerAutoRestock(productId) {
    // In real app: create purchase order with supplier and record expected delivery date
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, qty: p.qty + p.reorderQty } : p));
  }

  function addBatch(productId, batchPayload) {
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, batches: [...(p.batches || []), batchPayload], perishable: true, qty: p.qty + (batchPayload.qty || 0) } : p));
  }

  // Helpers
  function totalSKUs() { return products.length; }
  function lowStockCount() { return products.filter(p => p.qty <= p.minStock).length; }
  function warehouseCount() { return warehouses.length; }

  // UI - lightweight single-file layout
  return (
    <div className=" bg-gray-50 p-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Inventory & Warehouse — Admin</h1>
          <p className="text-sm text-gray-600">Multi-line (Clothing, Grocery, Home) with nested categories and sub-categories.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-sm">Low stock: <span className="font-medium text-red-600">{lowStockCount()}</span></div>
          <div className="text-sm">Perishable items expiring soon: <span className="font-medium text-yellow-700">{alerts.expSoon?.length || 0}</span></div>
          <button className="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Add product</button>
        </div>
      </header>

      <section className="mb-6 grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 bg-white p-4 rounded shadow">
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input className="flex-1 border rounded px-3 py-2" placeholder="Search by name, SKU, supplier..." value={query} onChange={e => setQuery(e.target.value)} />

            <select className="border rounded px-3 py-2" value={selectedCategory} onChange={e => { setSelectedCategory(e.target.value); setSelectedSubcategory('ALL'); }}>
              <option value="ALL">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>

            <select className="border rounded px-3 py-2" value={selectedSubcategory} onChange={e => setSelectedSubcategory(e.target.value)}>
              {subcategories.map(sc => <option key={sc} value={sc}>{sc === 'ALL' ? 'All Subcategories' : sc}</option>)}
            </select>

            <select className="border rounded px-3 py-2" value={selectedWarehouse} onChange={e => setSelectedWarehouse(e.target.value)}>
              <option value="ALL">All Warehouses</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>

            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showLowStockOnly} onChange={e => setShowLowStockOnly(e.target.checked)} /> Low stock</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showPerishablesOnly} onChange={e => setShowPerishablesOnly(e.target.checked)} /> Perishables</label>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500">
                <tr>
                  <th className="p-2">SKU</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Category</th>
                  <th className="p-2">Subcat</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Warehouse breakdown</th>
                  <th className="p-2">Supplier</th>
                  <th className="p-2">Batches / Expiry</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map(p => (
                  <tr key={p.id} className={`border-t ${p.qty <= p.minStock ? 'bg-red-50' : ''}`}>
                    <td className="p-2">{p.sku}</td>
                    <td className="p-2">{p.name}{p.variants?.length ? <div className="text-xs text-gray-500">Variants: {p.variants.map(v => v.value).join(', ')}</div> : null}</td>
                    <td className="p-2">{p.category}</td>
                    <td className="p-2">{p.subcategory}</td>
                    <td className="p-2">{p.qty} <span className="text-xs text-gray-500">(min {p.minStock})</span></td>
                    <td className="p-2">{p.warehouses.map(w => <div key={w.id} className="text-xs">{w.id}: {w.qty}</div>)}</td>
                    <td className="p-2">{supplierById(p.supplierId).name}</td>
                    <td className="p-2">{(p.batches || []).length === 0 ? '—' : p.batches.map(b => <div key={b.batch} className="text-xs">{b.batch}{b.exp ? ` (exp ${b.exp})` : ''} — {b.qty}</div>)}</td>
                    <td className="p-2 flex flex-col gap-2 sm:flex-row">
                      <div className="flex gap-2">
                        <button className="px-2 py-1 border rounded text-sm" onClick={() => adjustStock(p.id, 1)}>+1</button>
                        <button className="px-2 py-1 border rounded text-sm" onClick={() => adjustStock(p.id, -1)}>-1</button>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-2 py-1 border rounded text-sm" onClick={() => triggerAutoRestock(p.id)}>Restock</button>
                        <button className="px-2 py-1 border rounded text-sm" onClick={() => {/* open edit product */}}>Edit</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {visibleProducts.length === 0 && (
                  <tr><td colSpan={9} className="p-4 text-center text-gray-500">No products match filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-3">Quick Insights</h3>
          <div className="text-sm mb-3">Total SKUs: <span className="font-medium">{totalSKUs()}</span></div>
          <div className="text-sm mb-3">Low-stock items: <span className="font-medium text-red-600">{lowStockCount()}</span></div>
          <div className="text-sm mb-3">Warehouses: <span className="font-medium">{warehouseCount()}</span></div>

          <div className="mt-4">
            <h4 className="font-medium">Auto-restock rules</h4>
            <ul className="text-sm list-disc list-inside">
              <li>When qty &le; minStock, notify purchasing</li>
              <li>Perishables: create PO with nearest expiry first (FEFO)</li>
              <li>Allow manual override or auto PO creation per supplier settings</li>
            </ul>
          </div>

          <div className="mt-4">
            <h4 className="font-medium">Expiring soon</h4>
            {alerts.expSoon && alerts.expSoon.length ? alerts.expSoon.map(a => (
              <div key={a.batch} className="text-xs border rounded p-2 mt-2">
                <div className="font-medium">{a.name} — {a.batch}</div>
                <div className="text-xs text-gray-500">Exp: {a.exp} — Qty: {a.qty}</div>
              </div>
            )) : <div className="text-xs text-gray-500 mt-2">No perishables expiring within 14 days.</div>}
          </div>
        </aside>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-3">Warehouse Management</h3>
          <div className="text-sm text-gray-600">Transfer stock between locations or bulk-adjust inventory.</div>
          <div className="mt-4">
            <TransferStockWidget products={products} warehouses={warehouses} onTransfer={transferStock} />
          </div>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-3">Suppliers</h3>
          <div className="text-sm text-gray-600">Track lead times and preferred suppliers per product-line.</div>
          <div className="mt-4 space-y-3">
            {mockSuppliers.map(s => (
              <div key={s.id} className="p-2 border rounded">
                <div className="font-medium">{s.name}</div>
                <div className="text-xs text-gray-500">Lead time: {s.leadDays} days</div>
                <div className="text-xs text-gray-500">Contact: supplier@example.com</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mt-6 text-xs text-gray-500">Tip: Hook this UI to an API and use event-driven webhooks from orders to decrement stock in real-time.</footer>
    </div>
  );
}

function TransferStockWidget({ products, warehouses, onTransfer }) {
  const [productId, setProductId] = useState(products[0]?.id || null);
  const [fromW, setFromW] = useState('');
  const [toW, setToW] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const p = products.find(pp => pp.id === productId);
    if (p) {
      setFromW(p.warehouses[0]?.id || '');
      setToW(p.warehouses[1]?.id || '');
    }
  }, [productId, products]);

  function submit() {
    if (!productId || !fromW || !toW || fromW === toW) return;
    onTransfer(productId, fromW, toW, Number(qty));
  }

  return (
    <div className="border rounded p-3">
      <div className="flex flex-col sm:flex-row gap-2 items-center">
        <select className="border rounded px-2 py-1" value={productId || ''} onChange={e => setProductId(Number(e.target.value))}>
          {products.map(p => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}
        </select>
        <select className="border rounded px-2 py-1" value={fromW} onChange={e => setFromW(e.target.value)}>
          <option value="">From</option>
          {(products.find(p => p.id === productId)?.warehouses || []).map(w => <option key={w.id} value={w.id}>{w.id} ({w.qty})</option>)}
        </select>
        <select className="border rounded px-2 py-1" value={toW} onChange={e => setToW(e.target.value)}>
          <option value="">To</option>
          {(products.find(p => p.id === productId)?.warehouses || []).map(w => <option key={w.id} value={w.id}>{w.id} ({w.qty})</option>)}
        </select>
        <input type="number" className="w-20 border rounded px-2 py-1" value={qty} onChange={e => setQty(e.target.value)} />
        <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={submit}>Transfer</button>
      </div>
    </div>
  );
}

/* Integration notes (multi-line support):
 - Data model additions:
   - Product: { type: 'clothing'|'grocery'|'home'|..., category, subcategory, perishable: boolean, batches: [{batch, exp, qty}], variants }
   - Category: nested list with id, name, parentId (for deeper nesting)
   - Supplier: preferredProductTypes, leadTimeDays, contact
 - Backend endpoints:
   - GET /categories (with subcategories)
   - GET /products?category=...&subcategory=...&warehouse=...
   - POST /products, PATCH /products/:id/adjust, POST /products/:id/batches
   - POST /purchase-orders
 - Features to implement:
   - FEFO pick lists for perishable items (first-expiring-first-out)
   - Per-category reorder rules and automatic POs per supplier lead time
   - Variant level stock tracking (size/color per SKU) if needed
   - Role-based access control: Inventory Manager, Purchaser, Admin
   - Audit logs for manual adjustments and transfers
*/

Inventory