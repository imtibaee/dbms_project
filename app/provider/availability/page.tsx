
'use client';

import { useEffect, useState } from 'react';

type Listing = {
  id: number;
  title: string;
};

type Availability = {
  id: number;
  listingId: number;
  date: string;
  isAvailable: boolean;
  note: string | null;
  listing: Listing;
};

export default function AvailabilityPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [records, setRecords] = useState<Availability[]>([]);
  const [listingId, setListingId] = useState('');
  const [date, setDate] = useState('');
  const [isAvailable, setIsAvailable] = useState('true');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    try {
      const res = await fetch('/api/availability');
      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Could not load calendar');
        return;
      }

      setListings(data.listings || []);
      setRecords(data.availability || []);
    } catch {
      setMessage('Failed to load availability');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function saveAvailability(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');

    if (!listingId || !date) {
      setMessage('Please select a listing and date');
      return;
    }

    setSaving(true);

    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId: Number(listingId),
          date,
          isAvailable: isAvailable === 'true',
          note,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Could not save availability');
        return;
      }

      setMessage('Availability saved successfully!');
      setNote('');
      await loadData();
    } catch {
      setMessage('Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={{
      maxWidth: 950,
      margin: '30px auto',
      padding: 20,
      color: '#222',
    }}>
      <h1 style={{ fontSize: 30, fontWeight: 700 }}>
        Availability Calendar
      </h1>

      <p style={{ color: '#666', marginBottom: 25 }}>
        Manage available and unavailable dates for your listings.
      </p>

      <section style={{
        padding: 22,
        border: '1px solid #ddd',
        borderRadius: 12,
        marginBottom: 30,
      }}>
        <h2 style={{ fontSize: 21, fontWeight: 600, marginBottom: 18 }}>
          Set Listing Availability
        </h2>

        <form onSubmit={saveAvailability}>
          <label style={{ display: 'block', marginBottom: 7 }}>
            Select Listing
          </label>

          <select
            value={listingId}
            onChange={(e) => setListingId(e.target.value)}
            required
            style={{
              width: '100%',
              padding: 12,
              marginBottom: 16,
              border: '1px solid #ccc',
              borderRadius: 7,
            }}
          >
            <option value="">Choose a listing</option>
            {listings.map((listing) => (
              <option key={listing.id} value={listing.id}>
                {listing.title}
              </option>
            ))}
          </select>

          <label style={{ display: 'block', marginBottom: 7 }}>
            Select Date
          </label>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            style={{
              width: '100%',
              padding: 12,
              marginBottom: 16,
              border: '1px solid #ccc',
              borderRadius: 7,
            }}
          />

          <label style={{ display: 'block', marginBottom: 7 }}>
            Availability Status
          </label>

          <select
            value={isAvailable}
            onChange={(e) => setIsAvailable(e.target.value)}
            style={{
              width: '100%',
              padding: 12,
              marginBottom: 16,
              border: '1px solid #ccc',
              borderRadius: 7,
            }}
          >
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>

          <label style={{ display: 'block', marginBottom: 7 }}>
            Note (Optional)
          </label>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={255}
            placeholder="Example: Fully booked"
            style={{
              width: '100%',
              padding: 12,
              marginBottom: 18,
              border: '1px solid #ccc',
              borderRadius: 7,
            }}
          />

          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '12px 22px',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: 7,
              cursor: 'pointer',
            }}
          >
            {saving ? 'Saving...' : 'Save Availability'}
          </button>
        </form>

        {message && (
          <p style={{ marginTop: 15, fontWeight: 600 }}>
            {message}
          </p>
        )}
      </section>

      <section>
        <h2 style={{ fontSize: 21, fontWeight: 600, marginBottom: 15 }}>
          Saved Availability
        </h2>

        {loading ? (
          <p>Loading calendar...</p>
        ) : records.length === 0 ? (
          <p>No availability records yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
            }}>
              <thead>
                <tr style={{ background: '#f3f4f6' }}>
                  <th style={{ padding: 12, textAlign: 'left' }}>Listing</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Date</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Status</th>
                  <th style={{ padding: 12, textAlign: 'left' }}>Note</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td style={{ padding: 12, borderBottom: '1px solid #ddd' }}>
                      {record.listing.title}
                    </td>
                    <td style={{ padding: 12, borderBottom: '1px solid #ddd' }}>
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td style={{
                      padding: 12,
                      borderBottom: '1px solid #ddd',
                      color: record.isAvailable ? 'green' : 'red',
                      fontWeight: 600,
                    }}>
                      {record.isAvailable ? 'Available' : 'Unavailable'}
                    </td>
                    <td style={{ padding: 12, borderBottom: '1px solid #ddd' }}>
                      {record.note || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

