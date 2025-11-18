import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { backendUrl } from "../App";
import { toast } from "react-toastify";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/product/${id}`);
        if (data.success) {
          setProduct(data.product);
        } else {
          toast.error("Product not found!");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("Error fetching product details");
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  if (loading) return <p className="text-center mt-10">Loading product details...</p>;
  if (!product) return <p className="text-center mt-10 text-red-500">Product not found.</p>;

  // Format expiry date
  const formattedExpiryDate = product.expiryDate
    ? new Date(product.expiryDate).toLocaleDateString()
    : null;

  return (
    <div className="container mx-auto p-6">
      {/* Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
        >
          ← Back
        </button>
        <button
          onClick={() => navigate(`/edit-product/${product._id}`)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          ✏️ Edit Product
        </button>
      </div>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Images */}
        <div className="flex flex-col gap-4">
          {product.images && product.images.length > 0 ? (
            <>
              <img
                src={product.images[0].url}
                alt={product.name}
                className="w-full h-80 object-cover rounded-lg shadow"
              />
              <div className="flex gap-2 overflow-x-auto">
                {product.images.slice(1).map((img, i) => (
                  <img
                    key={i}
                    src={img.url}
                    alt={img.alt || `Image ${i + 1}`}
                    className="w-20 h-20 object-cover rounded border hover:scale-105 transition"
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="border rounded-lg flex items-center justify-center h-80 bg-gray-100">
              <p className="text-gray-500">No image available</p>
            </div>
          )}
        </div>

        {/* Right: Product Details */}
        <div className="border rounded-lg p-6 shadow bg-white">
          {/* Header Section */}
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <div className="flex gap-2">
              {product.isFeatured && (
                <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded-full font-semibold">
                  🌟 Featured
                </span>
              )}
              {product.isBestseller && (
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-semibold">
                  🏆 Bestseller
                </span>
              )}
            </div>
          </div>

          <p className="text-gray-700 mb-2">{product.description}</p>

          {/* Basic Info */}
          <div className="mt-4 space-y-2">
            <p>
              <span className="font-semibold">Brand:</span> {product.brand || "—"}
            </p>
            <p>
              <span className="font-semibold">Category:</span>{" "}
              {product.category?.name || "—"}
            </p>
            <p>
              <span className="font-semibold">Subcategory:</span>{" "}
              {product.subcategory?.name || "—"}
            </p>
            <p>
              <span className="font-semibold">Product Type:</span>{" "}
              {product.productType || "—"}
            </p>
            <p>
              <span className="font-semibold">Material:</span>{" "}
              {product.material || "—"}
            </p>
            <p>
              <span className="font-semibold">SKU:</span> {product.sku || "—"}
            </p>
          </div>

          {/* Price & Stock */}
          {product.productType !== "grocery" && (
            <div className="mt-4">
              <p className="text-xl font-semibold text-blue-600">
                ₹{product.price?.toLocaleString() || "N/A"}
              </p>
              <p
                className={`font-medium mt-1 ${
                  product.stock > 0 ? "text-green-600" : "text-red-500"
                }`}
              >
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : "Out of Stock"}
              </p>
            </div>
          )}

          {/* Sizes (For Clothing) */}
          {product.productType === "clothing" && product.size?.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold">Available Sizes:</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                {product.size.map((s, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 border rounded text-sm bg-gray-100"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Variants (For Grocery) */}
          {product.productType === "grocery" && product.variants?.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold">Available Units:</h3>
              <div className="flex flex-col gap-2 mt-2">
                {product.variants.map((v, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between border rounded p-2 bg-gray-50"
                  >
                    <span>
                      {v.quantity} {v.unit}
                    </span>
                    <span className="text-blue-600 font-semibold">
                      ₹{v.price.toLocaleString()}
                    </span>
                    <span
                      className={`font-medium ${
                        v.stock > 0 ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {v.stock > 0 ? `In Stock (${v.stock})` : "Out of Stock"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* For Other Products — Show Both */}
          {product.productType === "other" && (
            <>
              {/* Variants */}
              {product.variants?.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-semibold">Variants:</h3>
                  <div className="flex flex-col gap-2 mt-2">
                    {product.variants.map((v, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between border rounded p-2 bg-gray-50"
                      >
                        <span>
                          {v.quantity} {v.unit}
                        </span>
                        <span className="text-blue-600 font-semibold">
                          ₹{v.price.toLocaleString()}
                        </span>
                        <span
                          className={`font-medium ${
                            v.stock > 0 ? "text-green-600" : "text-red-500"
                          }`}
                        >
                          {v.stock > 0 ? `In Stock (${v.stock})` : "Out of Stock"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {product.size?.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-semibold">Available Sizes:</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {product.size.map((s, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 border rounded text-sm bg-gray-100"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Weight */}
          {product.weight?.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold">Weights:</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                {product.weight.map((w, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 border rounded text-sm bg-gray-100"
                  >
                    {w} kg
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Expiry Date */}
          {formattedExpiryDate && (
            <div className="mt-4">
              <h3 className="font-semibold">Expiry Date:</h3>
              <p className="text-gray-700">{formattedExpiryDate}</p>
            </div>
          )}

          {/* Attributes */}
          {product.attributes && Object.keys(product.attributes).length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold">Attributes:</h3>
              <ul className="list-disc pl-5 mt-2 text-gray-700">
                {Object.entries(product.attributes).map(([key, value]) => (
                  <li key={key}>
                    <span className="font-medium capitalize">{key}:</span>{" "}
                    {String(value)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Meta Info */}
          <div className="mt-6 text-sm text-gray-500">
            <p>
              Created:{" "}
              {product.createdAt
                ? new Date(product.createdAt).toLocaleString()
                : "—"}
            </p>
            <p>
              Updated:{" "}
              {product.updatedAt
                ? new Date(product.updatedAt).toLocaleString()
                : "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
