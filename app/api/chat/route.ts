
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
    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: user.id },
          { receiverId: user.id }
        ]
      },
      include: {
        sender: {
          select: { id: true, name: true, email: true }
        },
        receiver: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    await prisma.chatMessage.updateMany({
      where: {
        receiverId: user.id,
        isRead: false
      },
      data: { isRead: true }
    });

    return NextResponse.json(messages);

  } catch (error) {
    console.error('CHAT GET ERROR:', error);

    return NextResponse.json(
      { error: 'Could not load messages' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json(
      { error: 'Login required' },
      { status: 401 }
    );
  }

  try {
    const { receiverId, message } = await req.json();

    const targetId = Number(receiverId);
    const text = String(message || '').trim();

    if (!Number.isInteger(targetId) || targetId <= 0) {
      return NextResponse.json(
        { error: 'Invalid receiver' },
        { status: 400 }
      );
    }

    if (targetId === user.id) {
      return NextResponse.json(
        { error: 'You cannot message yourself' },
        { status: 400 }
      );
    }

    if (!text || text.length > 5000) {
      return NextResponse.json(
        { error: 'Message must be between 1 and 5000 characters' },
        { status: 400 }
      );
    }

    const receiver = await prisma.user.findUnique({
      where: { id: targetId },
      select: { id: true, name: true, role: true }
    });

    if (!receiver || !['ADMIN', 'PROVIDER', 'CUSTOMER'].includes(receiver.role)) {
      return NextResponse.json(
        { error: 'Receiver not found' },
        { status: 404 }
      );
    }

    const chatMessage = await prisma.chatMessage.create({
      data: {
        senderId: user.id,
        receiverId: targetId,
        message: text
      },
      include: {
        sender: {
          select: { id: true, name: true, email: true }
        },
        receiver: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    await prisma.notification.create({
      data: {
        userId: targetId,
        title: 'New Chat Message',
        message: `You received a new message from ${user.name || 'a user'}.`
      }
    });

    return NextResponse.json(chatMessage, { status: 201 });

  } catch (error) {
    console.error('CHAT POST ERROR:', error);

    return NextResponse.json(
      { error: 'Message could not be sent' },
      { status: 500 }
    );
  }
}

