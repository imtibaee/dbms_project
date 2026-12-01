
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

    const [bookings, eventBookings] = await Promise.all([
      prisma.booking.findMany({
        where: { listing: { providerId: user.id } },
        include: {
          listing: true,
          customer: true,
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
      }),

      prisma.eventBooking.findMany({
        where: { package: { providerId: user.id } },
        include: {
          package: true,
          customer: true,
          payments: true,
        },
        orderBy: { eventDate: 'desc' },
      }),
    ]);

    const listingRevenue = bookings
      .filter((b) => b.status === 'COMPLETED')
      .reduce((sum, b) => sum + Number(b.totalCost), 0);

    const eventRevenue = eventBookings
      .filter((b) => b.status === 'COMPLETED')
      .reduce((sum, b) => sum + Number(b.package.basePrice), 0);

    const allPayments = [
      ...bookings.flatMap((b) => b.payments),
      ...eventBookings.flatMap((b) => b.payments),
    ];

    const paidAmount = allPayments
      .filter((p) => p.status === 'PAID')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const pendingAmount = allPayments
      .filter((p) => p.status === 'PENDING')
      .reduce((sum, p) => sum + Number(p.amount), 0);

    return NextResponse.json({
      totalBookings: bookings.length + eventBookings.length,
      completedBookings:
        bookings.filter((b) => b.status === 'COMPLETED').length +
        eventBookings.filter((b) => b.status === 'COMPLETED').length,
      confirmedBookings:
        bookings.filter((b) => b.status === 'CONFIRMED').length +
        eventBookings.filter((b) => b.status === 'CONFIRMED').length,
      totalRevenue: listingRevenue + eventRevenue,
      paidAmount,
      pendingAmount,
      listingBookings: bookings,
      eventBookings,
      payments: allPayments,
    });
  } catch (error) {
    console.error('EARNINGS ERROR:', error);
    return NextResponse.json(
      { error: 'Could not load earnings' },
      { status: 500 }
    );
  }
}

