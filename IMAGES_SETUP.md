# Hướng Dẫn Hình Ảnh Menu

## Các Hình Ảnh Mặc Định

Hệ thống đã có 6 hình ảnh mặc định cho các món ăn phổ biến:

### 🖼️ Danh Sách Hình Ảnh

| Tên File | Vị Trí | Và Mục Đích |
|---------|--------|-----------|
| `nem-nuong.jpg` | `/public/images/nem-nuong.jpg` | Nem nướng cuốn |
| `goi-cuon.jpg` | `/public/images/goi-cuon.jpg` | Gỏi cuốn tôm thịt |
| `com-tam.jpg` | `/public/images/com-tam.jpg` | Cơm tấm sườn nướng |
| `mi-xao.jpg` | `/public/images/mi-xao.jpg` | Mì xào hải sản |
| `pho-bo.jpg` | `/public/images/pho-bo.jpg` | Phở bò truyền thống |
| `canh-chua.jpg` | `/public/images/canh-chua.jpg` | Canh chua cá đặc biệt |

## Cách Sử Dụng Hình Ảnh

### 1. **Tự Động (Default)**
Các hình ảnh đã được thêm vào database khi chạy `init-db.ts`:
```bash
npx ts-node scripts/init-db.ts
```

### 2. **Thêm Hình Ảnh Qua Admin Panel**

Khi thêm mon mới từ `/admin/menu`:
1. Nhập tên, giá, mô tả
2. Dán link hình ảnh từ:
   - URL trực tiếp (Imgur, Cloudinary, etc.)
   - Link từ `/public/images/`

Ví dụ:
```
https://example-domain.com/images/mon-an.jpg
/images/mon-an.jpg
```

### 3. **Upload Hình Ảnh Mới**

#### Cách 1: Upload vào thư mục `/public/images/`
1. Tải file JPG/PNG lên thư mục `/public/images/`
2. Sử dụng đường dẫn `/images/filename.jpg` khi thêm menu item

#### Cách 2: Sử dụng Cloudinary hoặc Imgur
1. Upload hình ảnh lên dịch vụ
2. Copy link
3. Dán vào admin panel

## Yêu Cầu Hình Ảnh

### Kích Thước
- **Tối ưu**: 800x600px trở lên
- **Tối thiểu**: 400x300px
- **Tỷ lệ**: 4:3 hoặc 16:9 (flexible)

### Định Dạng
- **Được hỗ trợ**: JPG, PNG, WebP
- **Tối ưu**: JPG (nhẹ nhất)
- **Chất lượng**: 80-90% để cân bằng chất lượng vs file size

### File Size
- **Tối ưu**: 100-300KB
- **Tối đa**: 2MB

## Cấu Hình CDN (Tùy Chọn)

Nếu sử dụng Vercel Blob Storage:

```typescript
// Trong admin menu management
const uploadToBlob = async (file) => {
  const blob = await put(file.name, file, {
    access: 'public',
  });
  return blob.url;
}
```

## Fallback Emoji

Nếu hình ảnh không load, hệ thống sẽ hiển thị emoji 🍜 thay thế:

```tsx
{item.image ? (
  <img src={item.image} alt={item.name} />
) : (
  <div>🍜</div>
)}
```

Bạn có thể tùy chỉnh emoji cho từng category:

```typescript
const categoryEmojis = {
  'Khai vị': '🥢',
  'Cơm - Mì': '🍚',
  'Canh - Soup': '🍲',
  'Đồ Uống': '🥤',
}
```

## Tối Ưu Hiệu Suất

### Lazy Loading
Tất cả hình ảnh được tải lazy:
```tsx
<img src={image} loading="lazy" />
```

### Image Optimization
- Sử dụng Next.js Image component (tùy chọn):
```tsx
import Image from 'next/image'
<Image src={image} alt={name} width={400} height={300} />
```

### Caching
- Hình ảnh static cache bởi Vercel CDN
- Thời gian cache: 1 năm

## Ví Dụ Thêm Menu Item

### Database (Prisma)
```sql
INSERT INTO MenuItem (category, name, price, description, image)
VALUES (
  'Khai vị',
  'Tôm Chiên Giòn',
  45000,
  'Tôm tươi chiên giòn vàng ươi',
  '/images/tom-chien.jpg'
);
```

### Admin Panel
1. Vào `/admin/menu`
2. Click "+ Thêm Món"
3. Nhập thông tin:
   - **Tên**: Tôm Chiên Giòn
   - **Giá**: 45000
   - **Mô tả**: Tôm tươi chiên giòn vàng ươi
   - **Hình ảnh**: `/images/tom-chien.jpg`
4. Click "Thêm"

## Xử Lý Lỗi Hình Ảnh

### Hình ảnh không load
```tsx
<img 
  src={image} 
  onError={(e) => {
    e.target.style.display = 'none';
  }}
/>
```

### 404 - File không tìm thấy
Kiểm tra:
1. Đường dẫn file chính xác
2. File tồn tại trong `/public/images/`
3. Tên file (case-sensitive)

### Slow loading
- Nén hình ảnh (TinyPNG, ImageOptim)
- Sử dụng WebP format
- Upload lên CDN

## Công Cụ Hữu Ích

### Nén Ảnh
- [TinyPNG](https://tinypng.com)
- [ImageOptim](https://imageoptim.com)
- [Squoosh](https://squoosh.app)

### Lưu Trữ
- [Cloudinary](https://cloudinary.com) - Free tier 25GB
- [Imgur](https://imgur.com) - Simple, fast
- [Vercel Blob](https://vercel.com/blob) - Tích hợp Vercel

### Thiết Kế
- [Figma](https://figma.com) - Design mockups
- [Unsplash](https://unsplash.com) - Stock photos
- [Pexels](https://pexels.com) - Free images

## Cập Nhật Hình Ảnh

Để thay đổi hình ảnh menu item hiện tại:

### Cách 1: Admin Panel
1. Vào `/admin/menu`
2. Tìm mon cần chỉnh
3. Click "Sửa"
4. Thay link hình ảnh
5. Click "Lưu"

### Cách 2: Direct Database Update
```sql
UPDATE MenuItem 
SET image = '/images/new-image.jpg' 
WHERE name = 'Nem Nướng Cuốn';
```

## Best Practices

✅ **Nên làm**
- Sử dụng hình ảnh chất lượng cao
- Nén trước khi upload
- Đặt tên file rõ ràng, tiếng Anh
- Sử dụng cùng tỷ lệ cho tất cả items
- Test hình ảnh trên mobile

❌ **Không nên**
- Upload hình ảnh quá lớn
- Sử dụng link tạm thời (expired)
- Trộn lẫn hình ảnh khác kích thước
- Quên backup hình ảnh
- Không test trước khi publish

## Hỗ Trợ

Nếu gặp vấn đề với hình ảnh:
1. Kiểm tra console browser (F12)
2. Xem Network tab để kiểm tra request
3. Kiểm tra file size & format
4. Thử link khác hoặc host khác

---

**Updated**: February 2025
**Version**: 1.0
