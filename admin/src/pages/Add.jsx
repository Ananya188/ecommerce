import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { backendUrl } from "../App";
import { assets } from "../assets/assets";

const Add = ({ token }) => {
  const [images, setImages] = useState([false, false, false, false]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState(0);
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [brand, setBrand] = useState("");
  const [isBestseller, setIsBestseller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  // ✅ Sizes dropdown options
  const clothingSizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const [sizes, setSizes] = useState([]);

  const unitOptions = ["kg", "g", "litre", "ml", "pcs", "dozen", "pack"];
  const [variants, setVariants] = useState([]);
  const [variantQty, setVariantQty] = useState("");
  const [variantUnit, setVariantUnit] = useState("");
  const [variantPrice, setVariantPrice] = useState("");
  const [variantStock, setVariantStock] = useState("");

  const [productType, setProductType] = useState("other");
  const [weight, setWeight] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [material, setMaterial] = useState("");
  const [attributes, setAttributes] = useState({});
  const [attributeKey, setAttributeKey] = useState("");
  const [attributeValue, setAttributeValue] = useState("");

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);

  // ✅ Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/category/list`);
        if (data.success) {
          setCategories(data.data || []);
        } else {
          toast.error("Failed to load categories");
        }
      } catch (error) {
        console.error(error);
        toast.error("Error fetching categories");
      }
    };
    fetchCategories();
  }, []);

  // ✅ Load subcategories dynamically
  useEffect(() => {
    if (category) {
      const selectedCategory = categories.find((cat) => cat.name === category);
      if (selectedCategory && Array.isArray(selectedCategory.subcategories)) {
        const activeSubs = selectedCategory.subcategories.filter((s) => s.isActive);
        setSubCategories(activeSubs);
      } else {
        setSubCategories([]);
      }
      setSubcategory("");
    }
  }, [category, categories]);

  useEffect(() => {
    if (productType === "grocery") {
      setPrice("");
      setStock(0);
    }
  }, [productType]);

  // ✅ Image handler
  const handleImageChange = (e, index) => {
    const file = e.target.files[0];
    if (!file) return;
    const updatedImages = [...images];
    updatedImages[index] = file;
    setImages(updatedImages);
  };

  // ✅ Add key-value attributes dynamically
  const addAttribute = () => {
    if (attributeKey && attributeValue) {
      setAttributes((prev) => ({ ...prev, [attributeKey]: attributeValue }));
      setAttributeKey("");
      setAttributeValue("");
    }
  };

  // ✅ Handle Product Submit
  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      images.forEach((image) => {
        if (image) formData.append("images", image);
      });

      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("stock", stock);
      formData.append("category", category);
      if (subcategory) formData.append("subcategory", subcategory);
      if (brand) formData.append("brand", brand);

      formData.append("isBestseller", isBestseller);
      formData.append("isFeatured", isFeatured);
      formData.append("size", JSON.stringify(sizes));
      formData.append("productType", productType);
      formData.append("variants", JSON.stringify(variants));
      if (weight) formData.append("weight", weight);
      if (expiryDate) formData.append("expiryDate", expiryDate);
      if (material) formData.append("material", material);
      formData.append("attributes", JSON.stringify(attributes));

      const response = await axios.post(`${backendUrl}/api/product/addProduct`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        toast.success("✅ Product added successfully!");
        setName("");
        setDescription("");
        setPrice("");
        setStock(0);
        setCategory("");
        setSubcategory("");
        setBrand("");
        setIsBestseller(false);
        setIsFeatured(false);
        setSizes([]);
        setProductType("other");
        setVariants([]);
        setWeight("");
        setExpiryDate("");
        setMaterial("");
        setAttributes({});
        setImages([false, false, false, false]);
      } else {
        toast.error(response.data.message || "Failed to add product");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error adding product");
    }
  };

  return (
    <div className="p-4 w-full">
      <h2 className="text-xl font-semibold mb-4">Add New Product</h2>

      <form onSubmit={handleAddProduct} className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block mb-1 font-semibold">Product Type</label>
            <select
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              className="border rounded p-2"
            >
              <option value="clothing">Clothing</option>
              <option value="grocery">Grocery</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        {/* 🖼 Image Upload */}
        <div className="flex flex-wrap gap-3">
          {images.map((img, i) => (
            <label key={i} className="cursor-pointer">
              <img
                src={img ? URL.createObjectURL(img) : assets.upload_area}
                alt="preview"
                className="w-20 h-20 object-cover rounded border"
              />
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => handleImageChange(e, i)}
              />
            </label>
          ))}
        </div>

        {/* Product Details */}
        <div>
          <label className="block mb-1">Product Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded w-full p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border rounded w-full p-2"
            rows="3"
          />
        </div>

        {/* Category */}
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border rounded p-2"
              required
            >
              <option value="">-- Select Category --</option>
              {categories
                .filter((cat) => cat.isActive)
                .map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
            </select>
          </div>

          {subCategories.length > 0 && (
            <div>
              <label className="block mb-1">Subcategory</label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="border rounded p-2"
              >
                <option value="">-- Select Subcategory --</option>
                {subCategories.map((sub) => (
                  <option key={sub._id} value={sub.name}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Price & Stock */}
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block mb-1">Price (₹)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={`border rounded p-2 ${productType === "grocery" ? "bg-gray-100 cursor-not-allowed" : ""}`}
              disabled={productType === "grocery"}
              required={productType !== "grocery"}
              placeholder={productType === "grocery" ? "Disabled for grocery (use variants)" : "Enter price"}
            />
          </div>

          <div>
            <label className="block mb-1">Stock</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={`border rounded p-2 ${productType === "grocery" ? "bg-gray-100 cursor-not-allowed" : ""}`}
              disabled={productType === "grocery"}
              required={productType !== "grocery"}
              placeholder={productType === "grocery" ? "Disabled for grocery (use variants)" : "Enter stock"}
            />
          </div>
        </div>


        {/* Brand */}
        <div>
          <label className="block mb-1">Brand</label>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="border rounded w-full p-2"
          />
        </div>

        {/* ✅ Conditional Inputs based on Product Type */}
        <div className="flex flex-wrap gap-4">
          {/* 🧍 Clothing → Show Sizes */}
          {(productType === "clothing" || productType === "other") && (
            <div>
              <label className="block mb-1">Available Sizes</label>
              <select
                multiple
                value={sizes}
                onChange={(e) =>
                  setSizes(Array.from(e.target.selectedOptions, (opt) => opt.value))
                }
                className="border rounded p-2 w-40"
              >
                {clothingSizes.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500">Hold Ctrl (Windows) or Cmd (Mac) to select multiple</p>
            </div>
          )}

          {/* 🧺 Grocery or Other → Show Unit */}
          {/* 🧺 Grocery or Other → Show Variants (Qty + Unit + Price + Stock) */}
          {(productType === "grocery" || productType === "other") && (
            <div>
              <label className="block mb-1 font-semibold">Product Variants</label>
              <div className="flex flex-wrap gap-2 mb-3">
                <input
                  type="number"
                  placeholder="Qty (e.g. 500)"
                  value={variantQty}
                  onChange={(e) => setVariantQty(e.target.value)}
                  className="border rounded p-2 w-24"
                />
                <select
                  value={variantUnit}
                  onChange={(e) => setVariantUnit(e.target.value)}
                  className="border rounded p-2 w-24"
                >
                  <option value="">Unit</option>
                  {unitOptions.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={variantPrice}
                  onChange={(e) => setVariantPrice(e.target.value)}
                  className="border rounded p-2 w-28"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={variantStock}
                  onChange={(e) => setVariantStock(e.target.value)}
                  className="border rounded p-2 w-24"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (variantQty && variantUnit && variantPrice) {
                      setVariants((prev) => [
                        ...prev,
                        {
                          quantity: Number(variantQty),
                          unit: variantUnit,
                          price: Number(variantPrice),
                          stock: Number(variantStock) || 0,
                        },
                      ]);
                      setVariantQty("");
                      setVariantUnit("");
                      setVariantPrice("");
                      setVariantStock("");
                    }
                  }}
                  className="bg-blue-600 text-white px-3 rounded"
                >
                  Add
                </button>
              </div>

              {/* Display all variants */}
              {variants.length > 0 && (
                <ul className="text-sm text-gray-700 list-disc pl-5">
                  {variants.map((v, i) => (
                    <li key={i} className="flex justify-between items-center">
                      <span>
                        {v.quantity} {v.unit} — ₹{v.price} (Stock: {v.stock})
                      </span>
                      <button
                        type="button"
                        className="text-red-500 text-xs"
                        onClick={() =>
                          setVariants(variants.filter((_, idx) => idx !== i))
                        }
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {/* ⚖️ Only Other → Show Weight */}
          {productType === "other" && (
            <div>
              <label className="block mb-1">Weight</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 500"
                className="border rounded p-2"
              />
            </div>
          )}
        </div>

        {/* Expiry Date & Material */}
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block mb-1">Expiry Date</label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="border rounded p-2"
            />
          </div>
          <div>
            <label className="block mb-1">Material</label>
            <input
              type="text"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="Cotton, Plastic, etc."
              className="border rounded p-2"
            />
          </div>
        </div>

        {/* Attributes Section */}
        <div>
          <label className="block mb-1">Custom Attributes</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              placeholder="Key (e.g. color)"
              value={attributeKey}
              onChange={(e) => setAttributeKey(e.target.value)}
              className="border rounded p-2 flex-1"
            />
            <input
              type="text"
              placeholder="Value (e.g. red)"
              value={attributeValue}
              onChange={(e) => setAttributeValue(e.target.value)}
              className="border rounded p-2 flex-1"
            />
            <button
              type="button"
              onClick={addAttribute}
              className="bg-blue-600 text-white px-3 rounded"
            >
              Add
            </button>
          </div>
          <ul className="text-sm text-gray-700">
            {Object.entries(attributes).map(([key, value]) => (
              <li key={key}>
                <b>{key}</b>: {value}
              </li>
            ))}
          </ul>
        </div>

        {/* Bestseller & Featured */}
        <div className="flex gap-6 items-center">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isBestseller}
              onChange={() => setIsBestseller(!isBestseller)}
            />
            Bestseller
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={() => setIsFeatured(!isFeatured)}
            />
            Featured
          </label>
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
        >
          Add Product
        </button>
      </form>
    </div>
  );
};

export default Add;
