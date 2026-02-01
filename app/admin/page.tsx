import { prisma } from '@/lib/db'
import AdminDashboard from '@/components/admin-dashboard'

// SSR with revalidation for initial load
export const revalidate = 0 // Disable automatic revalidation (client polling handles it)

export const metadata = {
  title: 'Admin - Quán Ăn',
  description: 'Bảng điều khiển admin',
  robots: 'noindex',
}

export default async function AdminPage() {
  // Fetch initial orders server-side for fast first paint
  let initialOrders = []

  try {
    const orders = await prisma.order.findMany({
      orderBy: [{ createdAt: 'asc' }, { tableNumber: 'asc' }],
      where: {
        status: { in: ['NEW', 'PREPARING', 'DONE'] },
      },
    })

    initialOrders = orders.map((order) => ({
      ...order,
      items: JSON.parse(order.items),
      createdAtFormatted: new Date(order.createdAt).toLocaleString('vi-VN'),
    }))
  } catch (error) {
    console.error('Error fetching initial orders:', error)
  }

  return (
    <>
      <AdminDashboard initialOrders={initialOrders} />
    </>
  )
}
