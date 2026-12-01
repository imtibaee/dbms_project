
'use client';

import { useState } from 'react';

const allocations = [
  { name: 'Venue', percentage: 20, description: 'Event location and setup' },
  { name: 'Catering', percentage: 35, description: 'Food and refreshments' },
  { name: 'Decoration', percentage: 15, description: 'Stage and event decoration' },
  { name: 'Photography', percentage: 10, description: 'Photo and video coverage' },
  { name: 'Entertainment', percentage: 8, description: 'Music and entertainment' },
  { name: 'Miscellaneous', percentage: 12, description: 'Transport and extra expenses' },
];

const eventTypes = [
  'Wedding',
  'Birthday',
  'Corporate Event',
  'Anniversary',
  'Engagement',
  'Other',
];

export default function BudgetCalculatorPage() {
  const [eventType, setEventType] = useState('Wedding');
  const [guests, setGuests] = useState('100');
  const [budget, setBudget] = useState('100000');
  const [calculated, setCalculated] = useState(false);

  const totalBudget = Math.max(0, Number(budget) || 0);
  const guestCount = Math.max(0, Number(guests) || 0);

  const formatMoney = (amount: number) =>
    `৳${Math.round(amount).toLocaleString('en-BD')}`;

  const perGuest =
    guestCount > 0 ? totalBudget / guestCount : 0;

  return (
    <main className="container py-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-xs font-bold tracking-widest text-[#34785b]">
            SMART EVENT PLANNER
          </p>

          <h1 className="text-3xl sm:text-4xl font-extrabold mt-3">
            Event Budget Calculator
          </h1>

          <p className="muted mt-3">
            Plan your event expenses and manage your budget easily.
          </p>
        </div>

        <div className="card p-5 sm:p-8">
          <h2 className="text-xl font-extrabold mb-6">
            Enter Event Details
          </h2>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold mb-2">
                Event Type
              </label>

              <select
                className="input w-full"
                value={eventType}
                onChange={(e) => {
                  setEventType(e.target.value);
                  setCalculated(false);
                }}
              >
                {eventTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">
                Number of Guests
              </label>

              <input
                className="input w-full"
                type="number"
                min="1"
                placeholder="Enter guest count"
                value={guests}
                onChange={(e) => {
                  setGuests(e.target.value);
                  setCalculated(false);
                }}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-bold mb-2">
                Total Budget (BDT ৳)
              </label>

              <input
                className="input w-full"
                type="number"
                min="1"
                placeholder="Enter your total budget"
                value={budget}
                onChange={(e) => {
                  setBudget(e.target.value);
                  setCalculated(false);
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary w-full mt-6"
            onClick={() => setCalculated(true)}
            disabled={guestCount <= 0 || totalBudget <= 0}
          >
            Calculate My Event Budget
          </button>
        </div>

        {calculated && (
          <div className="mt-8 space-y-6">
            <div className="card p-5 sm:p-7">
              <p className="text-xs font-bold tracking-widest text-[#34785b]">
                YOUR EVENT SUMMARY
              </p>

              <h2 className="text-2xl font-extrabold mt-2">
                {eventType}
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6">
                <div>
                  <p className="text-xs muted">Total Budget</p>
                  <p className="text-xl font-extrabold mt-1">
                    {formatMoney(totalBudget)}
                  </p>
                </div>

                <div>
                  <p className="text-xs muted">Total Guests</p>
                  <p className="text-xl font-extrabold mt-1">
                    {guestCount.toLocaleString('en-BD')}
                  </p>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs muted">Budget Per Guest</p>
                  <p className="text-xl font-extrabold mt-1">
                    {formatMoney(perGuest)}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-5 sm:p-7">
              <h2 className="text-xl font-extrabold mb-5">
                Recommended Budget Breakdown
              </h2>

              <div className="space-y-5">
                {allocations.map((item) => {
                  const amount =
                    totalBudget * item.percentage / 100;

                  return (
                    <div key={item.name}>
                      <div className="flex justify-between items-start gap-3 mb-2">
                        <div>
                          <p className="font-bold text-sm">
                            {item.name}
                          </p>
                          <p className="text-xs muted">
                            {item.description}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-extrabold text-sm">
                            {formatMoney(amount)}
                          </p>
                          <p className="text-xs muted">
                            {item.percentage}%
                          </p>
                        </div>
                      </div>

                      <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#34785b]"
                          style={{
                            width: `${item.percentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t mt-6 pt-5 flex justify-between gap-3">
                <span className="font-bold">
                  Total Allocated Budget
                </span>

                <span className="font-extrabold text-[#34785b]">
                  {formatMoney(
                    allocations.reduce(
                      (sum, item) =>
                        sum + totalBudget * item.percentage / 100,
                      0
                    )
                  )}
                </span>
              </div>
            </div>

            <div className="card p-5">
              <h3 className="font-extrabold mb-2">
                Budget Planning Advice
              </h3>

              {perGuest < 500 ? (
                <p className="text-sm muted">
                  Your budget per guest is quite limited. Consider a
                  smaller venue and a simpler menu.
                </p>
              ) : perGuest < 1500 ? (
                <p className="text-sm muted">
                  A moderate event plan may be possible. Compare
                  providers and prioritize essential services.
                </p>
              ) : (
                <p className="text-sm muted">
                  Your per-guest budget provides more flexibility.
                  Compare packages before making bookings.
                </p>
              )}

              <p className="text-xs muted mt-3">
                Note: These are estimated allocations, not actual
                provider quotations. Real costs depend on location,
                guest requirements and selected services.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

