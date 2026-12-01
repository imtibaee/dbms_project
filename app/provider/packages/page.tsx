
'use client';

import { useEffect, useState } from 'react';

export default function ProviderPackages() {
  const [packages, setPackages] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [details, setDetails] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadPackages() {
    const res = await fetch('/api/packages');
    const data = await res.json();
    if (res.ok) setPackages(data);
  }

  useEffect(() => {
    loadPackages();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, details, basePrice }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Package তৈরি হয়নি');
        return;
      }

      setName('');
      setDetails('');
      setBasePrice('');
      setMessage('Package সফলভাবে তৈরি হয়েছে!');
      await loadPackages();
    } catch {
      setMessage('Network error হয়েছে।');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container max-w-4xl py-12">
      <h1 className="text-3xl font-extrabold">My Event Packages</h1>
      <p className="muted mt-2">Create and manage your event packages.</p>

      <form onSubmit={submit} className="card grid gap-4 p-6 mt-7">
        <h2 className="text-xl font-bold">Create New Package</h2>

        <input
          className="input"
          placeholder="Package name (e.g. Wedding Package)"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />

        <textarea
          className="input min-h-28"
          placeholder="Package details"
          value={details}
          onChange={e => setDetails(e.target.value)}
          required
        />

        <input
          className="input"
          type="number"
          min="1"
          placeholder="Price (BDT)"
          value={basePrice}
          onChange={e => setBasePrice(e.target.value)}
          required
        />

        <button className="btn btn-primary" disabled={loading}>
          {loading ? 'Please wait...' : 'Create Package'}
        </button>

        {message && <p>{message}</p>}
      </form>

      <section className="mt-10 grid gap-4">
        <h2 className="text-xl font-bold">Your Packages</h2>

        {packages.map(item => (
          <div className="card p-5" key={item.id}>
            <h3 className="font-bold text-lg">{item.name}</h3>
            <p className="muted mt-2">{item.details}</p>
            <p className="font-bold mt-3">
              ৳ {Number(item.basePrice).toLocaleString('en-BD')}
            </p>
            <p className="text-sm muted mt-1">
              Provider: {item.provider?.name}
            </p>
          </div>
        ))}

        {packages.length === 0 && (
          <p className="muted">No packages created yet.</p>
        )}
      </section>
    </main>
  );
}

