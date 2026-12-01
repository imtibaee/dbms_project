
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function BookingActions({ bookingId }: { bookingId: number }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  async function updateStatus(status: 'CONFIRMED' | 'CANCELLED') {
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Could not update booking');
        return;
      }

      setMessage(
        status === 'CONFIRMED'
          ? 'Booking approved!'
          : 'Booking rejected.'
      );

      router.refresh();
    } catch {
      setMessage('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <button
        type="button"
        disabled={loading}
        onClick={() => updateStatus('CONFIRMED')}
        className="btn btn-primary"
      >
        {loading ? 'Please wait...' : 'Approve'}
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={() => updateStatus('CANCELLED')}
        className="btn"
      >
        Reject
      </button>

      {message && (
        <p className="w-full text-xs muted">{message}</p>
      )}
    </div>
  );
}

