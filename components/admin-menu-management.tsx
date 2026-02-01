'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Plus, Edit2, Trash2, Save, X, ChefHat } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface MenuItem {
  id: number
  name: string
  category: string
  price: number
  description: string
  image: string
}

export default function MenuManagement({
  initialItems,
}: {
  initialItems: MenuItem[]
}) {
  const { toast } = useToast()
  const [items, setItems] = useState<MenuItem[]>(initialItems)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    category: 'Khai vị',
    price: '',
    description: '',
    image: '',
  })

  const categories = Array.from(new Set(items.map((i) => i.category)))

  const handleAddNew = () => {
    setFormData({
      name: '',
      category: 'Khai vị',
      price: '',
      description: '',
      image: '',
    })
    setEditingId(-1)
    setIsAdding(true)
  }

  const handleEdit = (item: MenuItem) => {
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      description: item.description,
      image: item.image,
    })
    setEditingId(item.id)
  }

  const handleSave = async () => {
    if (!formData.name || !formData.category || !formData.price) {
      toast({
        description: 'Vui lòng điền đầy đủ thông tin',
        variant: 'destructive',
      })
      return
    }

    try {
      if (editingId === -1) {
        // Create new item
        const response = await fetch('/api/admin/menu', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })

        if (!response.ok) throw new Error('Failed to create')

        const newItem = await response.json()
        setItems([...items, newItem])
        toast({ description: 'Thêm món thành công!' })
      } else {
        // Update existing item
        const response = await fetch(`/api/admin/menu/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })

        if (!response.ok) throw new Error('Failed to update')

        const updated = await response.json()
        setItems(items.map((i) => (i.id === editingId ? updated : i)))
        toast({ description: 'Cập nhật món thành công!' })
      }

      setIsAdding(false)
      setEditingId(null)
      setFormData({
        name: '',
        category: 'Khai vị',
        price: '',
        description: '',
        image: '',
      })
    } catch (error) {
      console.error('Error saving item:', error)
      toast({
        description: 'Lỗi khi lưu',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Xác nhận xóa món này?')) return

    try {
      const response = await fetch(`/api/admin/menu/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete')

      setItems(items.filter((i) => i.id !== id))
      toast({ description: 'Xóa món thành công!' })
    } catch (error) {
      console.error('Error deleting item:', error)
      toast({
        description: 'Lỗi khi xóa',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <ChefHat className="w-8 h-8 text-primary" />
              Quản lý Menu
            </h1>
            <p className="text-muted-foreground mt-1">
              Tổng cộng {items.length} món ăn
            </p>
          </div>
          <Button
            onClick={handleAddNew}
            className="bg-primary hover:bg-primary/90 text-primary-foreground h-12 px-6"
          >
            <Plus className="w-5 h-5 mr-2" />
            Thêm Món
          </Button>
        </div>

        {/* Add/Edit Form */}
        {isAdding && (
          <Card className="p-6 mb-8 border-primary/50 bg-secondary/5">
            <h2 className="text-xl font-semibold text-foreground mb-6">
              {editingId === -1 ? 'Thêm Món Ăn Mới' : 'Chỉnh Sửa Món Ăn'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Tên Món
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Nhập tên món"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Danh Mục
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="Khai vị">Khai vị</option>
                  <option value="Cơm - Mì">Cơm - Mì</option>
                  <option value="Canh - Soup">Canh - Soup</option>
                  <option value="Đồ Uống">Đồ Uống</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Giá (₫)
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Nhập giá"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Hình Ảnh (URL)
                </label>
                <input
                  type="text"
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Nhập URL hình ảnh"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Mô Tả
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                  placeholder="Nhập mô tả"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                onClick={handleSave}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Save className="w-4 h-4 mr-2" />
                Lưu
              </Button>
              <Button
                onClick={() => {
                  setIsAdding(false)
                  setEditingId(null)
                }}
                variant="outline"
                className="border-border bg-background hover:bg-secondary/50"
              >
                <X className="w-4 h-4 mr-2" />
                Hủy
              </Button>
            </div>
          </Card>
        )}

        {/* Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Card
              key={item.id}
              className="overflow-hidden hover:shadow-lg transition-shadow"
            >
              {/* Image Preview */}
              <div className="h-32 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                {item.image ? (
                  <img
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-4xl">🍜</div>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-foreground text-sm line-clamp-2">
                    {item.name}
                  </h3>
                  <Badge className="bg-primary/20 text-primary text-xs flex-shrink-0 ml-2">
                    {item.category}
                  </Badge>
                </div>

                {item.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                    {item.description}
                  </p>
                )}

                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-bold text-primary">
                    ₫{item.price.toLocaleString('vi-VN')}
                  </span>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleEdit(item)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-border bg-background hover:bg-secondary/50"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => handleDelete(item.id)}
                    variant="outline"
                    size="sm"
                    className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
