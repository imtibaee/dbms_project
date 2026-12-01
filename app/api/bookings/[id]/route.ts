
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Login required' },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const bookingId = Number(id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        { error: 'Invalid booking ID' },
        { status: 400 }
      );
    }

    const { status } = await req.json();

    if (!['CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { listing: true }
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    if (
      user.role !== 'ADMIN' &&
      (user.role !== 'PROVIDER' || booking.listing.providerId !== user.id)
    ) {
      return NextResponse.json(
        { error: 'Not allowed' },
        { status: 403 }
      );
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status }
    });

    await prisma.notification.create({
      data: {
        userId: booking.customerId,
        title: 'Booking Update',
        message: `Your booking for "${booking.listing.title}" has been ${status.toLowerCase()}.`
      }
    });

    return NextResponse.json(updatedBooking);

  } catch (error) {
    console.error('BOOKING UPDATE ERROR:', error);

    return NextResponse.json(
      { error: 'Booking update failed' },
      { status: 500 }
    );
  }
}

