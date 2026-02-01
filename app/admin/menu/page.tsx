import { prisma } from '@/lib/db'
import MenuManagement from '@/components/admin-menu-management'

export const metadata = {
  title: 'Quản lý Menu - Admin',
  description: 'Thêm, chỉnh sửa, xóa món ăn',
}

export default async function AdminMenuPage() {
  let menuItems: any[] = []

  try {
    menuItems = await prisma.menuItem.findMany({
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    })
  } catch (error) {
    console.error('Error fetching menu items:', error)
  }

  return <MenuManagement initialItems={menuItems} />
}
