
'use client';

import { useEffect, useState } from 'react';

type WishlistItem = {
  id: number;
  listingId: number;
  listing: {
    id: number;
    title: string;
    description?: string;
    price?: number | string;
  };
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function loadWishlist() {
    try {
      const res = await fetch('/api/wishlist');
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Wishlist load failed');
        return;
      }

      setItems(data);
    } catch {
      setMessage('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function removeItem(listingId: number) {
    const res = await fetch('/api/wishlist', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId }),
    });

    if (res.ok) {
      setItems((previous) =>
        previous.filter((item) => item.listingId !== listingId)
      );
      setMessage('Removed from wishlist');
    } else {
      setMessage('Could not remove item');
    }
  }

  useEffect(() => {
    loadWishlist();
  }, []);

  if (loading) return <main style={{ padding: 30 }}>Loading wishlist...</main>;

  return (
    <main style={{ maxWidth: 900, margin: '40px auto', padding: 20 }}>
      <h1 style={{ fontSize: 30, fontWeight: 700 }}>My Wishlist ❤️</h1>

      {message && <p style={{ marginTop: 15 }}>{message}</p>}

      {items.length === 0 ? (
        <p style={{ marginTop: 25 }}>Your wishlist is empty.</p>
      ) : (
        <div style={{ display: 'grid', gap: 16, marginTop: 25 }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: 12,
                padding: 20,
              }}
            >
              <h2 style={{ fontSize: 20, fontWeight: 600 }}>
                {item.listing.title}
              </h2>

              <p style={{ marginTop: 8 }}>
                {item.listing.description}
              </p>

              <button
                onClick={() => removeItem(item.listingId)}
                style={{
                  marginTop: 15,
                  padding: '9px 16px',
                  background: '#dc2626',
                  color: 'white',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
              >
                Remove ❤️
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

