import { prisma } from '@/lib/db'
import { NextResponse } from 'next/server'
export const runtime = "nodejs";

export const revalidate = 3600 // Cache for 1 hour

export async function GET() {
  try {
    const items = await prisma.menuItem.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    })

    // Group by category
    const grouped = items.reduce(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = []
        }
        acc[item.category].push(item)
        return acc
      },
      {} as Record<string, typeof items>,
    )

    return NextResponse.json({ items: grouped })
  } catch (error) {
    console.error('Error fetching menu:', error)
    return NextResponse.json(
      { error: 'Failed to fetch menu' },
      { status: 500 },
    )
  }
}
