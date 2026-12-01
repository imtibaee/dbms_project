
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

// Booking List
export async function GET() {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Please login first' },
        { status: 401 }
      );
    }

    const bookings = await prisma.eventBooking.findMany({
      where:
        user.role === 'ADMIN'
          ? {}
          : user.role === 'PROVIDER'
          ? { package: { providerId: user.id } }
          : { customerId: user.id },

      include: {
        customer: {
          select: { id: true, name: true, email: true },
        },
        package: {
          include: {
            provider: {
              select: { name: true },
            },
          },
        },
        payments: true,
      },

      orderBy: { id: 'desc' },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    return NextResponse.json(
      { error: 'Booking load failed' },
      { status: 500 }
    );
  }
}

// Create Booking
export async function POST(req: Request) {
  try {
    const user = await currentUser();

    if (!user || user.role !== 'CUSTOMER') {
      return NextResponse.json(
        { error: 'Customer account required' },
        { status: 403 }
      );
    }

    const data = await req.json();

    const packageId = Number(data.packageId);
    const eventDate = new Date(data.eventDate);

    if (
      !Number.isInteger(packageId) ||
      packageId <= 0 ||
      !data.eventDate ||
      Number.isNaN(eventDate.getTime()) ||
      eventDate.getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: 'Valid package and future event date required' },
        { status: 400 }
      );
    }

    const eventPackage = await prisma.eventPackage.findUnique({
      where: { id: packageId },
    });

    if (!eventPackage) {
      return NextResponse.json(
        { error: 'Event package not found' },
        { status: 404 }
      );
    }

    const booking = await prisma.eventBooking.create({
      data: {
        customerId: user.id,
        packageId,
        eventDate,
      },
      include: {
        package: true,
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Booking could not be created' },
      { status: 500 }
    );
  }
}

