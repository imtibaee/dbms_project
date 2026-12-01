
'use client';

import { useState } from 'react';

function createRequestId() {
  return crypto.randomUUID();
}

export default function PaymentForm({
  bookingId,
  eventBookingId,
  amount,
}: {
  bookingId?: number;
  eventBookingId?: number;
  amount: number;
}) {
  const [method, setMethod] = useState('BKASH');
  const [transactionRef, setTransactionRef] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [requestId, setRequestId] = useState(createRequestId);

  async function submitPayment() {
    if (loading || completed) return;

    if (
      (bookingId === undefined && eventBookingId === undefined) ||
      (bookingId !== undefined && eventBookingId !== undefined)
    ) {
      setMessage('Invalid booking information.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...(bookingId !== undefined ? { bookingId } : {}),
          ...(eventBookingId !== undefined ? { eventBookingId } : {}),
          amount,
          method,
          transactionRef,
          requestId,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || 'Payment request failed.');
        return;
      }

      setCompleted(true);
      setMessage(
        'Payment record created successfully! Status: PENDING'
      );
    } catch {
      setMessage('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function startNewPayment() {
    setRequestId(createRequestId());
    setTransactionRef('');
    setMessage('');
    setCompleted(false);
  }

  return (
    <div className="mt-3">
      <select
        className="input text-sm mb-2"
        value={method}
        onChange={(e) => setMethod(e.target.value)}
        disabled={loading || completed}
      >
        <option value="BKASH">bKash</option>
        <option value="NAGAD">Nagad</option>
        <option value="CARD">Card</option>
        <option value="CASH">Cash</option>
      </select>

      <input
        className="input text-sm mb-2"
        placeholder="Transaction Reference (optional)"
        value={transactionRef}
        onChange={(e) => setTransactionRef(e.target.value)}
        disabled={loading || completed}
      />

      {!completed ? (
        <button
          type="button"
          className="btn btn-primary text-sm"
          onClick={submitPayment}
          disabled={loading}
        >
          {loading ? 'Please wait...' : 'Create Payment Record'}
        </button>
      ) : (
        <button
          type="button"
          className="btn btn-primary text-sm"
          onClick={startNewPayment}
        >
          New Payment
        </button>
      )}

      {message && (
        <p className="text-xs mt-2 text-[#34785b]">
          {message}
        </p>
      )}
    </div>
  );
}
