import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/frontend_assets/asset';
import RelatedProduct from '../components/RelatedProduct';

const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart } = useContext(ShopContext);

  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState('');
  const [size, setSize] = useState('');

  // Review states
  const [reviews, setReviews] = useState([]);
  const [reviewName, setReviewName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(0);

  const fetchProductData = async () => {
    products.map((item) => {
      if (item._id === productId) {
        setProductData(item);
        setImage(item.image[0]);
        return null;
      }
    });
  };

  useEffect(() => {
    fetchProductData();
  }, [productId, products]);

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewName || !reviewComment || reviewRating === 0) {
      alert("Please fill all fields and select a rating");
      return;
    }

    const newReview = {
      id: Date.now(),
      name: reviewName,
      comment: reviewComment,
      rating: reviewRating,
      date: new Date().toLocaleDateString(),
    };

    setReviews([newReview, ...reviews]);
    setReviewName('');
    setReviewComment('');
    setReviewRating(0);
  };

  const renderStars = (count) => {
    return (
      <>
        {[...Array(count)].map((_, i) => (
          <img key={i} src={assets.star_icon} alt="" className="w-3.5 inline-block" />
        ))}
        {[...Array(5 - count)].map((_, i) => (
          <img key={i} src={assets.star_dull_icon} alt="" className="w-3.5 inline-block" />
        ))}
      </>
    );
  };

  return productData ? (
    <div className='pt-10 transition-opacity ease-in duration-500 opacity-100'>

      {/* --- Product Info --- */}
      <div className='flex gap-12 sm:gap-12 flex-col sm:flex-row'>
        <div className='flex-1 flex flex-col-reverse gap-3 sm:flex-row'>
          <div className='flex sm:flex-col overflow-x-auto overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full'>
            {productData.image.map((item, index) => (
              <img
                onClick={() => setImage(item)}
                src={item}
                key={index}
                className='w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer'
                alt=""
              />
            ))}
          </div>
          <div className='w-full sm:w-[80%]'>
            <img src={image} className='w-full h-auto' alt="" />
          </div>
        </div>

        <div className='flex-1'>
          <h1 className='font-medium text-2xl mt-2'>{productData.name}</h1>
          <div className='flex items-center gap-1 mt-2'>
            {renderStars(
              reviews.length > 0
                ? Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length)
                : 0
            )}
            <p className='pl-2'>({reviews.length})</p>
          </div>
          <p className='mt-5 text-3xl font-medium'>{currency}{productData.price}</p>
          <p className='mt-5 text-gray-500 md:w-4/5'>{productData.description}</p>
          <div className='flex flex-col gap-4 my-8'>
            <p>Select Size</p>
            <div className='flex gap-2'>
              {productData.sizes.map((item, index) => (
                <button
                  onClick={() => setSize(item)}
                  className={`border py-2 px-4 bg-gray-100 ${item === size ? 'border-orange-500' : ''}`}
                  key={index}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => addToCart(productData._id, size)}
            className='bg-black text-white px-8 py-3 text-sm active:bg-gray-700'
          >
            Add To Cart
          </button>
          <hr className='mt-8 sm:w-4/5' />
          <div className='text-sm text-gray-500 mt-5 flex flex-col gap-1'>
            <p>100% Original Product</p>
            <p>Cash on delivery is available on this product.</p>
            <p>Easy return and exchange policy within 15days</p>
          </div>
        </div>
      </div>

      {/* --- Description & Review Section --- */}
      <div className='mt-20'>
        <div className='flex'>
          <b className='border px-5 py-3 text-sm'>Comments & Reviews ({reviews.length})</b>
        </div>

        {/* Add Review Form */}
        <form
          onSubmit={handleSubmitReview}
          className='flex flex-col gap-3 border px-6 py-6 text-sm text-gray-700'
        >
          <input
            type="text"
            placeholder="Your Name"
            value={reviewName}
            onChange={(e) => setReviewName(e.target.value)}
            className="border p-2"
          />
          <textarea
            placeholder="Write your comment..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            className="border p-2"
          />
          <div className="flex gap-2 items-center">
            <span>Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                onClick={() => setReviewRating(star)}
                className="cursor-pointer text-lg"
                style={{ color: star <= reviewRating ? "gold" : "lightgray" }}
              >
                ★
              </span>
            ))}
          </div>
          <button type="submit" className="bg-black text-white px-4 py-2 text-sm">
            Submit Review
          </button>
        </form>

        {/* Review List */}
        <div className="flex flex-col gap-4 mt-6">
          {reviews.length === 0 ? (
            <p className="text-gray-500">No reviews yet. Be the first!</p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="border p-4 rounded-lg bg-gray-50 flex flex-col gap-2"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">{rev.name}</span>
                  <span className="text-gray-400 text-xs">{rev.date}</span>
                </div>
                <div className="flex">{renderStars(rev.rating)}</div>
                <p className="text-gray-700">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Related Products */}
      <RelatedProduct
        category={productData.category}
        subCategory={productData.subCategory}
      />
    </div>
  ) : (
    <div className='opacity-0'></div>
  );
};

export default Product;
