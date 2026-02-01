'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Clock, ChefHat, CheckCircle2, Volume2, VolumeX, RotateCw, Menu, DollarSign } from 'lucide-react'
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
  createdAtFormatted: string
}

export default function AdminDashboard({
  initialOrders,
}: {
  initialOrders: Order[]
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastSeenOrderIds, setLastSeenOrderIds] = useState<Set<number>>(
    new Set(initialOrders.map((o) => o.id)),
  )
  const audioRef = useRef<HTMLAudioElement>(null)
  const synth = useRef<SpeechSynthesisUtterance | null>(null)
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Fetch orders from API
  const fetchOrders = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/orders')
      if (!response.ok) throw new Error('Failed to fetch orders')

      const data = await response.json()
      const newOrders = data.orders as Order[]

      // Check for new orders (sound notification)
      const newOrderIds = new Set(newOrders.map((o) => o.id))
      const addedOrders = newOrders.filter(
        (o) => o.status === 'NEW' && !lastSeenOrderIds.has(o.id),
      )

      if (addedOrders.length > 0 && soundEnabled) {
        playNotification(addedOrders)
      }

      setLastSeenOrderIds(newOrderIds)
      setOrders(newOrders)
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setIsRefreshing(false)
    }
  }, [lastSeenOrderIds, soundEnabled])

  // Play sound/voice notification for new orders
  const playNotification = useCallback((newOrders: Order[]) => {
    // Try voice notification first
    if ('speechSynthesis' in window && newOrders.length > 0) {
      const firstOrder = newOrders[0]
      const message = `Có đơn mới từ bàn ${firstOrder.tableNumber}`

      const utterance = new SpeechSynthesisUtterance(message)
      utterance.lang = 'vi-VN'
      utterance.rate = 1
      utterance.pitch = 1
      utterance.volume = 0.8

      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(utterance)
    } else {
      // Fallback to beep sound
      playBeep()
    }
  }, [])

  // Play beep sound
  const playBeep = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = 'sine'

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (error) {
      console.error('Error playing beep:', error)
    }
  }, [])

  // Poll for new orders every 3 seconds
  useEffect(() => {
    // Initial fetch
    fetchOrders()

    // Set up polling
    pollIntervalRef.current = setInterval(fetchOrders, 3000)

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
      }
      window.speechSynthesis.cancel()
    }
  }, [fetchOrders])

  // Update order status
  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) throw new Error('Failed to update order')

      // Update local state
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order,
        ),
      )

      toast({
        description: `Đơn #${orderId} - ${newStatus === 'PREPARING' ? 'Đang chuẩn bị' : 'Hoàn tất'}`,
        duration: 2000,
      })
    } catch (error) {
      console.error('Error updating order:', error)
      toast({
        description: 'Lỗi khi cập nhật đơn hàng',
        variant: 'destructive',
      })
    }
  }

  // Group orders by status
  const ordersByStatus = {
    NEW: orders.filter((o) => o.status === 'NEW'),
    PREPARING: orders.filter((o) => o.status === 'PREPARING'),
    DONE: orders.filter((o) => o.status === 'DONE'),
  }

  const statusConfig = {
    NEW: { label: 'Đơn Mới', color: 'destructive', icon: '🆕' },
    PREPARING: { label: 'Đang Chuẩn Bị', color: 'warning', icon: '👨‍🍳' },
    DONE: { label: 'Hoàn Tất', color: 'success', icon: '✅' },
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-card border-b border-border p-4 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <ChefHat className="w-8 h-8 text-primary" />
                Bảng Điều Khiển Nhà Bếp
              </h1>
              <p className="text-muted-foreground text-sm mt-1">Quản lý đơn hàng</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => router.push('/admin/menu')}
                variant="outline"
                className="border-border bg-background hover:bg-secondary/50"
              >
                <Menu className="w-4 h-4 mr-2" />
                Menu
              </Button>

              <Button
                onClick={() => router.push('/admin/billing')}
                variant="outline"
                className="border-border bg-background hover:bg-secondary/50"
              >
                <DollarSign className="w-4 h-4 mr-2" />
                Tính Tiền
              </Button>

              <Button
                onClick={() => {
                  setIsRefreshing(true)
                  fetchOrders()
                }}
                variant="outline"
                size="sm"
                disabled={isRefreshing}
                className="border-border bg-background hover:bg-secondary/50"
              >
                <RotateCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Đang tải...' : 'Làm mới'}
              </Button>

              <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-lg">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
                <Switch
                  checked={soundEnabled}
                  onCheckedChange={setSoundEnabled}
                  className="scale-75"
                />
                <span className="text-xs">{soundEnabled ? 'Bật' : 'Tắt'}</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3">
              <div className="text-2xl font-bold text-destructive">
                {ordersByStatus.NEW.length}
              </div>
              <div className="text-xs text-muted-foreground">Đơn mới</div>
            </div>
            <div className="bg-accent/10 border border-accent/30 rounded-lg p-3">
              <div className="text-2xl font-bold text-accent">
                {ordersByStatus.PREPARING.length}
              </div>
              <div className="text-xs text-muted-foreground">Đang làm</div>
            </div>
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
              <div className="text-2xl font-bold text-primary">
                {ordersByStatus.DONE.length}
              </div>
              <div className="text-xs text-muted-foreground">Hoàn tất</div>
            </div>
          </div>
        </div>
      </div>

      {/* Order Grid */}
      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* New Orders */}
        {ordersByStatus.NEW.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            status="NEW"
            onStatusChange={handleStatusChange}
          />
        ))}

        {/* Preparing Orders */}
        {ordersByStatus.PREPARING.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            status="PREPARING"
            onStatusChange={handleStatusChange}
          />
        ))}

        {/* Done Orders */}
        {ordersByStatus.DONE.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            status="DONE"
            onStatusChange={handleStatusChange}
          />
        ))}
      </div>

      {/* Empty State */}
      {orders.length === 0 && (
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="text-6xl mb-4">🍽️</div>
            <p className="text-muted-foreground text-lg">Không có đơn hàng</p>
          </div>
        </div>
      )}
    </div>
  )
}

