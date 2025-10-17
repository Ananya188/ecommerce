import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/frontend_assets/asset';
import Title from '../components/Title';
import ProductItem from '../components/ProductItem';

const Collection = () => {
  const { products, search, showSearch } = useContext(ShopContext);
  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [category, setCategory] = useState(""); // only one main category at a time
  const [subCategory, setSubCategory] = useState([]);
  const [sortType, setSortType] = useState("relavent");

  // Handle category selection (single choice: Clothing-Line / Grocery / Other)
  const selectCategory = (value) => {
    if (category === value) {
      setCategory(""); // unselect if clicked again
      setSubCategory([]);
    } else {
      setCategory(value);
      setSubCategory([]); // reset subcategories on new category
    }
  };

  const toggleSubCategory = (e) => {
    if (subCategory.includes(e.target.value)) {
      setSubCategory((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setSubCategory((prev) => [...prev, e.target.value]);
    }
  };

  const applyFilter = () => {
    let productsCopy = products.slice();

    // Search filter
    if (showSearch && search) {
      productsCopy = productsCopy.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Main category filter
    if (category) {
      if (category === "Others") {
        productsCopy = productsCopy.filter(
          (item) => item.category !== "Clothing-Line" && item.category !== "Grocery"
        );
      } else {
        productsCopy = productsCopy.filter((item) => item.category === category);
      }
    }

    // Subcategory filter
    if (subCategory.length > 0) {
      productsCopy = productsCopy.filter((item) =>
        subCategory.includes(item.subCategory)
      );
    }

    setFilterProducts(productsCopy);
  };

  const sortProduct = () => {
    let fpCopy = filterProducts.slice();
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
  }, [category, subCategory, search, showSearch, products]);

  useEffect(() => {
    sortProduct();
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
          className={`border border-gray-300 pl-5 py-3 mt-6 ${
            showFilter ? "" : "hidden"
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">CATEGORIES</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            <p className="flex gap-2">
              <input
                className="w-3"
                type="checkbox"
                checked={category === "Clothing-Line"}
                onChange={() => selectCategory("Clothing-Line")}
              />{" "}
              Clothing-Line
            </p>
            <p className="flex gap-2">
              <input
                className="w-3"
                type="checkbox"
                checked={category === "Grocery"}
                onChange={() => selectCategory("Grocery")}
              />{" "}
              Grocery(KRISHNI)
            </p>
            <p className="flex gap-2">
              <input
                className="w-3"
                type="checkbox"
                checked={category === "Others"}
                onChange={() => selectCategory("Others")}
              />{" "}
              Others
            </p>
          </div>
        </div>

        {/* SubCategory Filter */}
        {category !== "" && (
          <div
            className={`border border-gray-300 pl-5 py-3 mt-5 ${
              showFilter ? "" : "hidden"
            } sm:block`}
          >
            <p className="mb-3 text-sm font-medium">Sub-Categories</p>
            <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
              {category === "Clothing-Line" && (
                <>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"Storiaa"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("Storiaa")}
                    />{" "}
                    Storiaa
                  </p>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"Ananya"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("Ananya")}
                    />{" "}
                    Ananya Boutique
                  </p>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"Jagradti"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("Jagradti")}
                    />{" "}
                    Jagradti
                  </p>
                </>
              )}
              {category === "Grocery" && (
                <>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"Fruits"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("Fruits")}
                    />{" "}
                    Fruits
                  </p>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"Grains"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("Grains")}
                    />{" "}
                    Grains
                  </p>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"Dairy"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("Dairy")}
                    />{" "}
                    Dairy
                  </p>
                </>
              )}
              {category === "Others" && (
                <>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"Bag"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("Bag")}
                    />{" "}
                    Bag
                  </p>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"BedSheet"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("BedSheet")}
                    />{" "}
                    BedSheet
                  </p>
                  <p className="flex gap-2">
                    <input
                      className="w-3"
                      type="checkbox"
                      value={"Safty-Jackets"}
                      onChange={toggleSubCategory}
                      checked={subCategory.includes("Safty-Jackets")}
                    />{" "}
                    Safty-Jackets
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right Side */}
      <div className="flex-1">
        <div className="flex justify-between text-base sm:text-2xl mb-4">
          <Title text1={"ALL"} text2={"COLLECTION"} />
          {/* Product Sort */}
          <select
            onChange={(e) => setSortType(e.target.value)}
            className="border-2 border-gray-300 text-sm px-1"
          >
            <option value="relavent">Sort by: Relevant</option>
            <option value="low-high">Sort by: Low to High</option>
            <option value="high-low">Sort by: High to Low</option>
          </select>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-6">
          {filterProducts.map((item, index) => (
            <ProductItem
              key={index}
              name={item.name}
              id={item._id}
              price={item.price}
              image={item.image}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Collection;
