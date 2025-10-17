// AdminReviewsPage.jsx
import React, { useState } from "react";

const dummyReviews = [
  {
    id: 1,
    name: "John Doe",
    rating: 5,
    comment: "Great product!",
    status: "Pending",
    response: "",
  },
  {
    id: 2,
    name: "Jane Smith",
    rating: 3,
    comment: "Average experience",
    status: "Pending",
    response: "",
  },
];

const Review = () => {
  const [reviews, setReviews] = useState(dummyReviews);

  const handleApprove = (id) => {
    setReviews(
      reviews.map((review) =>
        review.id === id ? { ...review, status: "Approved" } : review
      )
    );
  };

  const handleReject = (id) => {
    setReviews(
      reviews.map((review) =>
        review.id === id ? { ...review, status: "Rejected" } : review
      )
    );
  };

  const handleResponseChange = (id, value) => {
    setReviews(
      reviews.map((review) =>
        review.id === id ? { ...review, response: value } : review
      )
    );
  };

  const handleSendResponse = (id) => {
    alert(`Response sent: ${reviews.find((r) => r.id === id).response}`);
  };

  return (
    <div className="p-6 bg-gray-100 ">
      <h1 className="text-2xl font-bold mb-6">Reviews & Ratings</h1>

      <div className="space-y-4">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="bg-white p-4 rounded shadow flex flex-col md:flex-row md:justify-between items-start"
          >
            <div>
              <p className="font-semibold">{review.name}</p>
              <p className="text-yellow-500">{"⭐".repeat(review.rating)}</p>
              <p className="mt-2">{review.comment}</p>
              <p className="mt-1 text-sm text-gray-500">Status: {review.status}</p>
            </div>

            <div className="mt-4 md:mt-0 flex flex-col gap-2">
              {review.status === "Pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(review.id)}
                    className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(review.id)}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Reject
                  </button>
                </div>
              )}
              <textarea
                value={review.response}
                onChange={(e) => handleResponseChange(review.id, e.target.value)}
                placeholder="Write a response..."
                className="border p-2 rounded w-full md:w-64"
              />
              <button
                onClick={() => handleSendResponse(review.id)}
                className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Send Response
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


export default Review