
'use client';

import { useEffect, useState } from 'react';

export default function ProviderEventBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function loadBookings() {
    try {
      const res = await fetch('/api/event-bookings');
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Bookings load failed');
        return;
      }

      setBookings(Array.isArray(data) ? data : []);
    } catch {
      setMessage('Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: number, status: string) {
    setMessage('');

    try {
      const res = await fetch(`/api/event-bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Status update failed');
        return;
      }

      setMessage('Booking status updated successfully!');
      await loadBookings();
    } catch {
      setMessage('Status update failed');
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  return (
    <main className="container py-12">
      <h1 className="text-3xl font-extrabold">
        Event Booking Management
      </h1>

      <p className="muted mt-2">
        View and manage your event package bookings.
      </p>

      {message && (
        <p className="mt-5 font-semibold">{message}</p>
      )}

      {loading ? (
        <p className="mt-8">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <p className="mt-8">No event bookings found.</p>
      ) : (
        <div className="grid gap-5 mt-8 md:grid-cols-2">
          {bookings.map((booking) => (
            <div className="card p-6" key={booking.id}>
              <h2 className="text-xl font-bold">
                {booking.package?.name}
              </h2>

              <p className="muted mt-3">
                Customer: {booking.customer?.name}
              </p>

              <p className="muted">
                Email: {booking.customer?.email}
              </p>

              <p className="mt-3">
                Event Date:{' '}
                {new Date(booking.eventDate).toLocaleDateString()}
              </p>

              <p className="mt-2">
                Package Price: ৳
                {Number(booking.package?.basePrice || 0).toLocaleString('en-BD')}
              </p>

              <p className="mt-3 font-bold">
                Status: {booking.status}
              </p>

              {booking.status === 'PENDING' && (
                <div className="flex flex-wrap gap-3 mt-5">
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

