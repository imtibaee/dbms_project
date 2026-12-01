
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export async function GET() {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Login required' },
      { status: 401 }
    );
  }

  const rows = await prisma.booking.findMany({
    where:
      user.role === 'ADMIN'
        ? {}
        : user.role === 'PROVIDER'
          ? { listing: { providerId: user.id } }
          : { customerId: user.id },
    include: {
      listing: true,
      customer: {
        select: { name: true, email: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json(
      { error: 'প্রথমে লগইন করুন।' },
      { status: 401 }
    );
  }

  try {
    const d = await req.json();

    const start = new Date(d.startDate);
    const end = new Date(d.endDate);

    if (
      isNaN(+start) ||
      isNaN(+end) ||
      end < start
    ) {
      return NextResponse.json(
        { error: 'তারিখ সঠিক নয়।' },
        { status: 400 }
      );
    }

    const listingId = Number(d.listingId);

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return NextResponse.json(
        { error: 'Listing সঠিক নয়।' },
        { status: 400 }
      );
    }

    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing || listing.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Listing পাওয়া যায়নি।' },
        { status: 404 }
      );
    }

    // Check provider's unavailable dates
    const unavailableDates: Date[] = [];

    const currentDate = new Date(
      Date.UTC(
        start.getUTCFullYear(),
        start.getUTCMonth(),
        start.getUTCDate()
      )
    );

    const lastDate = new Date(
      Date.UTC(
        end.getUTCFullYear(),
        end.getUTCMonth(),
        end.getUTCDate()
      )
    );

    while (currentDate <= lastDate) {
      unavailableDates.push(new Date(currentDate));
      currentDate.setUTCDate(currentDate.getUTCDate() + 1);
    }

    const unavailable = await prisma.listingAvailability.findFirst({
      where: {
        listingId: listing.id,
        date: { in: unavailableDates },
        isAvailable: false,
      },
    });

    if (unavailable) {
      return NextResponse.json(
        {
          error:
            'Provider এই তারিখে Unavailable রেখেছেন। অন্য তারিখ নির্বাচন করুন।',
        },
        { status: 409 }
      );
    }

    // Check existing bookings
    const conflict = await prisma.booking.findFirst({
      where: {
        listingId: listing.id,
        status: { in: ['PENDING', 'CONFIRMED'] },
        startDate: { lte: end },
        endDate: { gte: start },
      },
    });

    if (conflict) {
      return NextResponse.json(
        {
          error: 'এই তারিখে বুকিং আছে। অন্য তারিখ নির্বাচন করুন।',
        },
        { status: 409 }
      );
    }

    const days = Math.max(
      1,
      Math.ceil((+end - +start) / 86400000) + 1
    );

    const booking = await prisma.booking.create({
      data: {
        customerId: user.id,
        listingId: listing.id,
        startDate: start,
        endDate: end,
        totalCost: Number(listing.pricePerDay) * days,
      },
    });

    return NextResponse.json(booking, { status: 201 });

  } catch (error) {
    console.error('BOOKING ERROR:', error);

    return NextResponse.json(
      { error: 'বুকিং করা যায়নি।' },
      { status: 400 }
    );
  }
}

