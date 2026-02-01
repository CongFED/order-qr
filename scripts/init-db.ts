import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clear existing data
  await prisma.order.deleteMany({})
  await prisma.menuItem.deleteMany({})

  // Seed menu items
  const menuItems = await prisma.menuItem.createMany({
    data: [
      // Appetizers
      {
        category: 'Khai vị',
        name: 'Nem Nướng Cuốn',
        price: 45000,
        description: 'Nem nướng ngoài vàng giòn, ruốc thơm, cuốn bánh tráng nóng',
        image: '/images/nem-nuong.jpg',
      },
      {
        category: 'Khai vị',
        name: 'Gỏi Cuốn Tôm Thịt',
        price: 35000,
        description: 'Gỏi cuốn tôm tươi, thịt chín, rau xanh, mềm dẻo',
        image: '/images/goi-cuon.jpg',
      },
      // Main courses
      {
        category: 'Cơm - Mì',
        name: 'Cơm Tấm Sườn Nướng',
        price: 55000,
        description: 'Cơm tấm thơm, sườn nướng ngoài vàng, trứng ốp la',
        image: '/images/com-tam.jpg',
      },
      {
        category: 'Cơm - Mì',
        name: 'Mì Xào Hải Sản Đặc Biệt',
        price: 65000,
        description: 'Mì xào cay với tôm, mực, cua, giá đỗ, hành tây',
        image: '/images/mi-xao.jpg',
      },
      {
        category: 'Cơm - Mì',
        name: 'Phở Bò Truyền Thống',
        price: 50000,
        description: 'Phở nước dùi xương heo cốt 8 tiếng, thịt bò tươi, nui',
        image: '/images/pho-bo.jpg',
      },
      // Soups
      {
        category: 'Canh - Soup',
        name: 'Canh Chua Cá Đặc Biệt',
        price: 60000,
        description: 'Canh chua cá với cả cua, nước cốt chua cay, rau thơm',
        image: '/images/canh-chua.jpg',
      },
      {
        category: 'Canh - Soup',
        name: 'Miso Soup Nhật Bản',
        price: 35000,
        description: 'Miso soup truyền thống Nhật với tofu, rong biển, nấm',
      },
      // Beverages
      {
        category: 'Đồ Uống',
        name: 'Cà Phê Đen Đá',
        price: 15000,
        description: 'Cà phê đen thơm Cô Giang, đá sạch lạnh',
      },
      {
        category: 'Đồ Uống',
        name: 'Trà Chanh Tươi',
        price: 20000,
        description: 'Trà chanh tươi, lạnh mát, chua ngọt vừa phải',
      },
      {
        category: 'Đồ Uống',
        name: 'Sinh Tố Xoài Tươi',
        price: 35000,
        description: 'Sinh tố xoài ngon lành, kèm đá và sữa đặc',
      },
    ],
  })

  console.log(`✅ Created ${menuItems.count} menu items`)
  console.log('✅ Database initialized successfully')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
