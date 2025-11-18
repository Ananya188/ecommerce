import React, { useContext, useMemo } from 'react';
import { ShopContext } from '../context/ShopContext';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';

const ProductItem = ({ id, images = [], image, name, price, productType, variants = [], reviews = [] }) => {
  const { currency } = useContext(ShopContext);

  // 🖼 Handle image gracefully
  const imageList = images.length > 0 ? images : image ? [image] : [];

  // ⭐ Calculate average rating
  const { averageRating, reviewCount } = useMemo(() => {
    if (!reviews.length) return { averageRating: 0, reviewCount: 0 };
    const total = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    return { averageRating: (total / reviews.length).toFixed(1), reviewCount: reviews.length };
  }, [reviews]);

  // 🟡 Display stars for reviews
  const renderStars = () => {
    const stars = [];
    const rating = Math.round(averageRating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={14}
          className={i <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
        />
      );
    }
    return stars;
  };

  // 🏷 Get min price (for display like ₹12 onwards)
  const minPrice = useMemo(() => {
    if (variants.length === 0) return price;
    return Math.min(...variants.map(v => v.price));
  }, [variants, price]);

  return (
    <Link className="text-gray-700 cursor-pointer" to={`/products/${id}`}>
      {/* Product Image */}
      <div className="overflow-hidden w-38 h-60 flex items-center justify-center bg-gray-100 rounded-xl shadow-sm">
        {imageList.length > 0 && (imageList[0]?.url || imageList[0]) ? (
          <img
            className="hover:scale-110 transition ease-in-out duration-300 object-contain"
            src={imageList[0].url || imageList[0]}
            alt={imageList[0].alt || name}
          />
        ) : (
          <div className="text-gray-400 text-sm">No Image</div>
        )}
      </div>

      {/* Product Info */}
      <div className="pt-3 pb-1">
        <p className="text-sm font-medium truncate">{name}</p>

        {/* 🧮 Show price range / minimum price */}
        {productType === "grocery" && variants.length > 0 ? (
          <p className="text-sm font-semibold">{currency}{minPrice}</p>
        ) : (
          <p className="text-sm font-semibold">{currency}{price}</p>
        )}

        {/* ⭐ Reviews */}
        <div className="flex items-center space-x-1 mt-1">
          {renderStars()}
          <span className="text-xs text-gray-500 ml-1">
            {averageRating > 0 ? `${averageRating} (${reviewCount})` : 'No reviews'}
          </span>
        </div>

        {/* 🧺 Variants (for grocery like Flipkart) */}
        {productType === "grocery" && variants.length > 0 && (
          <div className="mt-2 space-y-1">
            {variants.map((variant) => (
              <div
                key={variant._id}
                className="flex justify-between items-center text-xs bg-gray-50 border-[0.5px] rounded-lg px-3 py-1"
              >
                <span className="text-gray-600">{variant.quantity} {variant.unit}</span>
                <span className="font-semibold">{currency}{variant.price}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProductItem;
