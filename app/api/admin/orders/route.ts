import { prisma } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
export const runtime = "nodejs";

// GET all orders, sorted and grouped (SSR-friendly)
export async function GET(req: NextRequest) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: [{ createdAt: 'asc' }, { tableNumber: 'asc' }],
      where: {
        status: { in: ['NEW', 'PREPARING', 'DONE'] },
      },
    })

    // Parse items and format response
    const formattedOrders = orders.map((order) => ({
      ...order,
      items: JSON.parse(order.items),
      createdAtFormatted: new Date(order.createdAt).toLocaleString('vi-VN'),
    }))

    return NextResponse.json({ orders: formattedOrders })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 },
    )
  }
}
