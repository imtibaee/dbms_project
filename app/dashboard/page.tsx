
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import BookingActions from './booking-actions';
import AdminDashboard from './admin-dashboard';
import PaymentForm from './payment-form';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const user = await currentUser();

  if (!user) redirect('/login');

  if (user.role === 'ADMIN') {
    return <AdminDashboard name={user.name} />;
  }

  const [bookings, eventBookings, listings] = await Promise.all([
    prisma.booking.findMany({
      where:
        user.role === 'PROVIDER'
          ? { listing: { providerId: user.id } }
          : { customerId: user.id },
      include: {
        listing: true,
        customer: { select: { name: true } },
        payments: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),

    prisma.eventBooking.findMany({
      where:
        user.role === 'PROVIDER'
          ? { package: { providerId: user.id } }
          : { customerId: user.id },
      include: {
        package: true,
        customer: { select: { name: true } },
        payments: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { eventDate: 'desc' },
      take: 20,
    }),

    prisma.listing.findMany({
      where:
        user.role === 'CUSTOMER'
          ? { status: 'ACTIVE' }
          : { providerId: user.id },
      include: { category: true },
      take: 10,
    }),
  ]);

  const allCustomerPayments =
    user.role === 'CUSTOMER'
      ? [
          ...bookings.flatMap((b) => b.payments),
          ...eventBookings.flatMap((b) => b.payments),
        ]
      : [];

  const totalPaid = allCustomerPayments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalPending = allCustomerPayments
    .filter((p) => p.status === 'PENDING')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalRefunded = allCustomerPayments
    .filter((p) => p.status === 'REFUNDED')
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalBookingValue =
    bookings.reduce((sum, b) => sum + Number(b.totalCost), 0) +
    eventBookings.reduce(
      (sum, b) => sum + Number(b.package.basePrice),
      0
    );

  function calculateBalance(
    total: number,
    payments: { amount: unknown; status: string }[]
  ) {
    const paid = payments
      .filter((p) => p.status === 'PAID')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const pending = payments
      .filter((p) => p.status === 'PENDING')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const refunded = payments
      .filter((p) => p.status === 'REFUNDED')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    return Math.max(0, total - paid - pending + refunded);
  }

  const remainingBalance =
    bookings.reduce(
      (sum, b) =>
        sum +
        calculateBalance(Number(b.totalCost), b.payments),
      0
    ) +
    eventBookings.reduce(
      (sum, b) =>
        sum +
        calculateBalance(Number(b.package.basePrice), b.payments),
      0
    );

  return (
    <main className="container py-12">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#34785b]">
            YOUR WORKSPACE
          </p>

          <h1 className="text-3xl font-extrabold mt-2">
            Hello, {user.name.split(' ')[0]} 👋
          </h1>

          <p className="muted mt-1">
            {user.role.toLowerCase()} dashboard
          </p>
        </div>

        {user.role === 'PROVIDER' && (
          <Link href="/provider/new" className="btn btn-primary">
            + Add a listing
          </Link>
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mt-9">
        {[
          {
            label: 'Listing Bookings',
            value: bookings.length,
          },
          {
            label: 'Event Bookings',
            value: eventBookings.length,
          },
          {
            label: 'My listings',
            value: listings.length,
          },
        ].map((x) => (
          <div className="card p-6" key={x.label}>
            <p className="text-sm muted">{x.label}</p>
            <p className="text-2xl font-extrabold mt-2">
              {x.value}
            </p>
          </div>
        ))}
      </div>

      {user.role === 'CUSTOMER' && (
        <section className="mt-8">
          <h2 className="text-xl font-extrabold mb-4">
            Payment Summary
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Booking Value', value: totalBookingValue },
              { label: 'Total Paid', value: totalPaid },
              { label: 'Pending Payments', value: totalPending },
              { label: 'Remaining Balance', value: remainingBalance },
            ].map((item) => (
              <div className="card p-5" key={item.label}>
                <p className="text-sm muted">{item.label}</p>
                <p className="text-xl font-extrabold mt-2">
                  ৳{item.value.toLocaleString('en-BD')}
                </p>
              </div>
            ))}
          </div>

          {totalRefunded > 0 && (
            <p className="text-sm text-red-600 mt-3">
              Total Refunded: ৳
              {totalRefunded.toLocaleString('en-BD')}
            </p>
          )}

          <p className="text-xs muted mt-2">
            Summary includes your 20 most recent listing bookings
            and 20 most recent event bookings. Pending payments
            are deducted from the remaining balance.
          </p>
        </section>
      )}

      <div className="grid lg:grid-cols-2 gap-8 mt-10">
        <section>
          <h2 className="text-xl font-extrabold mb-4">
            Recent Listing Bookings
          </h2>

          <div className="card divide-y">
            {bookings.length ? (
              bookings.map((b) => {
                const paid = b.payments
                  .filter((p) => p.status === 'PAID')
                  .reduce((sum, p) => sum + Number(p.amount), 0);

                const pending = b.payments
                  .filter((p) => p.status === 'PENDING')
                  .reduce((sum, p) => sum + Number(p.amount), 0);

                const balance = calculateBalance(
                  Number(b.totalCost),
                  b.payments
                );

                return (
                  <div
                    key={b.id}
                    className="p-4 flex flex-col sm:flex-row justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <b className="text-sm">{b.listing.title}</b>

                      <p className="text-xs muted mt-1">
                        {b.startDate.toLocaleDateString()} –{' '}
                        {b.endDate.toLocaleDateString()}
                      </p>

                      {user.role !== 'CUSTOMER' && (
                        <p className="text-xs muted">
                          Customer: {b.customer.name}
                        </p>
                      )}

                      {user.role !== 'CUSTOMER' &&
                        b.status === 'PENDING' && (
                          <BookingActions bookingId={b.id} />
                        )}

                      {user.role === 'CUSTOMER' && (
                        <div className="mt-3 space-y-1">
                          <p className="text-xs text-green-700">
                            Paid: ৳{paid.toLocaleString('en-BD')}
                          </p>

                          <p className="text-xs text-amber-700">
                            Payment Pending: ৳
                            {pending.toLocaleString('en-BD')}
                          </p>

                          <p className="text-xs font-bold">
                            Remaining Balance: ৳
                            {balance.toLocaleString('en-BD')}
                          </p>

                          {b.payments.length > 0 && (
                            <div className="mt-3 border-t pt-3">
                              <p className="text-xs font-bold mb-2">
                                Payment History
                              </p>

                              {b.payments.map((payment) => (
                                <div
                                  key={payment.id}
                                  className="text-xs flex flex-wrap justify-between gap-2 py-1"
                                >
                                  <span>
                                    {payment.method} ·{' '}
                                    {payment.createdAt.toLocaleDateString()}
                                  </span>

                                  <span>
                                    ৳
                                    {Number(payment.amount).toLocaleString('en-BD')}
                                    {' · '}
                                    {payment.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {['CONFIRMED', 'COMPLETED'].includes(b.status) &&
                            balance > 0 && (
                              <div className="mt-3">
                                <p className="text-xs font-bold mb-1">
                                  Create Payment Record
                                </p>

                                <PaymentForm
                                  bookingId={b.id}
                                  amount={balance}
                                />
                              </div>
                            )}
                        </div>
                      )}
                    </div>

                    <div className="sm:text-right shrink-0">
                      <b className="text-sm">
                        ৳{Number(b.totalCost).toLocaleString('en-BD')}
                      </b>

                      <p className="text-xs text-[#34785b] mt-1">
                        {b.status}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="p-6 text-sm muted">
                No listing bookings yet.
              </p>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-extrabold mb-4">
            Recent Event Bookings
          </h2>

          <div className="card divide-y">
            {eventBookings.length ? (
              eventBookings.map((b) => {
                const paid = b.payments
                  .filter((p) => p.status === 'PAID')
                  .reduce((sum, p) => sum + Number(p.amount), 0);

                const pending = b.payments
                  .filter((p) => p.status === 'PENDING')
                  .reduce((sum, p) => sum + Number(p.amount), 0);

                const balance = calculateBalance(
                  Number(b.package.basePrice),
                  b.payments
                );

                return (
                  <div
                    key={b.id}
                    className="p-4 flex flex-col sm:flex-row justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <b className="text-sm">{b.package.name}</b>

                      <p className="text-xs muted mt-1">
                        Event Date: {b.eventDate.toLocaleDateString()}
                      </p>

                      {user.role !== 'CUSTOMER' && (
                        <p className="text-xs muted">
                          Customer: {b.customer.name}
                        </p>
                      )}

                      {user.role === 'CUSTOMER' && (
                        <div className="mt-3 space-y-1">
                          <p className="text-xs text-green-700">
                            Paid: ৳{paid.toLocaleString('en-BD')}
                          </p>

                          <p className="text-xs text-amber-700">
                            Payment Pending: ৳
                            {pending.toLocaleString('en-BD')}
                          </p>

                          <p className="text-xs font-bold">
                            Remaining Balance: ৳
                            {balance.toLocaleString('en-BD')}
                          </p>

                          {b.payments.length > 0 && (
                            <div className="mt-3 border-t pt-3">
                              <p className="text-xs font-bold mb-2">
                                Payment History
                              </p>

                              {b.payments.map((payment) => (
                                <div
                                  key={payment.id}
                                  className="text-xs flex flex-wrap justify-between gap-2 py-1"
                                >
                                  <span>
                                    {payment.method} ·{' '}
                                    {payment.createdAt.toLocaleDateString()}
                                  </span>

                                  <span>
                                    ৳
                                    {Number(payment.amount).toLocaleString('en-BD')}
                                    {' · '}
                                    {payment.status}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {['CONFIRMED', 'COMPLETED'].includes(b.status) &&
                            balance > 0 && (
                              <div className="mt-3">
                                <p className="text-xs font-bold mb-1">
                                  Create Event Payment Record
                                </p>

                                <PaymentForm
                                  eventBookingId={b.id}
                                  amount={balance}
                                />
                              </div>
                            )}
                        </div>
                      )}
                    </div>

                    <div className="sm:text-right shrink-0">
                      <b className="text-sm">
                        ৳
                        {Number(b.package.basePrice).toLocaleString('en-BD')}
                      </b>

                      <p className="text-xs text-[#34785b] mt-1">
                        {b.status}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="p-6 text-sm muted">
                No event bookings yet.
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold mb-4">
          {user.role === 'CUSTOMER'
            ? 'Explore listings'
            : 'Your listings'}
        </h2>

        <div className="card divide-y">
          {listings.length ? (
            listings.map((x) => (
              <div
                key={x.id}
                className="p-4 flex justify-between gap-3"
              >
                <div className="min-w-0">
                  <b className="text-sm">{x.title}</b>

                  <p className="text-xs muted mt-1">
                    {x.category.name} · {x.location}
                  </p>
                </div>

                <b className="text-sm text-[#34785b] shrink-0">
                  ৳{Number(x.pricePerDay).toLocaleString('en-BD')}
                </b>
              </div>
            ))
          ) : (
            <div className="p-6">
              <p className="text-sm muted">
                No listings yet.
              </p>

              {user.role === 'PROVIDER' && (
                <Link
                  href="/provider/new"
                  className="text-sm font-bold text-[#34785b]"
                >
                  Add your first listing →
                </Link>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
