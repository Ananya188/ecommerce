import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/frontend_assets/asset";
import Title from "../components/Title";
import ProductItem from "../components/ProductItem";

const Collection = () => {
  const { products, search, showSearch } = useContext(ShopContext);

  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [categories, setCategories] = useState([]); // fetched from backend
  const [categoryId, setCategoryId] = useState(""); // selected category _id
  const [subCategoryIds, setSubCategoryIds] = useState([]); // selected subcategory _ids
  const [sortType, setSortType] = useState("relavent");

  // Fetch categories from backend
  const getCategories = async () => {
    try {
      const response = await axios.get("http://localhost:4000/api/category/list");
      if (response.data && response.data.success) {
        setCategories(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  // Handle category selection
  const selectCategory = (cat) => {
    if (categoryId === cat._id) {
      setCategoryId("");
      setSubCategoryIds([]);
    } else {
      setCategoryId(cat._id);
      setSubCategoryIds([]);
    }
  };

  // Handle subcategory toggle
  const toggleSubCategory = (e) => {
    const id = e.target.value;
    if (subCategoryIds.includes(id)) {
      setSubCategoryIds(prev => prev.filter(item => item !== id));
    } else {
      setSubCategoryIds(prev => [...prev, id]);
    }
  };

  // Apply filters
  const applyFilter = () => {
    let filtered = [...products];

    // ✅ Exclude products with productType "other"
    filtered = filtered.filter(item => item.productType !== "other");

    // Search filter
    if (showSearch && search) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Category filter by _id
    if (categoryId) {
      filtered = filtered.filter(item => item.category === categoryId);
    }

    // Subcategory filter by _id
    if (subCategoryIds.length > 0) {
      filtered = filtered.filter(item => subCategoryIds.includes(item.subcategory));
    }

    setFilterProducts(filtered);
  };

  // Sort products
  const sortProducts = () => {
    const fpCopy = [...filterProducts];
    switch (sortType) {
      case "low-high":
        setFilterProducts(fpCopy.sort((a, b) => a.price - b.price));
        break;
      case "high-low":
        setFilterProducts(fpCopy.sort((a, b) => b.price - a.price));
        break;
      default:
        applyFilter();
        break;
    }
  };

  useEffect(() => {
    applyFilter();
  }, [categoryId, subCategoryIds, search, showSearch, products]);

  useEffect(() => {
    sortProducts();
  }, [sortType]);

  return (
    <div className="flex flex-col sm:flex-row gap-1 sm:gap-10 pt-10">
      {/* Filter Sidebar */}
      <div className="min-w-60">
        <p
          onClick={() => setShowFilter(!showFilter)}
          className="my-2 text-xl flex items-center cursor-pointer gap-2"
        >
          FILTERS
          <img
            className={`h-3 sm:hidden ${showFilter ? "rotate-90" : ""}`}
            src={assets.dropdown_icon}
            alt=""
          />
        </p>

        {/* Category Filter */}
        <div
          className={`border border-gray-300 pl-5 py-3 mt-6 ${showFilter ? "" : "hidden"
            } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">CATEGORIES</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            {categories.length > 0 ? (
              categories.map(cat => (
                <p key={cat._id} className="flex gap-2">
                  <input
                    className="w-3"
                    type="checkbox"
                    checked={categoryId === cat._id}
                    onChange={() => selectCategory(cat)}
                  />
                  {cat.name}
                </p>
              ))
            ) : (
              <p>Loading categories...</p>
            )}
          </div>
        </div>

        {/* SubCategory Filter */}
        {categoryId && (
          <div
            className={`border border-gray-300 pl-5 py-3 mt-5 ${showFilter ? "" : "hidden"
              } sm:block`}
          >
            <p className="mb-3 text-sm font-medium">Sub-Categories</p>
            <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
              {categories
                .find(cat => cat._id === categoryId)
                ?.subcategories.map(sub => (
                  <p key={sub._id} className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={sub._id} // use subcategory _id
                      checked={subCategoryIds.includes(sub._id)}
                      onChange={toggleSubCategory}
                    />
                    {sub.name}
                  </p>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Side */}
      <div className="flex-1">
        <div className="flex justify-between text-base sm:text-2xl mb-4">
          <Title text1={"FASHION"} text2={"GLAMOR"} />
          <select
            onChange={(e) => setSortType(e.target.value)}
            className="border-2 border-gray-300 text-sm px-1"
          >
            <option value="relavent">Sort by: Relevant</option>
            <option value="low-high">Sort by: Low to High</option>
            <option value="high-low">Sort by: High to Low</option>
          </select>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-6">
          {filterProducts.map(item => (
            <ProductItem
              key={item._id}
              id={item._id}
              name={item.name}
              price={item.price}
              images={item.images}
              productType={item.productType}
              variants={item.variants}
              reviews={item.reviews}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Collection;
