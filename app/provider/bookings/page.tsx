
'use client';

import { useEffect, useState } from 'react';

export default function ProviderBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function loadBookings() {
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Bookings load failed');
        return;
      }

      setBookings(Array.isArray(data) ? data : []);
    } catch {
      setMessage('Could not load bookings');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: number, status: string) {
    setMessage('');

    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Update failed');
        return;
      }

      setMessage('Booking updated successfully!');
      await loadBookings();
    } catch {
      setMessage('Update failed');
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  return (
    <main className="container py-12">
      <h1 className="text-3xl font-extrabold">
        Listing Bookings
      </h1>

      <p className="muted mt-2">
        Manage your customer bookings.
      </p>

      {message && <p className="mt-5">{message}</p>}

      {loading ? (
        <p className="mt-8">Loading...</p>
      ) : bookings.length === 0 ? (
        <p className="mt-8">No bookings found.</p>
      ) : (
        <div className="grid gap-5 mt-8 md:grid-cols-2">
          {bookings.map(booking => (
            <div className="card p-6" key={booking.id}>
              <h2 className="text-xl font-bold">
                {booking.listing?.title || `Booking #${booking.id}`}
              </h2>

              <p className="muted mt-3">
                Customer: {booking.customer?.name || 'Customer'}
              </p>

              <p className="mt-2">
                Status: <strong>{booking.status}</strong>
              </p>

              <p className="mt-2">
                Booking Date: {new Date(booking.createdAt).toLocaleDateString()}
              </p>

              {booking.status === 'PENDING' && (
                <div className="flex gap-3 mt-5">
                  <button
                    className="btn btn-primary"
                    onClick={() => updateStatus(booking.id, 'CONFIRMED')}
                  >
                    Confirm
                  </button>

                  <button
                    className="btn"
                    onClick={() => updateStatus(booking.id, 'CANCELLED')}
                  >
                    Cancel
                  </button>
                </div>
              )}

              {booking.status === 'CONFIRMED' && (
                <button
                  className="btn btn-primary mt-5"
                  onClick={() => updateStatus(booking.id, 'COMPLETED')}
                >
                  Mark as Completed
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

