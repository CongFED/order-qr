import { prisma } from '@/lib/db'
import MenuClient from '@/components/menu-client'
import { redirect } from 'next/navigation'

// This is an SSR page - data is fetched server-side
export const revalidate = 3600 // Cache for 1 hour

export const metadata = {
  title: 'Menu - Quán Ăn',
  description: 'Thực đơn nhà hàng',
}

export default async function MenuPage() {
  // Fetch menu items server-side
  let menuByCategory: Record<string, any[]> = {}

  try {
    const items = await prisma.menuItem.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    })

    // Group by category
    menuByCategory = items.reduce(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = []
        }
        acc[item.category].push(item)
        return acc
      },
      {} as Record<string, typeof items>,
    )
  } catch (error) {
    console.error('Error fetching menu:', error)
    redirect('/')
  }

  const categories = Object.keys(menuByCategory)

  return (
    <MenuClient initialMenu={menuByCategory} initialCategories={categories} />
  )
}
