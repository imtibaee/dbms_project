
'use client';

type AvailabilityItem = {
  date: string;
  isAvailable: boolean;
  note: string | null;
};

export default function AvailabilityCalendar({
  items,
}: {
  items: AvailabilityItem[];
}) {
  const sortedItems = [...items].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <section className="card p-6 mt-8">
      <h2 className="text-xl font-extrabold">
        Availability Calendar
      </h2>

      <div className="flex gap-4 mt-4 text-sm">
        <span className="text-green-700 font-semibold">
          ● Available
        </span>
        <span className="text-red-600 font-semibold">
          ● Unavailable
        </span>
      </div>

      {sortedItems.length === 0 ? (
        <p className="muted mt-5">
          No availability dates have been added yet.
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3 mt-5">
          {sortedItems.map((item) => (
            <div
              key={item.date}
              className={`border rounded-xl p-4 ${
                item.isAvailable
                  ? 'border-green-300 bg-green-50'
                  : 'border-red-300 bg-red-50'
              }`}
            >
              <p className="font-bold">
                {new Date(
                  `${item.date}T00:00:00`
                ).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>

              <p
                className={`text-sm font-semibold mt-1 ${
                  item.isAvailable
                    ? 'text-green-700'
                    : 'text-red-600'
                }`}
              >
                {item.isAvailable
                  ? 'Available'
                  : 'Unavailable'}
              </p>

              {item.note && (
                <p className="text-sm mt-2">
                  {item.note}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

