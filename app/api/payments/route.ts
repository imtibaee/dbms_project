
import { NextResponse } from 'next/server';
import { PaymentMethod } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export async function GET() {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ error: 'Login required' }, { status: 401 });
  }

  if (user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  try {
    const payments = await prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        booking: {
          include: {
            customer: { select: { id: true, name: true, email: true } },
            listing: { select: { id: true, title: true } },
          },
        },
        eventBooking: {
          include: {
            customer: { select: { id: true, name: true, email: true } },
            package: { select: { id: true, name: true } },
          },
        },
      },
    });

    return NextResponse.json(payments);
  } catch (error) {
    console.error('Payment fetch error:', error);
    return NextResponse.json({ error: 'Could not fetch payments' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ error: 'Login required' }, { status: 401 });
  }

  if (user.role !== 'CUSTOMER') {
    return NextResponse.json(
      { error: 'Only customers can create payments' },
      { status: 403 }
    );
  }

  try {
    const d = await req.json();

    const bookingId =
      d.bookingId != null && d.bookingId !== '' ? Number(d.bookingId) : null;

    const eventBookingId =
      d.eventBookingId != null && d.eventBookingId !== ''
        ? Number(d.eventBookingId)
        : null;

    if (
      (bookingId !== null && eventBookingId !== null) ||
      (bookingId === null && eventBookingId === null)
    ) {
      return NextResponse.json(
        { error: 'Provide exactly one booking reference' },
        { status: 400 }
      );
    }

    if (
      (bookingId !== null && (!Number.isInteger(bookingId) || bookingId <= 0)) ||
      (eventBookingId !== null &&
        (!Number.isInteger(eventBookingId) || eventBookingId <= 0))
    ) {
      return NextResponse.json({ error: 'Invalid booking ID' }, { status: 400 });
    }

    const requestId = String(d.requestId || '').trim();

    if (!requestId || requestId.length > 100) {
      return NextResponse.json(
        { error: 'A valid payment request ID is required' },
        { status: 400 }
      );
    }

    const amount = Number(d.amount);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.00001
    ) {
      return NextResponse.json(
        { error: 'Enter a valid amount with up to 2 decimal places' },
        { status: 400 }
      );
    }

    const allowedMethods: PaymentMethod[] = ['BKASH', 'NAGAD', 'CARD', 'CASH'];
    const method = String(d.method || 'CASH') as PaymentMethod;

    if (!allowedMethods.includes(method)) {
      return NextResponse.json({ error: 'Invalid payment method' }, { status: 400 });
    }

    const transactionRef = d.transactionRef
      ? String(d.transactionRef).trim() || null
      : null;

    if (transactionRef && transactionRef.length > 120) {
      return NextResponse.json(
        { error: 'Transaction reference is too long' },
        { status: 400 }
      );
    }

    const payment = await prisma.$transaction(
      async (tx) => {
        if (transactionRef) {
          const duplicateRef = await tx.payment.findFirst({
            where: { method, transactionRef },
          });

          if (duplicateRef) {
            throw new Error('DUPLICATE_TRANSACTION_REF');
          }
        }

        let totalCents = 0;
        let existingPayments = 0;

        if (bookingId !== null) {
          const booking = await tx.booking.findFirst({
            where: {
              id: bookingId,
              customerId: user.id,
              status: { in: ['CONFIRMED', 'COMPLETED'] },
            },
          });

          if (!booking) {
            throw new Error('BOOKING_NOT_AVAILABLE');
          }

          totalCents = Math.round(Number(booking.totalCost) * 100);

          const existing = await tx.payment.findMany({
            where: {
              bookingId,
              status: { in: ['PAID', 'PENDING', 'REFUNDED'] },
            },
            select: {
              amount: true,
              status: true,
            },
          });

          existingPayments = existing.reduce((sum, p) => {
            const cents = Math.round(Number(p.amount) * 100);
            return sum + (p.status === 'REFUNDED' ? -cents : cents);
          }, 0);
        }

        if (eventBookingId !== null) {
          const eventBooking = await tx.eventBooking.findFirst({
            where: {
              id: eventBookingId,
              customerId: user.id,
              status: { in: ['CONFIRMED', 'COMPLETED'] },
            },
            include: {
              package: { select: { basePrice: true } },
            },
          });

          if (!eventBooking) {
            throw new Error('EVENT_BOOKING_NOT_AVAILABLE');
          }

          totalCents = Math.round(Number(eventBooking.package.basePrice) * 100);

          const existing = await tx.payment.findMany({
            where: {
              eventBookingId,
              status: { in: ['PAID', 'PENDING', 'REFUNDED'] },
            },
            select: {
              amount: true,
              status: true,
            },
          });

          existingPayments = existing.reduce((sum, p) => {
            const cents = Math.round(Number(p.amount) * 100);
            return sum + (p.status === 'REFUNDED' ? -cents : cents);
          }, 0);
        }

        const remainingCents = totalCents - existingPayments;
        const amountCents = Math.round(amount * 100);

        if (remainingCents <= 0) {
          throw new Error('NO_REMAINING_BALANCE');
        }

        if (amountCents > remainingCents) {
          throw new Error('AMOUNT_EXCEEDS_BALANCE');
        }

        return tx.payment.create({
          data: {
            bookingId,
            eventBookingId,
            requestId,
            amount,
            method,
            status: 'PENDING',
            transactionRef,
          },
        });
      },
      { isolationLevel: 'Serializable' }
    );

    return NextResponse.json(payment, { status: 201 });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { error: 'This payment request has already been submitted.' },
        { status: 409 }
      );
    }

    if (error?.code === 'P2034') {
      return NextResponse.json(
        { error: 'Payment conflict. Please try again.' },
        { status: 409 }
      );
    }

    if (error?.message === 'DUPLICATE_TRANSACTION_REF') {
      return NextResponse.json(
        { error: 'This transaction reference has already been used.' },
        { status: 409 }
      );
    }

    if (error?.message === 'BOOKING_NOT_AVAILABLE') {
      return NextResponse.json(
        { error: 'Confirmed or completed booking not found or access denied' },
        { status: 404 }
      );
    }

    if (error?.message === 'EVENT_BOOKING_NOT_AVAILABLE') {
      return NextResponse.json(
        { error: 'Confirmed or completed event booking not found or access denied' },
        { status: 404 }
      );
    }

    if (error?.message === 'NO_REMAINING_BALANCE') {
      return NextResponse.json(
        { error: 'No remaining balance for this booking' },
        { status: 400 }
      );
    }

    if (error?.message === 'AMOUNT_EXCEEDS_BALANCE') {
      return NextResponse.json(
        { error: 'Payment amount exceeds the remaining balance' },
        { status: 400 }
      );
    }

    console.error('Payment creation error:', error);

    return NextResponse.json(
      { error: 'Payment record could not be created' },
      { status: 500 }
    );
  }
}
