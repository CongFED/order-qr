import { prisma } from '@/lib/db'
export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { name, category, price, description, image } = body

    const item = await prisma.menuItem.update({
      where: { id: parseInt(params.id) },
      data: {
        ...(name && { name }),
        ...(category && { category }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(description !== undefined && { description }),
        ...(image !== undefined && { image }),
      },
    })

    return Response.json(item)
  } catch (error) {
    console.error('Error updating menu item:', error)
    return Response.json(
      { error: 'Failed to update menu item' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.menuItem.delete({
      where: { id: parseInt(params.id) },
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('Error deleting menu item:', error)
    return Response.json(
      { error: 'Failed to delete menu item' },
      { status: 500 }
    )
  }
}
