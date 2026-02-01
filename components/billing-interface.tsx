'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PrinterIcon, DollarSign, Search, X, CheckCircle2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface OrderItem {
  id: number
  name: string
  quantity: number
  price: number
}

interface Order {
  id: number
  tableNumber: number
  customerName: string
  status: string
  totalAmount: number
  items: OrderItem[]
  createdAt: string
}

export default function BillingInterface({
  initialOrders,
}: {
  initialOrders: Order[]
}) {
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string | null>(null)

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.tableNumber.toString().includes(searchQuery) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesStatus = !filterStatus || order.status === filterStatus

      return matchesSearch && matchesStatus
    })
  }, [orders, searchQuery, filterStatus])

  const handlePrint = (order: Order) => {
    const printContent = `
      <html>
        <head>
          <title>HÓA ĐƠN - BÀN ${order.tableNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .header h1 { margin: 0; font-size: 24px; }
            .header p { margin: 5px 0; color: #666; }
            .content { margin: 20px 0; }
            .item-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #ddd; }
            .total { display: flex; justify-content: space-between; padding: 10px 0; font-weight: bold; font-size: 18px; }
            .footer { text-align: center; margin-top: 30px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>HÓA ĐƠN</h1>
            <p>Bàn số: ${order.tableNumber}</p>
            <p>Khách hàng: ${order.customerName}</p>
            <p>Thời gian: ${new Date(order.createdAt).toLocaleString('vi-VN')}</p>
          </div>
          
          <div class="content">
            ${order.items
              .map(
                (item) =>
                  `<div class="item-row">
              <span>${item.quantity}x ${item.name}</span>
              <span>₫${(item.price * item.quantity).toLocaleString('vi-VN')}</span>
            </div>`
              )
              .join('')}
          </div>
          
          <div class="total">
            <span>TỔNG CỘNG:</span>
            <span>₫${order.totalAmount.toLocaleString('vi-VN')}</span>
          </div>
          
          <div class="footer">
            <p>Cảm ơn quý khách!</p>
          </div>
        </body>
      </html>
    `

    const printWindow = window.open('', '', 'width=400,height=600')
    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.print()
    }
  }

  const handleMarkPaid = async (orderId: number) => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'PAID' }),
      })

      if (!response.ok) throw new Error('Failed to update')

      setOrders(
        orders.map((o) => (o.id === orderId ? { ...o, status: 'PAID' } : o))
      )

      toast({ description: 'Đánh dấu đã thanh toán!' })
    } catch (error) {
      console.error('Error:', error)
      toast({
        description: 'Lỗi khi cập nhật',
        variant: 'destructive',
      })
    }
  }

  const getStatusBadge = (status: string) => {
    const config: Record<
      string,
      { bg: string; text: string; label: string }
    > = {
      NEW: { bg: 'bg-red-100', text: 'text-red-800', label: 'Mới' },
      PREPARING: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Chuẩn bị' },
      DONE: { bg: 'bg-green-100', text: 'text-green-800', label: 'Hoàn tất' },
      PAID: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Đã thanh toán' },
    }

    const cfg = config[status] || config['NEW']
    return <Badge className={`${cfg.bg} ${cfg.text}`}>{cfg.label}</Badge>
  }

  const unpaidOrders = orders.filter((o) => o.status !== 'PAID')
  const paidOrders = orders.filter((o) => o.status === 'PAID')
  const totalUnpaid = unpaidOrders.reduce((sum, o) => sum + o.totalAmount, 0)
  const totalPaid = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0)

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <DollarSign className="w-8 h-8 text-primary" />
            Tính Tiền Bàn
          </h1>
          <p className="text-muted-foreground mt-1">Quản lý thanh toán khách hàng</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6 border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Chưa Thanh Toán</p>
                <p className="text-2xl font-bold text-foreground mt-2">
                  {unpaidOrders.length}
                </p>
              </div>
              <div className="text-4xl">🔴</div>
            </div>
          </Card>

          <Card className="p-6 border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Đã Thanh Toán</p>
                <p className="text-2xl font-bold text-foreground mt-2">
                  {paidOrders.length}
                </p>
              </div>
              <div className="text-4xl">✅</div>
            </div>
          </Card>

          <Card className="p-6 border-primary/50 bg-primary/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-primary font-medium">Tổng Chưa Thanh Toán</p>
                <p className="text-2xl font-bold text-primary mt-2">
                  ₫{totalUnpaid.toLocaleString('vi-VN')}
                </p>
              </div>
              <div className="text-4xl">💰</div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Tìm theo số bàn hoặc tên khách..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => setFilterStatus(null)}
              variant={!filterStatus ? 'default' : 'outline'}
              className={
                !filterStatus
                  ? 'bg-primary hover:bg-primary/90'
                  : 'border-border bg-background hover:bg-secondary/50'
              }
            >
              Tất Cả
            </Button>
            <Button
              onClick={() => setFilterStatus('DONE')}
              variant={filterStatus === 'DONE' ? 'default' : 'outline'}
              className={
                filterStatus === 'DONE'
                  ? 'bg-primary hover:bg-primary/90'
                  : 'border-border bg-background hover:bg-secondary/50'
              }
            >
              Hoàn Tất
            </Button>
            <Button
              onClick={() => setFilterStatus('PAID')}
              variant={filterStatus === 'PAID' ? 'default' : 'outline'}
              className={
                filterStatus === 'PAID'
                  ? 'bg-primary hover:bg-primary/90'
                  : 'border-border bg-background hover:bg-secondary/50'
              }
            >
              Đã Thanh Toán
            </Button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-lg text-muted-foreground">Không có đơn hàng</p>
            </Card>
          ) : (
            filteredOrders.map((order) => (
              <Card key={order.id} className="p-6 border-border hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-foreground">
                        Bàn {order.tableNumber}
                      </h3>
                      {getStatusBadge(order.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Khách: {order.customerName} •{' '}
                      {new Date(order.createdAt).toLocaleTimeString('vi-VN')}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Tổng tiền</p>
                    <p className="text-2xl font-bold text-primary">
                      ₫{order.totalAmount.toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div className="bg-background/50 rounded-lg p-4 mb-4 max-h-32 overflow-y-auto">
                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between text-sm text-foreground"
                      >
                        <span>
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-mono">
                          ₫{(item.price * item.quantity).toLocaleString('vi-VN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <Button
                    onClick={() => handlePrint(order)}
                    variant="outline"
                    className="flex-1 border-border bg-background hover:bg-secondary/50"
                  >
                    <PrinterIcon className="w-4 h-4 mr-2" />
                    In Hóa Đơn
                  </Button>

                  {order.status !== 'PAID' && (
                    <Button
                      onClick={() => handleMarkPaid(order.id)}
                      className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Thanh Toán
                    </Button>
                  )}

                  {order.status === 'PAID' && (
                    <Button
                      disabled
                      className="flex-1 bg-green-600/50 text-green-100"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Đã Thanh Toán
                    </Button>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
