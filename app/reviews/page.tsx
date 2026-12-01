
'use client';

import { useEffect, useState } from 'react';

export default function ReviewsPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [listingId, setListingId] = useState('');
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/listings')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setListings(data);
      })
      .catch(() => setMessage('Listings load failed'));
  }, []);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: Number(listingId),
          rating: Number(rating),
          comment,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Review failed');
        return;
      }

      setMessage('Review submitted successfully!');
      setComment('');
      setRating('5');
      setListingId('');
    } catch {
      setMessage('Something went wrong');
    }
  }

  return (
    <main className="container py-12">
      <h1 className="text-3xl font-extrabold">Reviews & Ratings</h1>
      <p className="muted mt-2">
        Share your experience with completed bookings.
      </p>

      {message && <p className="mt-5 font-semibold">{message}</p>}

      <form onSubmit={submitReview} className="card p-6 mt-8 max-w-xl">
        <label className="block font-semibold mb-2">
          Select Listing
        </label>

        <select
          className="w-full border rounded-lg p-3 mb-5"
          value={listingId}
          onChange={e => setListingId(e.target.value)}
          required
        >
          <option value="">Choose a listing</option>
          {listings.map(item => (
            <option key={item.id} value={item.id}>
              {item.title || item.name || `Listing #${item.id}`}
            </option>
          ))}
        </select>

        <label className="block font-semibold mb-2">
          Rating
        </label>

        <select
          className="w-full border rounded-lg p-3 mb-5"
          value={rating}
          onChange={e => setRating(e.target.value)}
        >
          <option value="5">★★★★★ - Excellent</option>
          <option value="4">★★★★ - Very Good</option>
          <option value="3">★★★ - Good</option>
          <option value="2">★★ - Fair</option>
          <option value="1">★ - Poor</option>
        </select>

        <label className="block font-semibold mb-2">
          Your Review
        </label>

        <textarea
          className="w-full border rounded-lg p-3 mb-5"
          rows={4}
          placeholder="Write your experience..."
          value={comment}
          onChange={e => setComment(e.target.value)}
        />

        <button className="btn btn-primary" type="submit">
          Submit Review
        </button>
      </form>
    </main>
  );
}