// Order Card Component
function OrderCard({
  order,
  status,
  onStatusChange,
}: {
  order: Order
  status: string
  onStatusChange: (id: number, status: string) => void
}) {
  const statusStyles = {
    NEW: 'bg-destructive/10 border-destructive/30',
    PREPARING: 'bg-accent/10 border-accent/30',
    DONE: 'bg-primary/10 border-primary/30',
  }

  const statusLabels = {
    NEW: 'Đơn Mới',
    PREPARING: 'Đang Làm',
    DONE: 'Hoàn Tất',
  }

  const statusIcons = {
    NEW: <Badge className="bg-destructive text-destructive-foreground">Mới</Badge>,
    PREPARING: <Badge className="bg-accent text-accent-foreground">Chuẩn Bị</Badge>,
    DONE: <Badge className="bg-primary text-primary-foreground">Hoàn Tất</Badge>,
  }

  return (
    <Card className={`border-2 p-4 ${statusStyles[status as keyof typeof statusStyles]}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-3xl font-bold text-foreground">Bàn {order.tableNumber}</div>
          <div className="text-sm text-muted-foreground">{order.customerName}</div>
        </div>
        {statusIcons[status as keyof typeof statusIcons]}
      </div>

      {/* Time */}
      <div className="text-xs text-muted-foreground mb-4 flex items-center">
        <Clock className="w-3 h-3 mr-1" />
        {order.createdAtFormatted}
      </div>

      {/* Items */}
      <div className="bg-background/50 rounded-lg p-3 mb-4 max-h-48 overflow-y-auto">
        <div className="space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span className="text-foreground">
                {item.quantity}x {item.name}
              </span>
              <span className="text-muted-foreground font-mono">
                ₫{(item.price * item.quantity).toLocaleString('vi-VN')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Total */}
      <div className="bg-secondary/50 rounded-lg p-2 mb-4 text-center font-bold text-lg text-foreground">
        ₫{order.totalAmount.toLocaleString('vi-VN')}
      </div>

      {/* Actions */}
      {status === 'NEW' && (
        <Button
          onClick={() => onStatusChange(order.id, 'PREPARING')}
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
          size="sm"
        >
          <ChefHat className="w-4 h-4 mr-2" />
          Bắt Đầu Chuẩn Bị
        </Button>
      )}

      {status === 'PREPARING' && (
        <Button
          onClick={() => onStatusChange(order.id, 'DONE')}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          size="sm"
        >
          <CheckCircle2 className="w-4 h-4 mr-2" />
          Hoàn Tất
        </Button>
      )}

      {status === 'DONE' && (
        <div className="text-center text-sm text-muted-foreground py-2">
          Chờ lấy hàng
        </div>
      )}
    </Card>
  )
}
