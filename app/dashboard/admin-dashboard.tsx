
'use client';

import { useEffect, useState } from 'react';

type Stats = {
  totalUsers: number;
  totalCustomers: number;
  totalProviders: number;
  totalListings: number;
  totalBookings: number;
  pendingBookings: number;
  totalPayments: number;
  pendingPayments: number;
  paidPayments: number;
  totalRevenue: number;
};

type User = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'ADMIN' | 'PROVIDER' | 'CUSTOMER';
  address: string | null;
  createdAt: string;
};

type Payment = {
  id: number;
  amount: string | number;
  method: string;
  status: string;
  transactionRef: string | null;
  createdAt: string;
  booking?: {
    id: number;
    customer: { name: string; email: string };
    listing: { title: string };
  } | null;
  eventBooking?: {
    id: number;
    customer: { name: string; email: string };
    package: { name: string };
  } | null;
};

export default function AdminDashboard({ name }: { name: string }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [userError, setUserError] = useState('');
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function loadPayments() {
    setLoadingPayments(true);
    setPaymentError('');

    try {
      const res = await fetch('/api/payments');
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Could not load payments');

      setPayments(data);
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : 'Could not load payments'
      );
    } finally {
      setLoadingPayments(false);
    }
  }

  async function loadUsers() {
    setLoadingUsers(true);
    setUserError('');

    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Could not load users');

      setUsers(data);
    } catch (err) {
      setUserError(
        err instanceof Error ? err.message : 'Could not load users'
      );
    } finally {
      setLoadingUsers(false);
    }
  }

  async function updatePayment(id: number, status: 'PAID' | 'REFUNDED') {
    const confirmed = window.confirm(
      `Are you sure you want to mark this payment as ${status}?`
    );

    if (!confirmed) return;

    setUpdatingId(id);
    setPaymentError('');

    try {
      const res = await fetch(`/api/payments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Could not update payment');

      await loadPayments();

      const statsRes = await fetch('/api/admin/stats');
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : 'Could not update payment'
      );
    } finally {
      setUpdatingId(null);
    }
  }

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await fetch('/api/admin/stats');
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || 'Could not load stats');

        setStats(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Could not load dashboard'
        );
      }
    }

    loadDashboard();
    loadPayments();
    loadUsers();
  }, []);

  if (error) {
    return (
      <main className="container py-12">
        <p className="text-red-600">{error}</p>
      </main>
    );
  }

  if (!stats) {
    return (
      <main className="container py-12">
        <p className="muted">Loading Admin Dashboard...</p>
      </main>
    );
  }

  const cards = [
    { label: 'Total Users', value: stats.totalUsers, icon: '👥' },
    { label: 'Customers', value: stats.totalCustomers, icon: '🧑' },
    { label: 'Providers', value: stats.totalProviders, icon: '🏢' },
    { label: 'Total Listings', value: stats.totalListings, icon: '📦' },
    { label: 'Total Bookings', value: stats.totalBookings, icon: '📅' },
    { label: 'Pending Bookings', value: stats.pendingBookings, icon: '⏳' },
    { label: 'Total Payments', value: stats.totalPayments, icon: '💳' },
    { label: 'Pending Payments', value: stats.pendingPayments, icon: '🕒' },
    { label: 'Paid Payments', value: stats.paidPayments, icon: '✅' },
  ];

  return (
    <main className="container py-12">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#34785b]">
            EVENTORA ADMIN
          </p>
          <h1 className="text-3xl font-extrabold mt-2">
            Welcome, {name.split(' ')[0]} 👋
          </h1>
          <p className="muted mt-1">
            Manage your Event Consultant & Rental System
          </p>
        </div>
        <span className="btn btn-primary">ADMIN</span>
      </div>

      <section className="mt-9">
        <h2 className="text-xl font-extrabold mb-4">System Overview</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => (
            <div className="card p-6" key={card.label}>
              <p className="text-sm muted">
                {card.icon} {card.label}
              </p>
              <p className="text-3xl font-extrabold mt-3">
                {card.value.toLocaleString('en-BD')}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6 mt-6">
        <p className="text-sm muted">Total Paid Revenue</p>
        <h2 className="text-4xl font-extrabold mt-2 text-[#34785b]">
          ৳{stats.totalRevenue.toLocaleString('en-BD')}
        </h2>
        <p className="text-xs muted mt-2">
          Calculated from payments marked as PAID
        </p>
      </section>

      <section className="mt-9">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold">User Management</h2>
            <p className="muted text-sm mt-1">
              All registered customers, providers and admins
            </p>
          </div>
          <button className="btn" onClick={loadUsers}>
            Refresh Users
          </button>
        </div>

        {userError && <p className="text-red-600 mb-3">{userError}</p>}

        {loadingUsers ? (
          <div className="card p-6 muted">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="card p-6 muted">No users found.</div>
        ) : (
          <div className="card p-4 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b">
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr className="border-b" key={user.id}>
                    <td className="p-3">{user.id}</td>
                    <td className="p-3 font-semibold">{user.name.trim()}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">{user.phone || '—'}</td>
                    <td className="p-3">
                      <span className="font-semibold">{user.role}</span>
                    </td>
                    <td className="p-3">
                      {new Date(user.createdAt).toLocaleDateString('en-GB')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-9">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div>
            <h2 className="text-xl font-extrabold">Payment Management</h2>
            <p className="muted text-sm mt-1">
              View and manage customer payments
            </p>
          </div>
          <button className="btn" onClick={loadPayments}>
            Refresh Payments
          </button>
        </div>

        {paymentError && (
          <p className="text-red-600 text-sm mb-3">{paymentError}</p>
        )}

        {loadingPayments ? (
          <div className="card p-6 muted">Loading payments...</div>
        ) : payments.length === 0 ? (
          <div className="card p-6 muted">No payments found.</div>
        ) : (
          <div className="grid gap-4">
            {payments.map((payment) => {
              const customer =
                payment.booking?.customer ||
                payment.eventBooking?.customer;

              const itemName =
                payment.booking?.listing.title ||
                payment.eventBooking?.package.name ||
                'Event Booking';

              return (
                <div className="card p-5" key={payment.id}>
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <p className="font-bold">
                        Payment #{payment.id} — {itemName}
                      </p>
                      <p className="text-sm muted mt-1">
                        Customer: {customer?.name || 'Unknown'}
                      </p>
                      <p className="text-xs muted">
                        {customer?.email || ''}
                      </p>
                    </div>
                    <span className="text-sm font-bold">
                      {payment.status}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 mt-4 text-sm">
                    <p>
                      Amount: <strong>
                        ৳{Number(payment.amount).toLocaleString('en-BD')}
                      </strong>
                    </p>
                    <p>Method: <strong>{payment.method}</strong></p>
                    <p>
                      Transaction: {payment.transactionRef || 'Not provided'}
                    </p>
                    <p>
                      Date: {new Date(payment.createdAt).toLocaleDateString('en-GB')}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-4">
                    {payment.status === 'PENDING' && (
                      <button
                        className="btn btn-primary"
                        disabled={updatingId === payment.id}
                        onClick={() => updatePayment(payment.id, 'PAID')}
                      >
                        {updatingId === payment.id ? 'Please wait...' : 'Mark as Paid'}
                      </button>
                    )}

                    {payment.status === 'PAID' && (
                      <button
                        className="btn"
                        disabled={updatingId === payment.id}
                        onClick={() => updatePayment(payment.id, 'REFUNDED')}
                      >
                        {updatingId === payment.id ? 'Please wait...' : 'Mark as Refunded'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-3 mt-6">
        <a href="/explore" className="btn">Explore Listings</a>
        <a href="/dashboard" className="btn">Refresh Dashboard</a>
      </div>
    </main>
  );
}


