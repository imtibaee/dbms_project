
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

export async function GET() {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Login required' },
      { status: 401 }
    );
  }

  try {
    const users = await prisma.user.findMany({
      where: {
        id: { not: user.id },
        role: { in: ['ADMIN', 'PROVIDER', 'CUSTOMER'] }
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json(users);

  } catch (error) {
    console.error('CHAT USERS ERROR:', error);

    return NextResponse.json(
      { error: 'Could not load users' },
      { status: 500 }
    );
  }
}

