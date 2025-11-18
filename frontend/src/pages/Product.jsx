import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import RelatedProduct from "../components/RelatedProduct";
import { Star } from "lucide-react"; // ⭐ from lucide-react

const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart, getReviews, postReview } = useContext(ShopContext);

  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");
  const [weight, setWeight] = useState("");
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  // Review states
  const [reviews, setReviews] = useState([]);
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    const product = products.find((item) => item._id === productId);
    if (product) {
      setProductData(product);
      if (product.images?.length) setImage(product.images[0].url);
    }
  }, [productId, products]);

  useEffect(() => {
    if (productId) {
      const fetchReviews = async () => {
        const res = await getReviews(productId);
        setReviews(res);
      };
      fetchReviews();
    }
  }, [productId]);

  if (!productData)
    return (
      <div className="flex justify-center py-16 text-gray-500 text-lg">
        Loading product details...
      </div>
    );

  const type = productData.productType?.toLowerCase();
  const displayPrice = selectedVariant?.price ?? productData?.price ?? 0;

  // ✅ FINAL ADD TO CART FUNCTION (No backend/context changes needed)
  const handleAddToCart = () => {
    if (isAdding) return;

    // Validation based on product type
    if (type === "clothing" && !size) {
      alert("Please select a size before adding to cart");
      return;
    }
    if (type === "grocery" && !selectedVariant) {
      alert("Please select a unit before adding to cart");
      return;
    }
    if (type === "other" && (!size || !selectedVariant || !weight)) {
      alert("Please select size, variant, and weight");
      return;
    }

    setIsAdding(true);

    // Extract variant ID if present
    const variantId = selectedVariant?._id || null;

    // Build attributes to send
    const attributes = {
      unit: selectedVariant?.unit || null,
      quantity: selectedVariant?.quantity || null,
      weight: weight || null,
    };

    // 🔥 Directly call existing addToCart from ShopContext
    addToCart(productData, size, variantId, attributes);

    setTimeout(() => setIsAdding(false), 800);
  };

  // --- Review Logic ---
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewComment || !reviewRating)
      return alert("Please fill out all fields");

    try {
      const newReview = await postReview(productId, {
        comment: reviewComment,
        rating: reviewRating,
      });

      if (newReview) setReviews((prev) => [newReview, ...prev]);

      setReviewComment("");
      setReviewRating(0);
    } catch (err) {
      console.error(err);
    }
  };

  const renderStars = (count) => (
    <div className="flex">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={16}
          className={i < count ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
        />
      ))}
    </div>
  );

  const VariantButton = ({ label, active, onClick }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full border text-sm transition-all ${active
        ? "border-orange-500 bg-orange-100 text-orange-700 font-medium"
        : "border-gray-300 bg-gray-50 hover:bg-gray-100"
        }`}
    >
      {label}
    </button>
  );

  const GroceryUI = () => (
    <div className="space-y-3 my-6">
      <p className="font-semibold">Select Quantity</p>
      <div className="flex gap-2 flex-wrap">
        {productData.variants?.map((v, i) => (
          <VariantButton
            key={i}
            label={`${v.quantity} ${v.unit}`}
            active={
              selectedVariant?.unit === v.unit &&
              selectedVariant?.quantity === v.quantity
            }
            onClick={() => setSelectedVariant(v)}
          />
        ))}
      </div>
      <p className="text-lg font-semibold text-green-600">
        {selectedVariant ? `${currency}${selectedVariant.price}` : "—"}
      </p>
    </div>
  );

  const ClothingUI = () => (
    <div className="space-y-3 my-6">
      <p className="font-semibold">Select Size</p>
      <div className="flex gap-2 flex-wrap">
        {productData.size?.map((item, i) => (
          <VariantButton
            key={i}
            label={item}
            active={item === size}
            onClick={() => setSize(item)}
          />
        ))}
      </div>
      {productData.material && (
        <p className="text-gray-600 text-sm">
          Material: {productData.material}
        </p>
      )}
      <p className="text-gray-500 text-sm">Brand: {productData.brand || "N/A"}</p>
    </div>
  );

  const OtherUI = () => (
    <div className="space-y-6 my-6">
      {productData.size?.length > 0 && (
        <>
          <p className="font-semibold">Select Size</p>
          <div className="flex gap-2 flex-wrap">
            {productData.size.map((item, i) => (
              <VariantButton
                key={i}
                label={item}
                active={item === size}
                onClick={() => setSize(item)}
              />
            ))}
          </div>
        </>
      )}

      {productData.variants?.length > 0 && (
        <>
          <p className="font-semibold">Select Variant</p>
          <div className="flex gap-2 flex-wrap">
            {productData.variants.map((v, i) => (
              <VariantButton
                key={i}
                label={`${v.quantity} ${v.unit}`}
                active={
                  selectedVariant?.unit === v.unit &&
                  selectedVariant?.quantity === v.quantity
                }
                onClick={() => setSelectedVariant(v)}
              />
            ))}
          </div>
        </>
      )}

      {productData.weight?.length > 0 && (
        <>
          <p className="font-semibold">Select Weight</p>
          <div className="flex gap-2 flex-wrap">
            {productData.weight.map((w, i) => (
              <VariantButton
                key={i}
                label={`${w} kg`}
                active={w === weight}
                onClick={() => setWeight(w)}
              />
            ))}
          </div>
        </>
      )}

      {selectedVariant && (
        <p className="text-lg font-semibold text-green-600">
          {currency}
          {selectedVariant.price.toFixed(2)}
        </p>
      )}
    </div>
  );

  // --- UI ---
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col lg:flex-row gap-10">
        {/* LEFT — Image Gallery */}
        <div className="flex-1 flex flex-col lg:flex-row gap-3">
          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:w-[20%]">
            {productData.images?.map((img, i) => (
              <img
                key={i}
                src={img.url}
                alt={img.alt || productData.name}
                onClick={() => setImage(img.url)}
                className={`cursor-pointer border rounded-lg object-cover ${image === img.url
                  ? "border-orange-500 ring-1 ring-orange-300"
                  : "border-gray-200"
                  } w-20 h-20 hover:opacity-80`}
              />
            ))}
          </div>
          <div className="w-full lg:w-[80%]">
            <img
              src={image}
              alt={productData.name}
              className="rounded-xl shadow-md w-full object-cover hover:scale-[1.01] transition-transform"
            />
          </div>
        </div>

        {/* RIGHT — Product Info */}
        <div className="flex-1 sticky top-20 space-y-5">
          <h1 className="text-3xl font-semibold">{productData.name}</h1>
          <div className="flex items-center gap-2">
            {renderStars(
              reviews.length
                ? Math.round(
                  reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
                )
                : 0
            )}
            <span className="text-gray-500 text-sm">
              ({reviews.length} reviews)
            </span>
          </div>
          <p className="text-3xl font-bold text-green-700">
            {currency}
            {displayPrice.toFixed(2)}
          </p>
          <p className="text-gray-600 leading-relaxed">
            {productData.description}
          </p>

          {type === "clothing" && <ClothingUI />}
          {type === "grocery" && <GroceryUI />}
          {type === "other" && <OtherUI />}

          <button
            onClick={handleAddToCart}
            disabled={isAdding}
            className={`w-full sm:w-auto px-8 py-3 rounded-lg font-medium text-white transition ${isAdding
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-black hover:bg-gray-800 active:scale-95"
              }`}
          >
            {isAdding ? "Adding..." : "Add to Cart"}
          </button>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 border-t pt-10">
        <h2 className="text-2xl font-semibold mb-6">Customer Reviews</h2>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-gray-50 p-5 rounded-lg border mb-10">
          <div className="flex items-center gap-2">
            {renderStars(
              reviews.length
                ? Math.round(
                  reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
                )
                : 0
            )}
            <p className="text-lg font-medium">
              {reviews.length
                ? (
                  reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
                ).toFixed(1)
                : "0.0"}{" "}
              / 5
            </p>
          </div>
          <p className="text-gray-500 text-sm mt-2 sm:mt-0">
            {reviews.length} review{reviews.length !== 1 && "s"} total
          </p>
        </div>

        {/* --- Review Form --- */}
        <div className="bg-white p-5 rounded-lg shadow-sm border mb-12">
          <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="text"
                placeholder="Your Name"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                className="border p-2 rounded flex-1 focus:outline-none focus:ring-2 focus:ring-green-500"
              />

              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={24}
                    onClick={() => setReviewRating(n)}
                    onMouseEnter={() => setHoverRating(n)}
                    onMouseLeave={() => setHoverRating(0)}
                    className={`cursor-pointer transition-colors ${n <= (hoverRating || reviewRating)
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-300"
                      }`}
                  />
                ))}
              </div>
            </div>

            <textarea
              placeholder="Write your review..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-green-500"
              rows={4}
            />

            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition font-medium"
            >
              Submit Review
            </button>
          </form>
        </div>

        {/* --- Review List --- */}
        {reviews.length > 0 ? (
          <div className="space-y-6">
            {reviews
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map((r) => (
                <div
                  key={r._id}
                  className="p-5 border rounded-lg bg-gray-50 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-lg">{r.user?.name || "Anonymous"}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {renderStars(Math.round(r.rating))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-500">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-gray-700 mt-3 leading-relaxed">{r.comment}</p>
                </div>
              ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-10">
            No reviews yet — be the first to share your thoughts!
          </div>
        )}
      </section>

      {/* Related Products */}
      <RelatedProduct
        category={productData.category}
        subCategory={productData.subcategory}
      />
    </div>
  );
};

export default Product;
