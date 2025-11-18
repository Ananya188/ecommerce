import React, { useState, useEffect } from "react";
import axios from "axios";
import ReactPaginate from "react-paginate";
import { backendUrl } from "../App";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const List = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [subcategories, setSubcategories] = useState([]);
  const [subcategory, setSubcategory] = useState("");
  const [brand, setBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // Sorting & Pagination
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const navigate = useNavigate();

  // ✅ Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/category/list`);
        if (data.success) {
          setCategories(data.data.filter((c) => c.isActive));
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  // ✅ Update subcategories when category changes
  useEffect(() => {
    if (category) {
      const selectedCat = categories.find((cat) => cat._id === category);
      const activeSubs = selectedCat?.subcategories?.filter((s) => s.isActive) || [];
      setSubcategories(activeSubs);
      setSubcategory("");
    } else {
      setSubcategories([]);
      setSubcategory("");
    }
  }, [category, categories]);

  // ✅ Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        search,
        category,
        subcategory,
        brand,
        minPrice,
        maxPrice,
        sortBy,
        order,
        page,
        limit,
      };

      const { data } = await axios.get(`${backendUrl}/api/product/list`, { params });

      if (data.success) {
        setProducts(data.products || []);
        setTotalPages(data.pages || 1);
      } else {
        setProducts([]);
        setTotalPages(1);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
      setTotalPages(1);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category, subcategory, brand, minPrice, maxPrice, sortBy, order, page]);

  const handlePageClick = (selectedItem) => {
    setPage(selectedItem.selected + 1);
  };

  // 🗑️ Delete Product Handler
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.delete(`${backendUrl}/api/product/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.success) {
        toast("Product deleted successfully!");
        fetchProducts();
      } else {
        alert(data.message || "Failed to delete product.");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Something went wrong while deleting the product.");
    }
  };

  const handleView = (id) => {
    navigate(`/product/${id}`);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Products</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-4">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={subcategory}
          onChange={(e) => setSubcategory(e.target.value)}
          className="border p-2 rounded"
          disabled={!subcategories.length}
        >
          <option value="">All Subcategories</option>
          {subcategories.map((sub) => (
            <option key={sub._id} value={sub._id}>
              {sub.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="border p-2 rounded"
        />

        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="border p-2 rounded w-24"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="border p-2 rounded w-24"
          />
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="createdAt">Created At</option>
          <option value="price">Price</option>
          <option value="name">Name</option>
        </select>

        <select
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="desc">Desc</option>
          <option value="asc">Asc</option>
        </select>
      </div>

      {/* Product Grid */}
      {loading ? (
        <p>Loading...</p>
      ) : products.length ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <div key={product._id} className="border p-4 rounded shadow relative">
              {product.images?.length > 0 && (
                <img
                  src={product.images[0].url}
                  alt={product.images[0].alt || product.name}
                  className="w-full h-48 object-cover mb-2 rounded"
                />
              )}

              <h2 className="font-bold text-lg">{product.name}</h2>
              <p className="text-sm text-gray-600 capitalize">
                Type: {product.productType || "other"}
              </p>
              {product.brand && <p className="text-gray-500">{product.brand}</p>}
              {product.category?.name && (
                <p className="text-gray-500">{product.category.name}</p>
              )}
              {product.subcategory?.name && (
                <p className="text-gray-500">{product.subcategory.name}</p>
              )}

              {/* 🧷 Product Type Specific Rendering */}
              {product.productType === "clothing" && product.size?.length > 0 && (
                <p className="mt-1 text-sm">
                  <strong>Sizes:</strong> {product.size.join(", ")}
                </p>
              )}

              {product.productType === "grocery" && product.variants?.length > 0 && (
                <div className="mt-2 text-sm">
                  <strong>Variants:</strong>
                  <ul className="list-disc ml-5">
                    {product.variants.map((v, i) => (
                      <li key={i}>
                        {v.quantity} {v.unit} — ₹{v.price} ({v.stock} in stock)
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.productType === "other" && (
                <>
                  {product.weight?.length > 0 && (
                    <p className="text-sm mt-1">
                      <strong>Weights:</strong> {product.weight.join(", ")} kg
                    </p>
                  )}
                  {product.variants?.length > 0 && (
                    <div className="mt-1 text-sm">
                      <strong>Variants:</strong>
                      <ul className="list-disc ml-5">
                        {product.variants.map((v, i) => (
                          <li key={i}>
                            {v.quantity} {v.unit} — ₹{v.price} ({v.stock} in stock)
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {product.material && (
                <p className="text-sm text-gray-600 mt-1">
                  <strong>Material:</strong> {product.material}
                </p>
              )}

              {product.expiryDate && (
                <p className="text-sm text-gray-600 mt-1">
                  <strong>Expiry:</strong>{" "}
                  {new Date(product.expiryDate).toLocaleDateString()}
                </p>
              )}

              {/* 🏷️ Show price only if not grocery */}
              {product.productType !== "grocery" && (
                <p className="mt-2 font-bold text-lg">₹{product.price}</p>
              )}


              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => handleView(product._id)}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                >
                  View
                </button>
                <button
                  onClick={() => handleDelete(product._id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p>No products found.</p>
      )}

      {/* Pagination */}
      <div className="mt-6">
        <ReactPaginate
          pageCount={totalPages}
          onPageChange={handlePageClick}
          previousLabel={"< Prev"}
          nextLabel={"Next >"}
          containerClassName={"flex gap-2 justify-center"}
          pageClassName={"border px-3 py-1 rounded"}
          previousClassName={"border px-3 py-1 rounded"}
          nextClassName={"border px-3 py-1 rounded"}
          activeClassName={"bg-blue-500 text-white"}
        />
      </div>
    </div>
  );
};

export default List;
