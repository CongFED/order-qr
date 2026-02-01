'use client'

import React from "react"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import { useCartStore } from '@/lib/store'

export default function CustomerInfoPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [tableNumber, setTableNumber] = useState('')
  const [error, setError] = useState('')
  const [customerInfo, setCustomerInfo] = useCartStore((s) => [
    s.customerInfo,
    s.setCustomerInfo,
  ])

  useEffect(() => {
    if (customerInfo) {
      setName(customerInfo.name)
      setTableNumber(customerInfo.tableNumber.toString())
    }
  }, [customerInfo])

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

    setCustomerInfo({
      name: name.trim(),
      tableNumber: parseInt(tableNumber),
    })

    router.back()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="text-gray-600"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold text-gray-900">Đổi Thông Tin</h1>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tên của bạn
              </label>
              <Input
                type="text"
                placeholder="Nhập tên"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Số bàn
              </label>
              <Input
                type="number"
                placeholder="VD: 5"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="w-full"
                min="1"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-medium"
            >
              Lưu Thay Đổi
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
