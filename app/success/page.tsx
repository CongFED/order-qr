'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CheckCircle, Phone } from 'lucide-react'
import { useCartStore } from '@/lib/store'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'

export default function SuccessPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [showCallDialog, setShowCallDialog] = useState(false)
  const [customerInfo, lastOrderId] = useCartStore((s) => [
    s.customerInfo,
    s.lastOrderId,
  ])

  // Validate on mount
  useEffect(() => {
    if (!customerInfo || !lastOrderId) {
      router.push('/')
    }
  }, [customerInfo, lastOrderId, router])

  const handleCallStaff = async () => {
    try {
      await fetch('/api/call-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableNumber: customerInfo?.tableNumber,
          reason: 'Customer called from success page',
        }),
      })

      toast({
        description: 'Nhân viên sẽ đến ngay!',
        duration: 2000,
      })

      setShowCallDialog(false)
    } catch (error) {
      console.error('Error calling staff:', error)
      toast({
        description: 'Lỗi khi gọi nhân viên',
        variant: 'destructive',
      })
    }
  }

  const handleBackToMenu = () => {
    router.push('/menu')
  }

  if (!customerInfo || !lastOrderId) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-accent/5 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent/10 rounded-full blur-3xl -z-10" />

      <Card className="w-full max-w-md shadow-2xl border-border/50 overflow-hidden">
        <div className="relative p-8 text-center">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 -z-10" />

          {/* Success Icon with animation */}
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-full mb-8 mx-auto shadow-lg animate-bounce">
            <CheckCircle className="w-12 h-12 text-primary-foreground" strokeWidth={1.5} />
          </div>

          {/* Main heading */}
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
            Đơn Hàng Đã Được Ghi Nhận!
          </h1>

          {/* Subheading */}
          <p className="text-muted-foreground font-medium mb-8">
            Đơn hàng của bạn đã được gửi đến bếp. Chúng tôi sẽ chuẩn bị ngay.
          </p>

          {/* Order Details Card */}
          <div className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-xl p-6 mb-8 space-y-4">
            <div className="bg-card/80 rounded-lg p-4">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Mã Đơn Hàng</span>
              <div className="text-3xl font-black bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-mono mt-1">
                #{lastOrderId}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card/80 rounded-lg p-3">
                <span className="text-xs text-muted-foreground font-semibold">Bàn</span>
                <div className="text-2xl font-bold text-primary mt-1">
                  {customerInfo.tableNumber}
                </div>
              </div>
              <div className="bg-card/80 rounded-lg p-3">
                <span className="text-xs text-muted-foreground font-semibold">Khách</span>
                <div className="text-sm font-semibold text-foreground truncate mt-1">
                  {customerInfo.name}
                </div>
              </div>
            </div>
          </div>

          {/* Info Message */}
          <div className="p-4 bg-primary/10 border-2 border-primary/20 rounded-lg mb-8">
            <p className="text-sm font-medium text-primary">
              ✨ Vui lòng chờ. Nhân viên sẽ đưa thức ăn đến bàn của bạn.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => setShowCallDialog(true)}
              variant="outline"
              className="w-full h-12 border-2 border-border bg-background hover:bg-secondary/70 hover:border-primary/50 text-foreground font-semibold rounded-lg transition-all"
            >
              <Phone className="w-5 h-5 mr-2" />
              Gọi Nhân Viên
            </Button>

            <Button
              onClick={handleBackToMenu}
              className="w-full h-12 bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:scale-105 text-primary-foreground font-semibold rounded-lg transition-all duration-200"
            >
              Tiếp Tục Đặt Hàng
            </Button>
          </div>

          {/* Footer */}
          <p className="text-xs text-muted-foreground mt-6 font-medium">
            Cảm ơn bạn đã lựa chọn quán của chúng tôi!
          </p>
        </div>
      </Card>

      {/* Call Staff Dialog */}
      <AlertDialog open={showCallDialog} onOpenChange={setShowCallDialog}>
        <AlertDialogContent>
          <AlertDialogTitle className="text-foreground">Gọi nhân viên?</AlertDialogTitle>
          <AlertDialogDescription>
            Nhân viên sẽ đến bàn {customerInfo.tableNumber} ngay lập tức.
          </AlertDialogDescription>
          <div className="flex gap-3">
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCallStaff}
              className="bg-primary hover:bg-primary/90"
            >
              Gọi
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
