
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Login required' },
        { status: 401 }
      );
    }

    if (user.role !== 'PROVIDER') {
      return NextResponse.json(
        { error: 'Provider account required' },
        { status: 403 }
      );
    }

    const listings = await prisma.listing.findMany({
      where: { providerId: user.id },
      select: {
        id: true,
        title: true,
      },
      orderBy: { title: 'asc' },
    });

    const availability = await prisma.listingAvailability.findMany({
      where: {
        listing: { providerId: user.id },
      },
      include: {
        listing: {
          select: { id: true, title: true },
        },
      },
      orderBy: { date: 'asc' },
    });

    return NextResponse.json({ listings, availability });
  } catch (error) {
    console.error('AVAILABILITY GET ERROR:', error);
    return NextResponse.json(
      { error: 'Could not load availability' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Login required' },
        { status: 401 }
      );
    }

    if (user.role !== 'PROVIDER') {
      return NextResponse.json(
        { error: 'Provider account required' },
        { status: 403 }
      );
    }

    const data = await req.json();

    const listingId = Number(data.listingId);
    const dateText = String(data.date || '');
    const isAvailable = data.isAvailable;
    const note = String(data.note || '').trim();

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return NextResponse.json(
        { error: 'Invalid listing' },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
      return NextResponse.json(
        { error: 'Invalid date format' },
        { status: 400 }
      );
    }

    const date = new Date(`${dateText}T00:00:00.000Z`);

    if (date.toISOString().slice(0, 10) !== dateText) {
      return NextResponse.json(
        { error: 'Invalid calendar date' },
        { status: 400 }
      );
    }

    if (typeof isAvailable !== 'boolean') {
      return NextResponse.json(
        { error: 'Availability status is required' },
        { status: 400 }
      );
    }

    if (note.length > 255) {
      return NextResponse.json(
        { error: 'Note must be 255 characters or less' },
        { status: 400 }
      );
    }

    const listing = await prisma.listing.findFirst({
      where: {
        id: listingId,
        providerId: user.id,
      },
    });

    if (!listing) {
      return NextResponse.json(
        { error: 'Listing not found or access denied' },
        { status: 404 }
      );
    }

    const availability = await prisma.listingAvailability.upsert({
      where: {
        listingId_date: {
          listingId,
          date,
        },
      },
      update: {
        isAvailable,
        note: note || null,
      },
      create: {
        listingId,
        date,
        isAvailable,
        note: note || null,
      },
    });

    return NextResponse.json(
      {
        message: 'Availability saved successfully',
        availability,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('AVAILABILITY POST ERROR:', error);
    return NextResponse.json(
      { error: 'Could not save availability' },
      { status: 500 }
    );
  }
}

