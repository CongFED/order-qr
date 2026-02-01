import { prisma } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const { tableNumber, customerName, items } = body

    if (!tableNumber || !customerName || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 },
      )
    }

    const totalAmount = items.reduce((sum: number, item: any) => {
      return sum + item.price * item.quantity
    }, 0)

    const order = await prisma.order.create({
      data: {
        tableNumber,
        customerName,
        items: JSON.stringify(items),
        totalAmount,
        status: 'NEW',
      },
    })

    return NextResponse.json({ success: true, orderId: order.id })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 },
    )
  }
}

// GET orders for a specific table (for reference)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const tableNumber = searchParams.get('tableNumber')

    if (!tableNumber) {
      return NextResponse.json(
        { error: 'Table number is required' },
        { status: 400 },
      )
    }

    const orders = await prisma.order.findMany({
      where: { tableNumber: parseInt(tableNumber) },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 },
    )
  }
}
