# 📝 Ứng dụng Thi Thử Tốt Nghiệp THPT Quốc Gia - Môn Tiếng Anh (2026)

Hệ thống thi thử trực tuyến dành cho kỳ thi tốt nghiệp THPT Quốc Gia môn Tiếng Anh. Ứng dụng được thiết kế tối ưu trên giao diện máy tính với bộ đề thi chuẩn 40 câu hỏi, hỗ trợ các tính năng chống gian lận nghiêm ngặt, dịch thuật từ vựng trực quan và bảng xếp hạng thành tích thời gian thực.

---

## 🚀 Tính năng nổi bật

### 1. Trải nghiệm làm bài tối ưu trên máy tính
- **Giao diện Split-View (Chia đôi màn hình)**: Cố định bài đọc/điền từ bên trái và danh sách câu hỏi trắc nghiệm bên phải.
- **Tự động cuộn thông minh**: Khi bấm vào một câu hỏi ở bên phải, hệ thống sẽ tự động cuộn màn hình bên trái tới phần văn bản đọc hiểu tương ứng.
- **Font chữ tiêu chuẩn**: Sử dụng font chữ **Times New Roman** chính thống tương tự đề thi thật, mang lại trải nghiệm quen thuộc cho thí sinh.

### 2. Dịch thuật từ vựng trực quan (Physical Marker)
- **Tô màu Highlighter**: Các từ vựng quan trọng hoặc khó trong bài đọc được đánh dấu bằng hiệu ứng bút dạ quang (Xanh lá / Cyan).
- **Tra cứu nhanh (Tooltip)**: Di chuột vào từ vựng được đánh dấu để hiển thị nghĩa tiếng Việt ngay lập tức dạng bong bóng nổi.

### 3. Hệ thống chống gian lận phòng thi nghiêm ngặt
- **Khóa toàn màn hình (Fullscreen)**: Thí sinh phải đồng ý vào chế độ Toàn màn hình mới có thể bắt đầu làm bài.
- **Chặn các phím tắt và chuột**:
  - Vô hiệu hóa chuột phải (Context menu).
  - Vô hiệu hóa bôi đen chọn văn bản (Text selection).
  - Khóa các phím chức năng nhà phát triển: `F12`, `Ctrl+Shift+I`, `Ctrl+Shift+J`, `Ctrl+Shift+C`.
  - Khóa xem mã nguồn: `Ctrl+U`.
  - Khóa sao chép, cắt và dán: `Ctrl+C`, `Ctrl+X`, `Ctrl+V`.
- **Giám sát tiêu điểm**: Cảnh báo tức thì nếu thí sinh chuyển tab, thu nhỏ trình duyệt, hoặc thoát chế độ toàn màn hình.
- **Tự động nộp bài**: Giới hạn tối đa **3 lần cảnh báo**, quá số lần này hệ thống sẽ tự động hủy kết quả (điểm 0.0) và tự động nộp bài.

### 4. Chặn thiết bị di động & Máy tính bảng (Mobile Block)
- **Yêu cầu phần cứng**: Để đảm bảo trải nghiệm hiển thị đề bài tốt nhất (Split-View) và tuân thủ quy chế phòng thi, ứng dụng **không cho phép thiết bị di động (Mobile / Tablet)** tham gia thi.
- **Cơ chế hoạt động**: Sử dụng UserAgent và kích thước khung hình (dưới 1024px) để chặn truy cập. Khi phát hiện thiết bị không hợp lệ, màn hình khóa đỏ cảnh báo "Thiết bị không hỗ trợ" sẽ hiển thị đè lên toàn bộ giao diện và tạm dừng bài thi đang chạy.

### 5. Xáo trộn đáp án & Bảng xếp hạng trực tuyến
- **Xáo trộn ngẫu nhiên**: Thứ tự lựa chọn (A, B, C, D) của các câu hỏi được xáo trộn ngẫu nhiên cho mỗi lượt thi để chống chép đáp án, trong khi khóa đáp án gốc vẫn được bảo toàn để chấm điểm chính xác.
- **Bảng xếp hạng (Leaderboard)**: Lưu kết quả làm bài trực tiếp vào `localStorage` của trình duyệt. Sắp xếp thứ tự ưu tiên: Điểm cao nhất -> Thời gian làm bài ngắn nhất -> Thời gian nộp bài mới nhất.

---

## 🛠️ Công nghệ sử dụng
- **Ngôn ngữ**: HTML5, CSS3, JavaScript (ES6+).
- **Styling**: Sử dụng Vanilla CSS thuần túy tối ưu tốc độ tải trang, hiệu ứng Blur, Glassmorphism, và chuyển động mượt mà.
- **Đóng gói / Dev Server**: Node.js & npm (Vite / Dev Server cơ bản).

---

## 📂 Cấu trúc thư mục

```text
English-TotNghiep/
├── assets/
│   ├── css/
│   │   └── styles.css      # Toàn bộ mã nguồn CSS giao diện sáng, font chữ và hiệu ứng
│   └── js/
│       ├── app.js          # Logic điều khiển, chống gian lận, bảng xếp hạng, chặn di động
│       └── questions.js    # Dữ liệu 40 câu hỏi thi, bài đọc, từ vựng và đáp án gốc
├── index.html              # Trang cấu trúc giao diện chính (nhập thông tin, phòng thi, kết quả)
├── package.json            # Cấu hình dự án và scripts khởi chạy dev server
└── README.md               # Tài liệu hướng dẫn sử dụng dự án
```

---

## ⚙️ Hướng dẫn cài đặt & Khởi chạy

### Yêu cầu hệ thống
- Máy tính đã cài đặt **Node.js** (Phiên bản 16 trở lên).

### Các bước khởi chạy:

1. **Cài đặt thư viện dependencies** (nếu có):
   ```bash
   npm install
   ```

2. **Khởi chạy chế độ phát triển (Development Server)**:
   ```bash
   npm run dev
   ```

3. **Mở trình duyệt**:
   Truy cập vào địa chỉ local hiển thị trên terminal (thường là `http://localhost:3000` hoặc `http://localhost:5173`).

---

## 📝 Quy tắc tính điểm & Đề thi
- **Tổng số câu hỏi**: 40 câu hỏi (trắc nghiệm 4 lựa chọn).
- **Thang điểm**: 10.0 (Mỗi câu trả lời đúng được cộng 0.25 điểm).
- **Thời gian giới hạn**: 50 phút (3000 giây).
- **Leaderboard**: Tự động lọc ra top 10 thí sinh có điểm số cao nhất hiển thị trên màn hình kết quả sau khi nộp bài thi.
