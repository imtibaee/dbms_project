
'use client';

import { useEffect, useState } from 'react';

export default function PackagesPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [dates, setDates] = useState<Record<number, string>>({});
  const [messages, setMessages] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/packages')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setPackages(data);
      })
      .finally(() => setLoading(false));
  }, []);

  async function bookPackage(packageId: number) {
    if (!dates[packageId]) {
      setMessages(p => ({
        ...p,
        [packageId]: 'Please select your event date.',
      }));
      return;
    }

    setSubmitting(packageId);

    try {
      const res = await fetch('/api/event-bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId,
          eventDate: dates[packageId],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessages(p => ({
          ...p,
          [packageId]: data.error || 'Booking failed.',
        }));
        return;
      }

      setMessages(p => ({
        ...p,
        [packageId]: 'Booking request sent successfully!',
      }));
    } catch {
      setMessages(p => ({
        ...p,
        [packageId]: 'Network error. Please try again.',
      }));
    } finally {
      setSubmitting(null);
    }
  }

  const today = new Date().toLocaleDateString('en-CA');

  return (
    <main className="container py-12">
      <h1 className="text-3xl font-extrabold">Event Packages</h1>

      <p className="muted mt-2">
        Find the perfect package for your special event.
      </p>

      {loading ? (
        <p className="mt-8">Loading packages...</p>
      ) : packages.length === 0 ? (
        <p className="mt-8">No event packages available yet.</p>
      ) : (
        <div className="grid gap-5 mt-8 md:grid-cols-2">
          {packages.map(item => (
            <div className="card p-6" key={item.id}>
              <h2 className="text-xl font-bold">{item.name}</h2>

              <p className="muted mt-3">{item.details}</p>

              <p className="text-2xl font-extrabold mt-5">
                ৳ {Number(item.basePrice).toLocaleString('en-BD')}
              </p>

              <p className="muted text-sm mt-2">
                Provider: {item.provider?.name}
              </p>

              <div className="mt-5 grid gap-3">
                <label className="text-sm font-semibold">
                  Select Event Date

                  <input
                    className="input mt-2"
                    type="date"
                    min={today}
                    value={dates[item.id] || ''}
                    onChange={e =>
                      setDates(p => ({
                        ...p,
                        [item.id]: e.target.value,
                      }))
                    }
                  />
                </label>

                <button
                  className="btn btn-primary"
                  disabled={submitting !== null}
                  onClick={() => bookPackage(item.id)}
                >
                  {submitting === item.id
                    ? 'Sending Request...'
                    : 'Book Now'}
                </button>

                {messages[item.id] && (
                  <p className="text-sm font-semibold">
                    {messages[item.id]}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

