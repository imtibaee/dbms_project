
'use client';

import { useState } from 'react';

export default function BookingForm({
  id,
  price,
}: {
  id: number;
  price: number;
}) {
  const [start, S] = useState('');
  const [end, E] = useState('');
  const [msg, M] = useState('');
  const [loading, L] = useState(false);

  async function book() {
    M('');

    if (!start || !end) {
      M('Start Date এবং End Date নির্বাচন করুন।');
      return;
    }

    if (end < start) {
      M('End Date, Start Date-এর আগে হতে পারবে না।');
      return;
    }

    L(true);
    M('Sending request...');

    try {
      const r = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId: id,
          startDate: `${start}T00:00:00.000Z`,
          endDate: `${end}T00:00:00.000Z`,
        }),
      });

      const d = await r.json();

      M(
        r.ok
          ? 'Booking request sent! Check your dashboard.'
          : d.error || 'Could not book.'
      );
    } catch {
      M('Something went wrong. Please try again.');
    } finally {
      L(false);
    }
  }

  return (
    <div className="card p-7 sticky top-28">
      <p className="text-sm muted">Starting from</p>

      <p className="text-3xl font-extrabold text-[#34785b] mt-1">
        ৳{price.toLocaleString('en-BD')}
        <small className="text-sm muted"> / day</small>
      </p>

      <div className="grid gap-4 mt-7">
        <label className="text-sm font-semibold">
          Start date
          <input
            type="date"
            className="input mt-2"
            value={start}
            onChange={(e) => S(e.target.value)}
            min={new Date().toISOString().slice(0, 10)}
          />
        </label>

        <label className="text-sm font-semibold">
          End date
          <input
            type="date"
            className="input mt-2"
            value={end}
            onChange={(e) => E(e.target.value)}
            min={start || new Date().toISOString().slice(0, 10)}
          />
        </label>

        <button
          onClick={book}
          disabled={!start || !end || loading}
          className="btn btn-primary w-full"
        >
          {loading ? 'Sending...' : 'Request booking'}
        </button>

        {msg && (
          <p className="text-sm text-[#34785b]">
            {msg}
          </p>
        )}
      </div>

      <p className="text-xs muted mt-5">
        Your request will be reviewed by the provider.
        No online payment is taken in this demo.
      </p>
    </div>
  );
}

