'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ArrowLeft, Trash2, ShoppingCart, Check } from 'lucide-react'
import { useCartStore } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'

export default function CheckoutPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [customerInfo, items, removeItem, clearCart, getTotalPrice, setLastOrderId] =
    useCartStore((s) => [
      s.customerInfo,
      s.items,
      s.removeItem,
      s.clearCart,
      s.getTotalPrice,
      s.setLastOrderId,
    ])

  // Validate customer info and cart on mount
  useEffect(() => {
    if (!customerInfo) {
      router.push('/')
      return
    }

    if (items.length === 0) {
      router.push('/menu')
    }
  }, [customerInfo, items, router])

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      toast({
        description: 'Giỏ hàng trống',
        variant: 'destructive',
      })
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableNumber: customerInfo?.tableNumber,
          customerName: customerInfo?.name,
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to place order')
      }

      setLastOrderId(data.orderId)
      clearCart()
      router.push('/success')
    } catch (error) {
      console.error('Error placing order:', error)
      toast({
        description:
          error instanceof Error ? error.message : 'Lỗi khi đặt hàng',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!customerInfo || items.length === 0) {
    return null
  }

  const totalPrice = getTotalPrice()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95 pb-28">
      {/* Header */}
      <div className="bg-gradient-to-b from-card to-card/95 border-b border-border/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-5 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <ShoppingCart className="w-6 h-6 text-primary" />
              Kiểm Tra Đơn Hàng
            </h1>
            <p className="text-xs text-muted-foreground mt-1">Xác nhận các món bạn đã chọn</p>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Progress Indicator */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
              1
            </div>
            <span className="text-xs text-muted-foreground mt-2">Menu</span>
          </div>
          <div className="flex-1 h-1 bg-gradient-to-r from-primary to-accent mx-2 mt-2" />
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
              2
            </div>
            <span className="text-xs text-muted-foreground mt-2">Kiểm Tra</span>
          </div>
          <div className="flex-1 h-1 bg-border mx-2 mt-2" />
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-secondary text-muted-foreground flex items-center justify-center font-bold text-sm">
              3
            </div>
            <span className="text-xs text-muted-foreground mt-2">Đặt Hàng</span>
          </div>
        </div>

        {/* Customer Info */}
        <Card className="p-5 border-border/50 bg-card/50">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-medium">Khách hàng:</span>
              <span className="font-semibold text-foreground">{customerInfo.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-medium">Bàn:</span>
              <span className="font-semibold text-foreground text-lg">#{customerInfo.tableNumber}</span>
            </div>
          </div>
        </Card>

        {/* Order Items */}
        <Card className="p-6 border-border/50">
          <h2 className="font-bold text-lg text-foreground mb-5 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Các Món Đã Chọn
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 bg-background/50 rounded-lg hover:bg-background transition-colors group"
              >
                <div className="flex-1">
                  <div className="font-semibold text-foreground">{item.name}</div>
                  <div className="text-sm text-muted-foreground">
                    ₫{item.price.toLocaleString('vi-VN')} × {item.quantity}
                  </div>
                </div>
                <div className="text-right mr-4">
                  <div className="font-bold text-primary text-base">
                    ₫{(item.price * item.quantity).toLocaleString('vi-VN')}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.id)}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </Card>

        {/* Total */}
        <Card className="p-6 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border-primary/30">
          <div className="flex items-center justify-between mb-3">
            <span className="text-muted-foreground">Tổng tiền:</span>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ₫{totalPrice.toLocaleString('vi-VN')}
            </span>
          </div>
          <div className="h-1 bg-gradient-to-r from-primary to-accent rounded-full" />
        </Card>

        {/* Info Note */}
        <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg text-sm text-primary/90">
          <div className="flex gap-2">
            <Check className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-1">Bước cuối cùng!</p>
              <p>Đơn hàng sẽ được gửi đến bếp ngay lập tức. Nhân viên sẽ phục vụ theo thứ tự.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-card to-card/95 border-t-2 border-border/50 backdrop-blur-md p-4">
        <div className="max-w-4xl mx-auto flex gap-3">
          <Button
            variant="outline"
            className="flex-1 h-14 border-2 border-border bg-background hover:bg-secondary/70 hover:border-primary/50 text-foreground font-semibold rounded-lg"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Quay Lại
          </Button>
          <Button
            onClick={handlePlaceOrder}
            className="flex-1 h-14 bg-gradient-to-r from-primary to-accent hover:shadow-xl hover:scale-105 text-primary-foreground font-semibold rounded-lg transition-all duration-200"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="inline-block animate-spin mr-2">⏳</span>
                Đang đặt hàng...
              </>
            ) : (
              <>
                <Check className="w-5 h-5 mr-2" />
                Xác Nhận Đơn Hàng
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
