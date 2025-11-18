import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";
import { backendUrl } from "../App";
import { assets } from "../assets/assets";

const EditProduct = ({ token }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  // ------------------ STATES ------------------
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([false, false, false, false]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState(0);
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [brand, setBrand] = useState("");
  const [isBestseller, setIsBestseller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [sizes, setSizes] = useState([]);
  const [productType, setProductType] = useState("other");
  const [variants, setVariants] = useState([]);
  const [variantQty, setVariantQty] = useState("");
  const [variantUnit, setVariantUnit] = useState("");
  const [variantPrice, setVariantPrice] = useState("");
  const [variantStock, setVariantStock] = useState("");
  const [weight, setWeight] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [material, setMaterial] = useState("");
  const [attributes, setAttributes] = useState({});
  const [attributeKey, setAttributeKey] = useState("");
  const [attributeValue, setAttributeValue] = useState("");
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);

  const clothingSizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const unitOptions = ["kg", "g", "litre", "ml", "pcs", "dozen", "pack"];

  // ------------------ FETCH DATA ------------------
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/category/list`);
        if (data.success) setCategories(data.data || []);
      } catch {
        toast.error("Error fetching categories");
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/product/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (data.success) {
          const p = data.product;
          setName(p.name || "");
          setDescription(p.description || "");
          setPrice(p.price || "");
          setStock(p.stock || 0);
          setCategory(p.category?.name || "");
          setSubcategory(p.subcategory?.name || "");
          setBrand(p.brand || "");
          setIsBestseller(p.isBestseller || false);
          setIsFeatured(p.isFeatured || false);
          setSizes(p.size || []);
          setProductType(p.productType || "other");
          setVariants(p.variants || []);
          setWeight(p.weight || "");
          setExpiryDate(p.expiryDate ? p.expiryDate.split("T")[0] : "");
          setMaterial(p.material || "");
          setAttributes(p.attributes || {});
          setExistingImages(p.images || []);
        }
      } catch {
        toast.error("Failed to load product");
      }
    };
    fetchProduct();
  }, [id, token]);

  useEffect(() => {
    if (category) {
      const selectedCategory = categories.find((cat) => cat.name === category);
      if (selectedCategory && Array.isArray(selectedCategory.subcategories)) {
        const activeSubs = selectedCategory.subcategories.filter((s) => s.isActive);
        setSubCategories(activeSubs);
      } else setSubCategories([]);
      setSubcategory("");
    }
  }, [category, categories]);

  useEffect(() => {
    if (productType === "grocery") {
      setPrice("");
      setStock(0);
    }
  }, [productType]);

  // ------------------ HANDLERS ------------------
  const handleNewImageChange = (e, index) => {
    const file = e.target.files[0];
    if (!file) return;
    const updated = [...newImages];
    updated[index] = file;
    setNewImages(updated);
  };

  const handleRemoveExistingImage = (url) => {
    setExistingImages(existingImages.filter((img) => img.url !== url));
  };

  const addAttribute = () => {
    if (attributeKey && attributeValue) {
      setAttributes((prev) => ({ ...prev, [attributeKey]: attributeValue }));
      setAttributeKey("");
      setAttributeValue("");
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      newImages.forEach((img) => {
        if (img) formData.append("images", img);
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

      const response = await axios.put(
        `${backendUrl}/api/product/update/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        toast.success("✅ Product updated successfully!");
        navigate("/products/list");
      } else toast.error(response.data.message || "Failed to update product");
    } catch (error) {
      toast.error(error.response?.data?.message || "Error updating product");
    }
  };

  // ------------------ UI ------------------
  return (
    <div className="p-6 w-full">
      <h2 className="text-2xl font-semibold mb-6">🛠 Edit Product</h2>

      <form
        onSubmit={handleUpdateProduct}
        className="space-y-8 bg-white shadow-sm rounded-2xl p-6 border"
      >
        {/* Section: Product Type */}
        <div>
          <label className="block font-semibold mb-2 text-gray-700">
            Product Type
          </label>
          <select
            value={productType}
            onChange={(e) => setProductType(e.target.value)}
            className="border rounded-lg p-2 w-full focus:ring focus:ring-blue-200"
          >
            <option value="clothing">Clothing</option>
            <option value="grocery">Grocery</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Section: Images */}
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Product Images</h3>
          <div className="flex flex-wrap gap-4">
            {existingImages.map((img) => (
              <div key={img.url} className="relative">
                <img
                  src={img.url}
                  alt="product"
                  className="w-24 h-24 object-cover rounded-lg border"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveExistingImage(img.url)}
                  className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
                >
                  ×
                </button>
              </div>
            ))}
            {newImages.map((img, i) => (
              <label
                key={i}
                className="cursor-pointer flex flex-col items-center justify-center border rounded-lg w-24 h-24 bg-gray-50 hover:bg-gray-100"
              >
                <img
                  src={img ? URL.createObjectURL(img) : assets.upload_area}
                  alt="preview"
                  className="w-10 h-10 opacity-70"
                />
                <span className="text-xs text-gray-500 mt-1">Upload</span>
                <input type="file" hidden accept="image/*" onChange={(e) => handleNewImageChange(e, i)} />
              </label>
            ))}
          </div>
        </div>

        {/* Section: Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="font-semibold text-gray-700">Product Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border rounded-lg w-full p-2 mt-1 focus:ring focus:ring-blue-200"
              required
            />
          </div>
          <div>
            <label className="font-semibold text-gray-700">Brand</label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="border rounded-lg w-full p-2 mt-1 focus:ring focus:ring-blue-200"
            />
          </div>
        </div>

        <div>
          <label className="font-semibold text-gray-700">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border rounded-lg w-full p-2 mt-1 focus:ring focus:ring-blue-200"
            rows="3"
          />
        </div>

        {/* Section: Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="font-semibold text-gray-700">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border rounded-lg p-2 w-full mt-1 focus:ring focus:ring-blue-200"
              required
            >
              <option value="">Select Category</option>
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
              <label className="font-semibold text-gray-700">Subcategory</label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="border rounded-lg p-2 w-full mt-1 focus:ring focus:ring-blue-200"
              >
                <option value="">Select Subcategory</option>
                {subCategories.map((sub) => (
                  <option key={sub._id} value={sub.name}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Section: Price / Stock */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="font-semibold text-gray-700">Price (₹)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={`border rounded-lg w-full p-2 mt-1 focus:ring focus:ring-blue-200 ${
                productType === "grocery" ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              disabled={productType === "grocery"}
            />
          </div>
          <div>
            <label className="font-semibold text-gray-700">Stock</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={`border rounded-lg w-full p-2 mt-1 focus:ring focus:ring-blue-200 ${
                productType === "grocery" ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              disabled={productType === "grocery"}
            />
          </div>
        </div>

        {/* Section: Conditional */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sizes */}
          {(productType === "clothing" || productType === "other") && (
            <div>
              <label className="font-semibold text-gray-700">Available Sizes</label>
              <select
                multiple
                value={sizes}
                onChange={(e) =>
                  setSizes(Array.from(e.target.selectedOptions, (opt) => opt.value))
                }
                className="border rounded-lg w-full p-2 mt-1 focus:ring focus:ring-blue-200"
              >
                {clothingSizes.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Variants */}
          {(productType === "grocery" || productType === "other") && (
            <div>
              <label className="font-semibold text-gray-700">Product Variants</label>
              <div className="flex flex-wrap gap-2 mt-1">
                <input
                  type="number"
                  placeholder="Qty"
                  value={variantQty}
                  onChange={(e) => setVariantQty(e.target.value)}
                  className="border rounded p-2 w-20"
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
                  placeholder="Price"
                  value={variantPrice}
                  onChange={(e) => setVariantPrice(e.target.value)}
                  className="border rounded p-2 w-24"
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
                  className="bg-blue-600 text-white px-4 py-1 rounded-lg hover:bg-blue-700"
                >
                  Add
                </button>
              </div>

              {variants.length > 0 && (
                <ul className="text-sm text-gray-700 mt-2 space-y-1">
                  {variants.map((v, i) => (
                    <li
                      key={i}
                      className="flex justify-between items-center bg-gray-50 border rounded p-2"
                    >
                      <span>
                        {v.quantity} {v.unit} — ₹{v.price} (Stock: {v.stock})
                      </span>
                      <button
                        type="button"
                        className="text-red-500 text-xs font-semibold"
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
        </div>

        {/* Section: Other Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="font-semibold text-gray-700">Expiry Date</label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="border rounded-lg w-full p-2 mt-1 focus:ring focus:ring-blue-200"
            />
          </div>
          <div>
            <label className="font-semibold text-gray-700">Material</label>
            <input
              type="text"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="border rounded-lg w-full p-2 mt-1 focus:ring focus:ring-blue-200"
            />
          </div>
        </div>

        {/* Section: Custom Attributes */}
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            Custom Attributes
          </h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <input
              type="text"
              placeholder="Key"
              value={attributeKey}
              onChange={(e) => setAttributeKey(e.target.value)}
              className="border rounded-lg p-2 flex-1"
            />
            <input
              type="text"
              placeholder="Value"
              value={attributeValue}
              onChange={(e) => setAttributeValue(e.target.value)}
              className="border rounded-lg p-2 flex-1"
            />
            <button
              type="button"
              onClick={addAttribute}
              className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-700"
            >
              Add
            </button>
          </div>

          {Object.keys(attributes).length > 0 && (
            <ul className="text-sm text-gray-700 space-y-1">
              {Object.entries(attributes).map(([k, v]) => (
                <li key={k} className="flex justify-between bg-gray-50 border rounded p-2">
                  <span>
                    <strong>{k}</strong>: {v}
                  </span>
                  <button
                    type="button"
                    className="text-red-500 text-xs font-semibold"
                    onClick={() => {
                      const updated = { ...attributes };
                      delete updated[k];
                      setAttributes(updated);
                    }}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Section: Flags */}
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-gray-700">
            <input
              type="checkbox"
              checked={isBestseller}
              onChange={(e) => setIsBestseller(e.target.checked)}
            />
            Bestseller
          </label>
          <label className="flex items-center gap-2 text-gray-700">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            Featured
          </label>
        </div>

        {/* Submit */}
        <div className="text-right">
          <button
            type="submit"
            className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700"
          >
            Update Product
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
