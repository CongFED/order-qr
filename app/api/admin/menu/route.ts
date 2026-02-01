import { prisma } from '@/lib/db'
export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, category, price, description, image } = body

    if (!name || !category || price === undefined) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const item = await prisma.menuItem.create({
      data: {
        name,
        category,
        price: parseFloat(price),
        description: description || '',
        image: image || '',
      },
    })

    return Response.json(item)
  } catch (error) {
    console.error('Error creating menu item:', error)
    return Response.json(
      { error: 'Failed to create menu item' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const items = await prisma.menuItem.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    })

    return Response.json({ items })
  } catch (error) {
    console.error('Error fetching menu items:', error)
    return Response.json(
      { error: 'Failed to fetch menu items' },
      { status: 500 }
    )
  }
}
