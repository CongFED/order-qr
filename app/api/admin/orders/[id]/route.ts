import { prisma } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
export const runtime = "nodejs";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const body = await req.json()
    const { status } = body

    if (!status || !['NEW', 'PREPARING', 'DONE'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 },
      )
    }

    const order = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { status },
    })

    return NextResponse.json({ success: true, order })
  } catch (error) {
    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 },
    )
  }
}
