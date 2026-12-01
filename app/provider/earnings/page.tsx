
'use client';

import { useEffect, useState } from 'react';
import {
  Wallet,
  CalendarCheck,
  CheckCircle,
  Clock,
  RefreshCw,
} from 'lucide-react';

export default function ProviderEarnings() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadEarnings() {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/provider/earnings');
      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || 'Could not load earnings');
      }

      setData(result);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEarnings();
  }, []);

  const money = (amount: number) =>
    '৳' + Number(amount || 0).toLocaleString('en-BD', {
      maximumFractionDigits: 2,
    });

  if (loading) {
    return <main className="container py-16">Loading earnings...</main>;
  }

  if (error) {
    return (
      <main className="container py-16">
        <p className="text-red-600">{error}</p>
        <button onClick={loadEarnings} className="btn btn-primary mt-4">
          Try Again
        </button>
      </main>
    );
  }

  const cards = [
    {
      title: 'Total Bookings',
      value: data.totalBookings,
      icon: CalendarCheck,
    },
    {
      title: 'Completed Bookings',
      value: data.completedBookings,
      icon: CheckCircle,
    },
    {
      title: 'Completed Booking Value',
      value: money(data.totalRevenue),
      icon: Wallet,
    },
    {
      title: 'Confirmed Bookings',
      value: data.confirmedBookings,
      icon: Clock,
    },
    {
      title: 'Paid Payments',
      value: money(data.paidAmount),
      icon: CheckCircle,
    },
    {
      title: 'Pending Payments',
      value: money(data.pendingAmount),
      icon: Clock,
    },
  ];

  return (
    <main className="container py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#34785b]">
            PROVIDER PANEL
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
            Earnings Dashboard
          </h1>
          <p className="muted mt-2">
            Track your bookings, completed booking value and payments.
          </p>
        </div>

        <button
          onClick={loadEarnings}
          className="btn btn-primary flex items-center gap-2"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.title} className="card p-6">
              <div className="flex items-center justify-between">
                <p className="muted text-sm">{card.title}</p>
                <Icon size={23} className="text-[#34785b]" />
              </div>

              <h2 className="text-2xl font-extrabold mt-4">
                {card.value}
              </h2>
            </div>
          );
        })}
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-5">
          Listing Booking History
        </h2>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="p-4">Listing</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {data.listingBookings.map((b: any) => (
                <tr key={b.id} className="border-b">
                  <td className="p-4 font-semibold">
                    {b.listing.title}
                  </td>
                  <td className="p-4">{b.customer.name}</td>
                  <td className="p-4">{money(b.totalCost)}</td>
                  <td className="p-4">{b.status}</td>
                </tr>
              ))}

              {data.listingBookings.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center muted">
                    No listing bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold mb-5">
          Event Booking History
        </h2>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="p-4">Package</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {data.eventBookings.map((b: any) => (
                <tr key={b.id} className="border-b">
                  <td className="p-4 font-semibold">
                    {b.package.name}
                  </td>
                  <td className="p-4">{b.customer.name}</td>
                  <td className="p-4">
                    {money(b.package.basePrice)}
                  </td>
                  <td className="p-4">{b.status}</td>
                </tr>
              ))}

              {data.eventBookings.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center muted">
                    No event bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

