# Website trang sức và quà tặng phong thủy

Web tĩnh, chạy trên GitHub Pages hoặc bất kỳ hosting nào. Các trang web nằm ở gốc kho (máy tự dựng, đừng sửa tay). Mã nguồn nằm trong `nguon/`.

## Bật GitHub Pages
1. Settings > General > Danger Zone > Change visibility > Public (gói GitHub miễn phí chỉ cho Pages với kho công khai).
2. Settings > Pages > Source: Deploy from a branch > `main`, thư mục `/ (root)` > Save.

## Sửa nội dung
Làm trong thư mục `nguon/`.
- `site.config.json`: tên shop, Zalo, điện thoại, địa chỉ, mã số thuế, tên miền, mã GA4, giá từng loại hạt.
- `data.mjs`: sản phẩm, bài viết, câu hỏi thường gặp. Mỗi sản phẩm nhận thêm `xuly`, `xuatxu`, `kiemdinh` cho bảng lý lịch.
- Chạy `npm install` rồi `npm run build`. `npm run anh` dựng lại ảnh 3D (cần Playwright và Pillow).

## Khi mở bán thật
Đổi `demo` thành `false`: bỏ dải "Bản dựng thử", bỏ noindex để Google lập chỉ mục, thêm giá vào dữ liệu có cấu trúc.
Khi có tên miền: điền `domain`, trỏ DNS, rồi gửi `sitemap.xml` lên Google Search Console.

GitHub Pages không dành cho trang bán hàng thương mại, nên chuyển hosting trước khi nhận đơn hoặc chạy quảng cáo.
