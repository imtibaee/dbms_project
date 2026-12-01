
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export async function POST(req: Request) {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Login required' },
      { status: 401 }
    );
  }

  if (user.role !== 'CUSTOMER') {
    return NextResponse.json(
      { error: 'Customer account required' },
      { status: 403 }
    );
  }

  try {
    const d = await req.json();
    const listingId = Number(d.listingId);
    const rating = Number(d.rating);

    if (!Number.isInteger(listingId) || listingId <= 0) {
      return NextResponse.json(
        { error: 'Invalid listing' },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Rating must be 1–5' },
        { status: 400 }
      );
    }

    const done = await prisma.booking.findFirst({
      where: {
        customerId: user.id,
        listingId,
        status: 'COMPLETED',
      },
    });

    if (!done) {
      return NextResponse.json(
        { error: 'A completed booking is required to review' },
        { status: 403 }
      );
    }

    const comment = String(d.comment || '').trim();

    const review = await prisma.review.upsert({
      where: {
        customerId_listingId: {
          customerId: user.id,
          listingId,
        },
      },
      update: {
        rating,
        comment: comment || null,
      },
      create: {
        customerId: user.id,
        listingId,
        rating,
        comment: comment || null,
      },
    });

    return NextResponse.json(review, { status: 201 });

  } catch (error) {
    console.error('REVIEW ERROR:', error);

    return NextResponse.json(
      { error: 'Review could not be saved. Check server terminal.' },
      { status: 500 }
    );
  }
}

