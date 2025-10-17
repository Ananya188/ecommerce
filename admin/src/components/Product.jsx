import React, { useState, useEffect, useRef } from "react";

// Modern Admin UI Version
// Product Management Component with sidebar-compatible layout and modern dashboard styling

function Product() {
  const defaultProduct = {
    id: null,
    name: "",
    category: "Clothing",
    subcategory: "",
    attributes: {},
    stock: 0,
    price: "",
    images: [],
    createdAt: null,
  };

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(defaultProduct);
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    const raw = localStorage.getItem("pm_products_v2");
    if (raw) setProducts(JSON.parse(raw));
  }, []);

  useEffect(() => {
    localStorage.setItem("pm_products_v2", JSON.stringify(products));
  }, [products]);

  const CATEGORY_CONFIG = {
    Clothing: {
      attrs: [
        { key: "size", label: "Size", type: "select", options: ["XS", "S", "M", "L", "XL"] },
        { key: "color", label: "Color", type: "text" },
        { key: "gender", label: "Gender", type: "select", options: ["Unisex", "Men", "Women", "Kids"] },
      ],
    },
    Grocery: {
      attrs: [
        { key: "weight", label: "Weight (g/kg/ml)", type: "text" },
        { key: "expiryDate", label: "Expiry Date", type: "date" },
      ],
    },
    Others: {
      attrs: [{ key: "info", label: "Info", type: "textarea" }],
    },
  };

  const resetForm = () => {
    setForm(defaultProduct);
    setEditing(false);
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  const openEdit = (product) => {
    const cloned = {
      ...product,
      images: (product.images || []).map((img, i) => ({ id: img.id ?? i, url: img.url ?? img })),
    };
    setForm(cloned);
    setEditing(true);
  };

  const handleDelete = (id) => {
    if (!confirm("Delete this product?")) return;
    setProducts((p) => p.filter((x) => x.id !== id));
    if (editing && form.id === id) resetForm();
  };

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const handleAttrChange = (key, value) => setForm((f) => ({ ...f, attributes: { ...f.attributes, [key]: value } }));

  const handleCategoryChange = (cat) => {
    const attrs = {};
    const conf = CATEGORY_CONFIG[cat];
    if (conf) conf.attrs.forEach((a) => (attrs[a.key] = ""));
    setForm((f) => ({ ...f, category: cat, attributes: attrs }));
  };

  const handleFiles = (files) => {
    const arr = Array.from(files).slice(0, 6);
    const images = arr.map((file) => ({ id: Date.now() + Math.random(), file, url: URL.createObjectURL(file) }));
    setForm((f) => ({ ...f, images: [...(f.images || []), ...images].slice(0, 6) }));
  };

  const removeImageFromForm = (id) => {
    setForm((f) => ({ ...f, images: (f.images || []).filter((i) => i.id !== id) }));
  };

  const validateForm = (f) => {
    if (!f.name || !f.category) return "Name and Category are required.";
    if (isNaN(Number(f.stock)) || Number(f.stock) < 0) return "Stock must be a non-negative number.";
    if (!f.price || isNaN(Number(f.price)) || Number(f.price) < 0) return "Price must be a valid number.";
    return null;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validateForm(form);
    if (err) return alert(err);

    if (editing) {
      setProducts((prev) => prev.map((p) => (p.id === form.id ? { ...form, updatedAt: new Date().toISOString() } : p)));
      alert("Product updated successfully!");
    } else {
      const id = Date.now();
      const p = { ...form, id, createdAt: new Date().toISOString() };
      setProducts((prev) => [p, ...prev]);
      alert("Product added successfully!");
    }
    resetForm();
  };

  const displayProducts = products.filter((p) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.subcategory || "").toLowerCase().includes(q) ||
      (p.category || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 bg-gray-50 min-h-screen overflow-y-auto px-8 py-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">🛒 Product Management</h1>
        <input
          placeholder="Search products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="p-2 border rounded-lg w-64 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="col-span-1 bg-white rounded-2xl shadow-md p-5 border border-gray-100">
          <h2 className="text-lg font-medium mb-4 text-sky-700 flex items-center gap-2">
            {editing ? "✏️ Edit Product" : "➕ Add Product"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium">Name</label>
              <input
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full mt-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Category</label>
              <select
                value={form.category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full mt-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {Object.keys(CATEGORY_CONFIG).map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium">Subcategory</label>
              <input
                value={form.subcategory}
                onChange={(e) => handleChange("subcategory", e.target.value)}
                className="w-full mt-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="e.g. Shirts, Vegetables"
              />
            </div>

            {(CATEGORY_CONFIG[form.category]?.attrs || []).map((a) => (
              <div key={a.key}>
                <label className="block text-sm font-medium">{a.label}</label>
                {a.type === "select" ? (
                  <select
                    value={form.attributes[a.key] ?? ""}
                    onChange={(e) => handleAttrChange(a.key, e.target.value)}
                    className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="">-- Select --</option>
                    {a.options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : a.type === "textarea" ? (
                  <textarea
                    value={form.attributes[a.key] ?? ""}
                    onChange={(e) => handleAttrChange(a.key, e.target.value)}
                    className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-sky-500"
                    rows={2}
                  />
                ) : (
                  <input
                    value={form.attributes[a.key] ?? ""}
                    onChange={(e) => handleAttrChange(a.key, e.target.value)}
                    className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                )}
              </div>
            ))}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium">Stock</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => handleChange("stock", Number(e.target.value))}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Price (₹)</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => handleChange("price", e.target.value)}
                  className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium">Images (max 6)</label>
              <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={(e) => handleFiles(e.target.files)} className="mt-1" />
              <div className="mt-3 flex gap-2 flex-wrap">
                {(form.images || []).map((img) => (
                  <div key={img.id} className="relative w-20 h-20 border rounded overflow-hidden">
                    <img src={img.url} alt="preview" className="object-cover w-full h-full" />
                    <button type="button" onClick={() => removeImageFromForm(img.id)} className="absolute top-1 right-1 bg-white/90 rounded-full p-0.5 text-xs">✕</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg shadow-md transition">
                {editing ? "Update Product" : "Add Product"}
              </button>
              <button type="button" onClick={resetForm} className="px-3 py-2 border rounded-lg hover:bg-gray-100">
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* Product Table */}
        <div className="col-span-1 lg:col-span-2 bg-white rounded-2xl shadow-md p-5 border border-gray-100 overflow-x-auto">
          <h2 className="text-lg font-medium mb-4 text-gray-700 flex items-center gap-2">📦 Product List ({products.length})</h2>
          <table className="w-full table-auto text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="py-2 px-3 text-left">Name</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Attributes</th>
                <th>Images</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {displayProducts.map((p) => (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="py-2 px-3 font-medium">{p.name}</td>
                  <td>{p.category}</td>
                  <td>{p.stock}</td>
                  <td>₹{p.price}</td>
                  <td className="text-xs">
                    {Object.entries(p.attributes || {}).map(([k, v]) => (
                      <div key={k}>{k}: {String(v)}</div>
                    ))}
                  </td>
                  <td>
                    <div className="flex gap-1">
                      {(p.images || []).slice(0, 3).map((img, i) => (
                        <img key={i} src={img.url ?? img} alt="thumb" className="w-8 h-8 object-cover rounded" />
                      ))}
                      {(p.images || []).length > 3 && <span className="text-xs text-gray-500">+{(p.images || []).length - 3}</span>}
                    </div>
                  </td>
                  <td>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => openEdit(p)} className="px-2 py-1 border rounded text-sm hover:bg-gray-100">Edit</button>
                      <button onClick={() => handleDelete(p.id)} className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-sm">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {displayProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-gray-500">No products found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default Product