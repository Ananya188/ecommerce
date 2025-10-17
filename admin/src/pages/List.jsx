import React, { useState, useEffect } from "react";
import axios from "axios";
import ReactPaginate from "react-paginate";
import { backendUrl } from "../App";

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
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000);

  // Sorting & Pagination
  const [sortBy, setSortBy] = useState("date"); // match backend
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch categories dynamically
  const fetchFilters = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/category/list`); // adjust endpoint
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    if (category) {
      const fetchSubcategories = async () => {
        try {
          const { data } = await axios.get(`/api/subcategories/list?category=${category}`);
          setSubcategories(data.subcategories || []);
        } catch (error) {
          console.error("Error fetching subcategories:", error);
        }
      };
      fetchSubcategories();
    } else {
      setSubcategories([]);
      setSubcategory("");
    }
  }, [category]);

  // Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        search,
        category,
        subCategory: subcategory, // match backend field
        brand,
        minPrice,
        maxPrice,
        sortBy,
        order,
        page,
        limit,
      };

      const { data } = await axios.get(`${backendUrl}/api/product/list`, { params });
      setProducts(data.products || []);
      setTotalPages(data.pages || 1);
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
            <option key={cat._id} value={cat.name}>{cat.name}</option> // send string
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
            <option key={sub._id} value={sub.name}>{sub.name}</option> // send string
          ))}
        </select>

        <input
          type="text"
          placeholder="Brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="border p-2 rounded"
        />

        {/* Price Range */}
        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Min Price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="border p-2 rounded w-24"
          />
          <input
            type="number"
            placeholder="Max Price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="border p-2 rounded w-24"
          />
        </div>

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="border p-2 rounded">
          <option value="date">Created At</option>
          <option value="price">Price</option>
        </select>
        <select value={order} onChange={(e) => setOrder(e.target.value)} className="border p-2 rounded">
          <option value="desc">Desc</option>
          <option value="asc">Asc</option>
        </select>
      </div>

      {/* Product Grid */}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products?.length ? (
            products.map((product) => (
              <div key={product._id} className="border p-4 rounded shadow">
                {product.image?.length > 0 && (
                  <img
                    src={product.image[0]}
                    alt={product.name}
                    className="w-full h-48 object-cover mb-2 rounded"
                  />
                )}
                <h2 className="font-bold">{product.name}</h2>
                {product.brand && <p className="text-gray-500">{product.brand}</p>}
                {product.category && <p className="text-gray-500">{product.category}</p>}
                {product.subCategory && <p className="text-gray-500">{product.subCategory}</p>}
                <p className="mt-2 font-bold">₹{product.price}</p>
              </div>
            ))
          ) : (
            <p>No products found.</p>
          )}
        </div>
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
