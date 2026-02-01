'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ShoppingCart, Phone, AlertCircle, Search, X } from 'lucide-react'
import { useCartStore } from '@/lib/store'
import { MenuItemCard } from '@/components/menu-item-card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'

interface MenuItem {
  id: number
  name: string
  price: number
  description?: string
  image?: string
}

export default function MenuClient({
  initialMenu,
  initialCategories,
}: {
  initialMenu: Record<string, MenuItem[]>
  initialCategories: string[]
}) {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState(initialCategories[0] || 'Khai vị')
  const [showCallDialog, setShowCallDialog] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [customerInfo, items, addItem, getTotalItems, getTotalPrice] =
    useCartStore((s) => [
      s.customerInfo,
      s.items,
      s.addItem,
      s.getTotalItems,
      s.getTotalPrice,
    ])

  // Validate customer info on mount
  useEffect(() => {
    if (!customerInfo) {
      router.push('/')
    }
  }, [customerInfo, router])

  // Filter items based on search
  const filteredMenu = useMemo(() => {
    if (!searchQuery.trim()) {
      return initialMenu
    }

    const query = searchQuery.toLowerCase()
    const filtered: Record<string, MenuItem[]> = {}

    for (const [category, items] of Object.entries(initialMenu)) {
      const categoryItems = items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query)
      )

      if (categoryItems.length > 0) {
        filtered[category] = categoryItems
      }
    }

    return filtered
  }, [initialMenu, searchQuery])

  const displayCategories = searchQuery
    ? Object.keys(filteredMenu)
    : initialCategories
  const currentMenu = searchQuery ? filteredMenu : initialMenu

  const handleAddItem = (item: MenuItem) => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
    })

    toast({
      description: `${item.name} đã được thêm vào giỏ hàng`,
      duration: 2000,
    })
  }

  const handleCallStaff = async () => {
    try {
      await fetch('/api/call-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableNumber: customerInfo?.tableNumber,
          reason: 'Customer called',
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

  const handleCheckout = () => {
    if (items.length === 0) {
      toast({
        description: 'Vui lòng thêm món vào giỏ hàng',
        variant: 'destructive',
      })
      return
    }

    router.push('/checkout')
  }

  if (!customerInfo) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95 pb-28">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-gradient-to-b from-card to-card/95 border-b border-border/50 backdrop-blur-sm shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Quán Ăn
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                <span className="font-semibold">Bàn {customerInfo.tableNumber}</span> • {customerInfo.name}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/customer-info')}
              className="text-muted-foreground hover:text-foreground hover:bg-secondary/50 h-10 w-10 rounded-full"
            >
              <AlertCircle className="w-5 h-5" />
            </Button>
          </div>

          {/* Enhanced Search Bar */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                placeholder="Tìm kiếm món ăn..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  if (displayCategories.length > 0) {
                    setActiveTab(displayCategories[0])
                  }
                }}
                className="w-full pl-12 pr-12 py-3 bg-background border-2 border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      {displayCategories.length > 0 && (
        <div className="sticky top-20 z-40 bg-gradient-to-b from-card to-background/50 border-b border-border/50 backdrop-blur-sm">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="max-w-6xl mx-auto"
          >
            <TabsList className="w-full h-auto gap-0 bg-transparent rounded-none border-0 justify-start overflow-x-auto px-4 py-0 flex-nowrap">
              {displayCategories.map((cat, idx) => (
                <TabsTrigger
                  key={cat}
                  value={cat}
                  className="relative rounded-none flex-shrink-0 text-muted-foreground data-[state=active]:text-foreground font-semibold py-4 px-3 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-1 after:bg-gradient-to-r after:from-primary after:to-accent after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform after:duration-300 hover:text-foreground"
                >
                  {cat}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      )}

      {/* Menu Items */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {displayCategories.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-xl font-semibold text-foreground">
                Không tìm thấy món ăn
              </p>
              <p className="text-muted-foreground mt-2">
                Hãy thử tìm kiếm từ khóa khác
              </p>
              <Button
                onClick={() => setSearchQuery('')}
                variant="outline"
                className="mt-4 border-primary text-primary hover:bg-primary/10"
              >
                Xóa Tìm Kiếm
              </Button>
            </div>
          </div>
        ) : (
          displayCategories.map((category) => (
            <div key={category} id={category} className="mb-12">
              <Tabs value={activeTab}>
                <TabsContent value={category} className="space-y-0 border-0">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                      {category}
                    </h2>
                    <div className="h-1 w-16 bg-gradient-to-r from-primary to-accent rounded-full mt-2" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {currentMenu[category]?.map((item) => (
                      <MenuItemCard
                        key={item.id}
                        id={item.id}
                        name={item.name}
                        price={item.price}
                        description={item.description}
                        image={item.image}
                        onAddClick={() => handleAddItem(item)}
                      />
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          ))
        )}
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-card to-card/95 border-t-2 border-border/50 backdrop-blur-md p-4 shadow-2xl">
        <div className="max-w-6xl mx-auto flex gap-3">
          <Button
            variant="outline"
            className="flex-1 h-14 border-2 border-border bg-background hover:bg-secondary/70 hover:border-primary/50 text-foreground font-semibold text-base transition-all duration-200 rounded-lg"
            onClick={() => setShowCallDialog(true)}
          >
            <Phone className="w-5 h-5 mr-2" />
            Gọi Nhân Viên
          </Button>

          <Button
            onClick={handleCheckout}
            className="flex-1 h-14 bg-gradient-to-r from-primary to-accent hover:shadow-xl hover:scale-105 text-primary-foreground font-semibold text-base relative transition-all duration-200 rounded-lg"
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Đặt Món
            {getTotalItems() > 0 && (
              <span className="absolute top-1 right-3 bg-white text-primary font-bold rounded-full w-7 h-7 flex items-center justify-center text-sm shadow-lg animate-pulse">
                {getTotalItems()}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Call Staff Dialog */}
      <AlertDialog open={showCallDialog} onOpenChange={setShowCallDialog}>
        <AlertDialogContent>
          <AlertDialogTitle>Gọi nhân viên?</AlertDialogTitle>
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
