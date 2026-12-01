
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json({ error: 'Login required' }, { status: 401 });
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(notifications);
  } catch (error) {
    console.error('NOTIFICATION GET ERROR:', error);
    return NextResponse.json(
      { error: 'Could not load notifications' },
      { status: 500 }
    );
  }
}

export async function PATCH() {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json({ error: 'Login required' }, { status: 401 });
    }

    await prisma.notification.updateMany({
      where: {
        userId: user.id,
        isRead: false,
      },
      data: { isRead: true },
    });

    return NextResponse.json({
      message: 'All notifications marked as read',
    });
  } catch (error) {
    console.error('NOTIFICATION UPDATE ERROR:', error);
    return NextResponse.json(
      { error: 'Could not update notifications' },
      { status: 500 }
    );
  }
}

