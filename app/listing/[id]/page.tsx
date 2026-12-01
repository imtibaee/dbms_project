
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import BookingForm from './booking-form';
import AvailabilityCalendar from './availability-calendar';

export default async function ListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const item = await prisma.listing.findUnique({
    where: { id: Number(id) },
    include: {
      category: true,
      provider: {
        select: { name: true },
      },
      reviews: {
        include: {
          customer: {
            select: { name: true },
          },
        },
      },
    },
  });

  if (!item) notFound();

  const availability = await prisma.listingAvailability.findMany({
    where: {
      listingId: item.id,
    },
    select: {
      date: true,
      isAvailable: true,
      note: true,
    },
    orderBy: {
      date: 'asc',
    },
  });

  const calendarItems = availability.map((item) => ({
    date: item.date.toISOString().slice(0, 10),
    isAvailable: item.isAvailable,
    note: item.note,
  }));

  return (
    <main className="container py-12">
      <div className="grid lg:grid-cols-[1.2fr_.8fr] gap-8">
        <div>
          <div className="h-[380px] rounded-3xl bg-[#edf3eb] overflow-hidden">
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <span className="pill inline-block mt-7">
            {item.category.name}
          </span>

          <h1 className="text-4xl font-extrabold mt-3">
            {item.title}
          </h1>

          <p className="muted mt-2">
            {item.location} · Provided by {item.provider.name}
          </p>

          <p className="leading-7 mt-6">
            {item.description}
          </p>

          <AvailabilityCalendar items={calendarItems} />

          <h2 className="text-xl font-extrabold mt-10">
            Customer reviews
          </h2>

          {item.reviews.map((r) => (
            <div key={r.id} className="border-b py-4">
              <b>{r.customer.name}</b>
              <p className="text-sm text-amber-600">
                {'★'.repeat(r.rating)}
              </p>
              <p className="text-sm muted">
                {r.comment}
              </p>
            </div>
          ))}
        </div>

        <aside>
          <BookingForm
            id={item.id}
            price={Number(item.pricePerDay)}
          />
        </aside>
      </div>
    </main>
  );
}
