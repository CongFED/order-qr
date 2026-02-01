#!/bin/bash

echo "🔧 Setting up QR Menu Database..."

# Generate Prisma client
echo "📦 Generating Prisma client..."
npx prisma generate

# Create/migrate database
echo "🗄️ Creating database schema..."
npx prisma migrate dev --name init || npx prisma db push

# Seed database with sample data
echo "🌱 Seeding database with menu items..."
npx ts-node scripts/init-db.ts

echo "✅ Database setup complete!"
echo "🚀 You can now run: npm run dev"
