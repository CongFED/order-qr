'use client'

import React from "react"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { QrCode, ChefHat, Sparkles } from 'lucide-react'
import { useCartStore } from '@/lib/store'

export default function LandingPage() {
  const [name, setName] = useState('')
  const [tableNumber, setTableNumber] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const setCustomerInfo = useCartStore((s) => s.setCustomerInfo)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Vui lòng nhập tên của bạn')
      return
    }

    if (!tableNumber.trim() || isNaN(Number(tableNumber))) {
      setError('Vui lòng nhập số bàn hợp lệ')
      return
    }

    setIsLoading(true)
    setCustomerInfo({
      name: name.trim(),
      tableNumber: parseInt(tableNumber),
    })

    setTimeout(() => {
      router.push('/menu')
    }, 300)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/10 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10" />

      {/* Main Container */}
      <div className="w-full max-w-md">
        {/* Header Section */}
        <div className="text-center mb-12">
          {/* Logo Icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-3xl mb-6 shadow-lg">
            <QrCode className="w-10 h-10 text-white" strokeWidth={1.5} />
          </div>

          <h1 className="text-4xl font-bold text-foreground mb-3">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Quán Ăn
            </span>
          </h1>

          <p className="text-lg text-muted-foreground font-medium mb-2">
            Đặt hàng qua QR
          </p>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="w-4 h-4 text-accent" />
            <span>Nhanh chóng & Tiện lợi</span>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-lg space-y-6">
          {/* Name Input */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-foreground">
              Tên của bạn
            </label>
            <Input
              type="text"
              placeholder="Nhập tên của bạn"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              className="h-12 text-base bg-background border-border placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Table Number Input */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-foreground">
              Số bàn
            </label>
            <div className="flex gap-3">
              <Input
                type="number"
                placeholder="Nhập số bàn"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                disabled={isLoading}
                min="1"
                max="999"
                className="h-12 text-base bg-background border-border placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <Button
                type="button"
                variant="outline"
                className="h-12 px-6 border-border bg-background hover:bg-secondary/50"
              >
                <ChefHat className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <p className="text-sm font-medium text-destructive">{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            {isLoading ? (
              <>
                <span className="inline-block animate-spin mr-2">⏳</span>
                Đang tải...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Bắt Đầu
              </>
            )}
          </Button>

          {/* Footer Text */}
          <p className="text-center text-xs text-muted-foreground">
            Quét mã QR để bắt đầu đặt hàng
          </p>
        </div>

        {/* Features Section */}
        <div className="mt-12 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg mb-2">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <p className="text-xs text-muted-foreground font-medium">Nhanh</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 bg-accent/10 rounded-lg mb-2">
              <QrCode className="w-5 h-5 text-accent" />
            </div>
            <p className="text-xs text-muted-foreground font-medium">Dễ dàng</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg mb-2">
              <ChefHat className="w-5 h-5 text-primary" />
            </div>
            <p className="text-xs text-muted-foreground font-medium">Chất lượng</p>
          </div>
        </div>
      </div>
    </div>
  )
}
