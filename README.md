# Portfolio - Dương Quốc Huy

## Cấu Trúc Thư Mục

```
portfolio/
├── index.html              # Trang chính
├── css/
│   └── style.css           # Styles (Brutalist Dark Mode)
├── js/
│   └── main.js             # GSAP Animations
├── pdfs/                   # Thư mục chứa PDF bài tập
│   ├── BaiTap1_DuongQuocHuy_25022866.pdf
│   ├── Bai2_DuongQuocHuy_25022866.pdf
│   ├── Baitap3_DuongQuocHuy_25022866.pdf
│   ├── BaiTap4_DuongQuocHuy_25022866.pdf
│   ├── BaiTap5_DuongQuocHuy_25022866.pdf
│   ├── BaiTap6_DuongQuocHuy_25022866.pdf
│   └── BaiTap7_DuongQuocHuy_25022866.pdf
└── README.md               # File này
```

## Cách Sử Dụng

### Bước 1: Copy PDF vào thư mục `pdfs/`
Copy 7 file PDF bài tập vào thư mục `portfolio/pdfs/`

### Bước 2: Mở trình duyệt
Mở file `index.html` trực tiếp trong trình duyệt

### Bước 3: Preview
Hoặc chạy lệnh trong terminal:
```bash
# Nếu có Python
python -m http.server 8000

# Nếu có Node.js
npx serve .
```

Sau đó mở `http://localhost:8000`

## Tính Năng

- **Dark Mode Brutalist** - Giao diện tối với hiệu ứng CRT
- **GSAP Animations** - Hiệu ứng cuộn mượt mà
- **Download PDF** - Tải trực tiếp 7 bài tập
- **Responsive** - Hiển thị tốt trên mọi thiết bị
- **Reduced Motion** - Hỗ trợ người dùng nhạy cảm với chuyển động

## Technologies

- HTML5
- CSS3 (Custom Properties, Grid, Flexbox)
- JavaScript (ES6+)
- GSAP 3.12 (ScrollTrigger)
- Google Fonts (Archivo Black, JetBrains Mono)
