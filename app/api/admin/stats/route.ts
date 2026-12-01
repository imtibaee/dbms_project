
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Login required' },
      { status: 401 }
    );
  }

  if (user.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Admin access required' },
      { status: 403 }
    );
  }

  try {
    const [
      totalUsers,
      totalCustomers,
      totalProviders,
      totalListings,
      totalBookings,
      pendingBookings,
      totalPayments,
      pendingPayments,
      paidPayments,
      revenue,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.user.count({ where: { role: 'PROVIDER' } }),
      prisma.listing.count(),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.payment.count(),
      prisma.payment.count({ where: { status: 'PENDING' } }),
      prisma.payment.count({ where: { status: 'PAID' } }),
      prisma.payment.aggregate({
        where: { status: 'PAID' },
        _sum: { amount: true },
      }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalCustomers,
      totalProviders,
      totalListings,
      totalBookings,
      pendingBookings,
      totalPayments,
      pendingPayments,
      paidPayments,
      totalRevenue: Number(revenue._sum.amount || 0),
    });
  } catch (error) {
    console.error('Admin stats error:', error);

    return NextResponse.json(
      { error: 'Could not load dashboard statistics' },
      { status: 500 }
    );
  }
}

