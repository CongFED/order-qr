// Utility functions for order management

export function formatVietnamPrice(price: number): string {
  return `₫${price.toLocaleString('vi-VN')}`
}

export function formatVietnamDateTime(date: Date): string {
  return new Date(date).toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    NEW: 'Đơn Mới',
    PREPARING: 'Đang Chuẩn Bị',
    DONE: 'Hoàn Tất',
  }
  return labels[status] || status
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    NEW: 'destructive',
    PREPARING: 'warning',
    DONE: 'success',
  }
  return colors[status] || 'default'
}

export function generateOrderNumber(): number {
  return Math.floor(Math.random() * 1000000)
}

export function calculateOrderTotal(items: any[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

// Voice notification message generator
export function generateVoiceMessage(tableNumber: number, customerName?: string): string {
  if (customerName) {
    return `Có đơn mới từ bàn ${tableNumber}. Khách hàng ${customerName}`
  }
  return `Có đơn mới từ bàn ${tableNumber}`
}

// Format order items for display
export function formatOrderItems(items: any[]): string {
  return items.map((item) => `${item.quantity}x ${item.name}`).join(', ')
}
