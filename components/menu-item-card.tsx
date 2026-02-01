'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Star } from 'lucide-react'

interface MenuItemCardProps {
  id: number
  name: string
  price: number
  description?: string
  image?: string
  rating?: number
  onAddClick: () => void
}

export function MenuItemCard({
  id,
  name,
  price,
  description,
  image,
  rating,
  onAddClick,
}: MenuItemCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group cursor-pointer border-border/50 hover:border-primary/50 h-full flex flex-col">
      {/* Image Container */}
      <div className="relative w-full h-48 bg-gradient-to-br from-primary/10 via-accent/5 to-primary/10 overflow-hidden flex-shrink-0">
        {image ? (
          <img
            src={image || "/placeholder.svg"}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
            <div className="text-6xl drop-shadow-lg">🍜</div>
          </div>
        )}

        {/* Price Badge */}
        <div className="absolute top-3 right-3 bg-gradient-to-r from-primary to-accent text-primary-foreground px-3 py-1 rounded-full text-sm font-bold shadow-lg">
          ₫{price.toLocaleString('vi-VN')}
        </div>

        {/* Rating Badge */}
        {rating && (
          <div className="absolute bottom-3 left-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
            <Star className="w-3 h-3 fill-current" />
            {rating.toFixed(1)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-grow flex flex-col">
        <h3 className="font-bold text-foreground line-clamp-2 mb-2 text-base group-hover:text-primary transition-colors">
          {name}
        </h3>

        {description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed flex-grow">
            {description}
          </p>
        )}

        {/* Add Button */}
        <Button
          onClick={onAddClick}
          className="w-full bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:scale-105 text-primary-foreground font-semibold py-2.5 rounded-lg transition-all duration-200"
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          Thêm Vào Giỏ
        </Button>
      </div>
    </Card>
  )
}
