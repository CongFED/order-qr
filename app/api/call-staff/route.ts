import { prisma } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { tableNumber, reason } = body

    if (!tableNumber) {
      return NextResponse.json(
        { error: 'Table number is required' },
        { status: 400 },
      )
    }

    // In a real system, this would trigger a server event/notification
    // For now, we create a log entry or update an order
    console.log(`📢 Staff called for table ${tableNumber}: ${reason || 'General request'}`)

    // Increment call counter on the latest order from this table
    const latestOrder = await prisma.order.findFirst({
      where: { tableNumber },
      orderBy: { createdAt: 'desc' },
    })

    if (latestOrder) {
      await prisma.order.update({
        where: { id: latestOrder.id },
        data: { staffCalls: latestOrder.staffCalls + 1 },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error calling staff:', error)
    return NextResponse.json(
      { error: 'Failed to call staff' },
      { status: 500 },
    )
  }
}
