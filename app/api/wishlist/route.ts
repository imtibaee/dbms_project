
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export async function GET() {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ error: 'Login required' }, { status: 401 });
  }

  if (user.role !== 'CUSTOMER') {
    return NextResponse.json({ error: 'Customer account required' }, { status: 403 });
  }

  const items = await prisma.wishlist.findMany({
    where: { customerId: user.id },
    include: { listing: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ error: 'Login required' }, { status: 401 });
  }

  if (user.role !== 'CUSTOMER') {
    return NextResponse.json({ error: 'Customer account required' }, { status: 403 });
  }

  try {
    const { listingId } = await req.json();
    const id = Number(listingId);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid listing' }, { status: 400 });
    }

    const listing = await prisma.listing.findUnique({ where: { id } });

    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    const item = await prisma.wishlist.upsert({
      where: {
        customerId_listingId: {
          customerId: user.id,
          listingId: id,
        },
      },
      update: {},
      create: {
        customerId: user.id,
        listingId: id,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error('WISHLIST ERROR:', error);
    return NextResponse.json({ error: 'Could not add to wishlist' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ error: 'Login required' }, { status: 401 });
  }

  if (user.role !== 'CUSTOMER') {
    return NextResponse.json({ error: 'Customer account required' }, { status: 403 });
  }

  const { listingId } = await req.json();
  const id = Number(listingId);

  await prisma.wishlist.deleteMany({
    where: {
      customerId: user.id,
      listingId: id,
    },
  });

  return NextResponse.json({ message: 'Removed from wishlist' });
}


