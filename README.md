# QR Menu & Ordering System - Quán Ăn

A mobile-first QR menu and ordering web app for restaurants built with Next.js, SSR, and shadcn/ui.

## Features

### Customer Side
- **QR Landing Page**: Customers scan QR code and enter name + table number
- **Menu Display**: SSR-rendered menu with category tabs (Khai vị, Cơm - Mì, Canh - Soup, Đồ Uống)
- **Shopping Cart**: Client-side cart with add/remove items
- **Order Placement**: Submit orders to kitchen via POST /api/order
- **Success Confirmation**: Order ID and estimated time display
- **Call Staff**: Button to summon staff from menu or success page
- **Edit Info**: Change name/table number anytime

### Admin/Kitchen Side
- **Real-time Dashboard**: `/admin` page with live order updates
- **Order Management**: View NEW → PREPARING → DONE status flow
- **Sound Notifications**: Voice (Vietnamese Text-to-Speech) or beep alerts for new orders
- **Order Polling**: 3-second polling mechanism for instant updates
- **Grouped by Table**: Orders organized by table number
- **Time Tracking**: Display when each order was placed

## Tech Stack

- **Framework**: Next.js 16 (App Router) with SSR
- **Database**: SQLite + Prisma ORM
- **UI**: shadcn/ui + Tailwind CSS
- **State Management**: Zustand (client-side cart)
- **Voice**: Browser Speech Synthesis API (Web Speech API)
- **Deployment**: Ready for Vercel

## Project Structure

```
/
├── app/
│   ├── page.tsx                  # Landing page (table info)
│   ├── menu/page.tsx             # Menu page (SSR)
│   ├── checkout/page.tsx         # Cart review
│   ├── success/page.tsx          # Order confirmation
│   ├── customer-info/page.tsx    # Edit customer info
│   ├── admin/page.tsx            # Admin dashboard (SSR initial load)
│   ├── api/
│   │   ├── menu/route.ts         # GET menu items
│   │   ├── order/route.ts        # POST order, GET order history
│   │   ├── call-staff/route.ts   # POST staff call
│   │   └── admin/orders/
│   │       ├── route.ts          # GET all orders
│   │       └── [id]/route.ts     # PATCH order status
│   └── layout.tsx                # Root layout
├── components/
│   ├── menu-client.tsx           # Menu component (client)
│   ├── admin-dashboard.tsx       # Admin dashboard (client)
│   └── ui/                       # shadcn/ui components
├── lib/
│   ├── db.ts                     # Prisma singleton
│   ├── store.ts                  # Zustand cart store
│   └── utils.ts                  # Utility functions
├── prisma/
│   └── schema.prisma             # Database schema
├── scripts/
│   └── init-db.ts                # Database seed script
└── env.example                   # Environment template
```

## Setup & Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd restaurant-qr-menu
```

### 2. Install Dependencies
```bash
npm install
# or
pnpm install
```

### 3. Setup Environment
```bash
cp env.example .env.local
```

The `.env.local` should contain:
```
DATABASE_URL="file:./prisma/dev.db"
```

### 4. Setup Database
```bash
# Generate Prisma client
npx prisma generate

# Create database tables
npx prisma migrate dev --name init

# Seed with sample menu data
npx ts-node scripts/init-db.ts
```

### 5. Run Development Server
```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Customer Flow
1. **Landing** (`/`): Enter name and table number
2. **Menu** (`/menu`): Browse categories, add items to cart
3. **Checkout** (`/checkout`): Review order, adjust quantities
4. **Success** (`/success`): Order confirmation with order ID

### Admin Flow
1. Navigate to `/admin` (no authentication - add if needed)
2. View orders grouped by status: NEW → PREPARING → DONE
3. Click "Bắt Đầu Chuẩn Bị" to mark order as preparing
4. Click "Hoàn Tất" when ready
5. Toggle sound notifications with the switch

### Features

**Sound Notifications**:
- Automatic Voice Announcement: "Có đơn mới từ bàn 5"
- Fallback Beep Sound (if Speech Synthesis unavailable)
- Toggle on/off with switch in admin dashboard

**Real-time Updates**:
- Client polls `/api/admin/orders` every 3 seconds
- New orders trigger sound notification
- Status changes reflected instantly

**Call Staff**:
- Available from menu and success pages
- Increments `staffCalls` counter on latest order
- Console logs for staff alerting system

## API Routes

### Menu
- `GET /api/menu` - Get all menu items grouped by category

### Orders
- `POST /api/order` - Create new order
- `GET /api/order?tableNumber=5` - Get order history for table

### Admin
- `GET /api/admin/orders` - Get all orders (for polling)
- `PATCH /api/admin/orders/:id` - Update order status

### Staff
- `POST /api/call-staff` - Call staff for table

## Database Schema

### MenuItem
- `id` (Int, PK)
- `category` (String) - Khai vị, Cơm - Mì, Canh - Soup, Đồ Uống
- `name` (String)
- `price` (Float)
- `description` (String?)
- `image` (String?) - URL to image
- `createdAt`, `updatedAt`

### Order
- `id` (Int, PK)
- `tableNumber` (Int)
- `customerName` (String)
- `items` (String) - JSON stringified array
- `status` (String) - NEW, PREPARING, DONE
- `totalAmount` (Float)
- `createdAt`, `updatedAt`
- `staffCalls` (Int)

## Voice Notification

The system uses the **Web Speech API** for Vietnamese voice announcements:

```javascript
const utterance = new SpeechSynthesisUtterance('Có đơn mới từ bàn 5')
utterance.lang = 'vi-VN'
window.speechSynthesis.speak(utterance)
```

Falls back to beep sound if Speech Synthesis is unavailable.

## Performance & SSR

- **Menu Page**: SSR for fast initial paint (cached 1 hour)
- **Admin Page**: SSR initial load, then client polling
- **API Routes**: Optimized queries with indexes on `status`, `tableNumber`, `createdAt`
- **Client Cart**: Zustand with localStorage persistence

## Future Enhancements

- [ ] Admin authentication/login
- [ ] Real POS integration (webhook)
- [ ] Order history & analytics
- [ ] Print receipts
- [ ] Multiple language support
- [ ] Table settings (capacity, location)
- [ ] Payment integration (cash/card)
- [ ] Estimated prep time calculation
- [ ] Customer notifications (SMS/email)
- [ ] Image uploading for menu items

## Deployment

### Vercel
```bash
vercel link
vercel env add DATABASE_URL
vercel deploy
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build
CMD ["npm", "start"]
```

## Notes

- Database is SQLite file-based (suitable for single restaurant)
- For larger deployments, migrate to PostgreSQL
- No authentication on admin dashboard - add Next Auth or similar for production
- Voice notifications work best on modern browsers (Chrome, Safari, Edge)
- Tested on mobile-first responsive design

## License

MIT
