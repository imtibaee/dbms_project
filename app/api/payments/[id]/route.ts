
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

  if (user.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Admin access required' },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const paymentId = Number(id);
    const { status } = await req.json();

    if (!Number.isInteger(paymentId) || paymentId <= 0) {
      return NextResponse.json(
        { error: 'Invalid payment ID' },
        { status: 400 }
      );
    }

    if (!['PAID', 'REFUNDED'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid payment status' },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
    });

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: paymentId },
      data: { status },
    });

    return NextResponse.json(updatedPayment);
  } catch (error) {
    console.error('Payment update error:', error);

    return NextResponse.json(
      { error: 'Payment status update failed' },
      { status: 400 }
    );
  }
}

