
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Search, Heart, SlidersHorizontal } from 'lucide-react';

export default function Listings() {
  const [items, I] = useState<any[]>([]);
  const [q, Q] = useState('');
  const [category, C] = useState('');
  const [location, Loc] = useState('');
  const [minPrice, Min] = useState('');
  const [maxPrice, Max] = useState('');
  const [loading, L] = useState(true);
  const [message, M] = useState('');
  const [adding, A] = useState<number | null>(null);
  const [saved, S] = useState<number[]>([]);

  async function load() {
    L(true);
    M('');

    try {
      const r = await fetch('/api/listings?q=' + encodeURIComponent(q));
      const data = await r.json();
      I(Array.isArray(data) ? data : []);
    } catch {
      I([]);
      M('Could not load listings.');
    } finally {
      L(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addToWishlist(listingId: number) {
    A(listingId);
    M('');

    try {
      const r = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId }),
      });

      const data = await r.json();

      if (!r.ok) {
        M(data.error || 'Could not add to wishlist.');
        return;
      }

      S((previous) => [...new Set([...previous, listingId])]);
      M('Added to your wishlist ❤️');
    } catch {
      M('Something went wrong.');
    } finally {
      A(null);
    }
  }

  const categories = Array.from(
    new Set(items.map((x) => x.category?.name).filter(Boolean))
  );

  const locations = Array.from(
    new Set(items.map((x) => x.location).filter(Boolean))
  );

  const filteredItems = items.filter((x) => {
    const price = Number(x.pricePerDay);

    return (
      (!category || x.category?.name === category) &&
      (!location || x.location === location) &&
      (!minPrice || price >= Number(minPrice)) &&
      (!maxPrice || price <= Number(maxPrice))
    );
  });

  function clearFilters() {
    Q('');
    C('');
    Loc('');
    Min('');
    Max('');
    L(true);

    fetch('/api/listings')
      .then((r) => r.json())
      .then((data) => I(Array.isArray(data) ? data : []))
      .catch(() => M('Could not load listings.'))
      .finally(() => L(false));
  }

  return (
    <main className="container py-14">
      <p className="text-xs font-bold tracking-widest text-[#34785b]">
        MARKETPLACE
      </p>

      <h1 className="text-4xl font-extrabold mt-3">
        Explore event rentals
      </h1>

      <p className="muted mt-2">
        Find the right equipment and services for your occasion.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
        className="flex gap-2 max-w-xl mt-8"
      >
        <input
          className="input"
          placeholder="Search decoration, sound, location..."
          value={q}
          onChange={(e) => Q(e.target.value)}
        />

        <button className="btn btn-primary">
          <Search size={17} /> Search
        </button>
      </form>

      <section className="card p-5 mt-6">
        <div className="flex items-center gap-2 font-bold text-lg mb-4">
          <SlidersHorizontal size={20} />
          Filter Listings
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-sm font-semibold block mb-2">
              Category
            </label>
            <select
              className="input w-full"
              value={category}
              onChange={(e) => C(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-2">
              Location
            </label>
            <select
              className="input w-full"
              value={location}
              onChange={(e) => Loc(e.target.value)}
            >
              <option value="">All Locations</option>
              {locations.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold block mb-2">
              Minimum Price (৳)
            </label>
            <input
              className="input w-full"
              type="number"
              min="0"
              placeholder="Minimum"
              value={minPrice}
              onChange={(e) => Min(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-semibold block mb-2">
              Maximum Price (৳)
            </label>
            <input
              className="input w-full"
              type="number"
              min="0"
              placeholder="Maximum"
              value={maxPrice}
              onChange={(e) => Max(e.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="text-sm font-semibold text-[#34785b] mt-4"
        >
          Clear All Filters
        </button>
      </section>

      {message && (
        <p className="mt-5 text-sm font-medium text-[#34785b]">
          {message}
        </p>
      )}

      {loading ? (
        <p className="py-16">Loading listings...</p>
      ) : (
        <>
          <p className="muted text-sm mt-8">
            {filteredItems.length} listings found
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
            {filteredItems.map((x: any) => (
              <div key={x.id} className="card overflow-hidden">
                <Link href={`/listing/${x.id}`}>
                  <div className="h-48 bg-[#edf3eb]">
                    {x.imageUrl && (
                      <img
                        src={x.imageUrl}
                        alt={x.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </Link>

                <div className="p-5">
                  <span className="pill">
                    {x.category?.name || 'Other'}
                  </span>

                  <Link href={`/listing/${x.id}`}>
                    <h2 className="font-bold text-lg mt-3">
                      {x.title}
                    </h2>
                  </Link>

                  <p className="muted text-sm mt-1">
                    {x.location} · by {x.provider?.name}
                  </p>

                  <p className="mt-4 font-bold text-[#34785b]">
                    ৳{Number(x.pricePerDay).toLocaleString('en-BD')} / day
                  </p>

                  <div className="flex gap-2 mt-4">
                    <Link
                      href={`/listing/${x.id}`}
                      className="btn btn-primary flex-1 text-center"
                    >
                      View Details
                    </Link>

                    <button
                      type="button"
                      onClick={() => addToWishlist(x.id)}
                      disabled={adding === x.id || saved.includes(x.id)}
                      className="btn border border-[#34785b] px-4"
                      title="Add to Wishlist"
                    >
                      <Heart
                        size={18}
                        fill={saved.includes(x.id) ? '#34785b' : 'none'}
                        color="#34785b"
                      />
                    </button>
                  </div>

                  {saved.includes(x.id) && (
                    <p className="text-xs text-[#34785b] mt-2">
                      Added to Wishlist ❤️
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <p className="py-16 muted">
              No listings match your filters.
            </p>
          )}
        </>
      )}
    </main>
  );
}


