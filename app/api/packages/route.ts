
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

// সব Event Package দেখা
export async function GET() {
  try {
    const packages = await prisma.eventPackage.findMany({
      include: {
        provider: {
          select: {
            name: true,
          },
        },
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });

    return NextResponse.json(packages);
  } catch (error) {
    return NextResponse.json(
      { error: 'Packages load করা যায়নি।' },
      { status: 500 }
    );
  }
}

// নতুন Event Package তৈরি
export async function POST(req: Request) {
  const user = await currentUser();

  if (!user || !['PROVIDER', 'ADMIN'].includes(user.role)) {
    return NextResponse.json(
      { error: 'Provider account required' },
      { status: 403 }
    );
  }

  try {
    const data = await req.json();

    const name = String(data.name || '').trim();
    const details = String(data.details || '').trim();
    const basePrice = Number(data.basePrice);

    if (!name || !details || !Number.isFinite(basePrice) || basePrice <= 0) {
      return NextResponse.json(
        { error: 'Package name, details ও সঠিক price দিতে হবে।' },
        { status: 400 }
      );
    }

    const newPackage = await prisma.eventPackage.create({
      data: {
        providerId: user.id,
        name,
        details,
        basePrice,
      },
    });

    return NextResponse.json(newPackage, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Event Package তৈরি করা যায়নি।' },
      { status: 400 }
    );
  }
}

