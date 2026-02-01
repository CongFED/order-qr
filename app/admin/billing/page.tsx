import { prisma } from '@/lib/db'
import BillingInterface from '@/components/billing-interface'

export const metadata = {
  title: 'Tính Tiền - Admin',
  description: 'Tính tiền từng bàn khách hàng',
}

export default async function AdminBillingPage() {
  let orders: any[] = []

  try {
    orders = await prisma.order.findMany({
      where: {
        status: {
          in: ['NEW', 'PREPARING', 'DONE'],
        },
      },
      orderBy: [{ createdAt: 'desc' }],
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
  }

  const processedOrders = orders.map((order) => ({
    ...order,
    items: JSON.parse(order.items),
  }))

  return <BillingInterface initialOrders={processedOrders} />
}
