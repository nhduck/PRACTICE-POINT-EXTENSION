# DRL Form Filler

Tiện ích trình duyệt điền Google Form bằng AI, dành cho sinh viên. Tiện ích **chỉ điền, không bao giờ tự bấm Gửi**: bạn kiểm tra lại rồi tự gửi.

*English: a browser extension that fills Google Forms with AI. It only fills and never submits. The UI has Vietnamese and English.*

## Tính năng
- Điền câu trắc nghiệm, hộp kiểm, danh sách thả xuống, câu trả lời ngắn và đoạn văn.
- Tự tick ô "Ghi lại email của tôi" của Google Form.
- Lưu nhiều hồ sơ sinh viên (họ tên, MSSV, khoa, lớp, email, email sinh viên), xuất và nhập hồ sơ ra file JSON.
- Câu AI chưa chắc được tô viền cam trên form, có nút **Hỏi lại** từng câu.
- Form nhiều trang: nút "Sang trang sau và điền tiếp", có thể bật tự sang trang (chỉ khi trang đã điền đủ).
- Phím tắt **Alt+Shift+F** để mở và điền ngay.
- Hiện số token đã dùng, nhật ký từng lần điền (tùy chọn), giao diện sáng/tối theo máy, tiếng Việt và tiếng Anh.

## Cài đặt
Tiện ích chưa có trên cửa hàng, cài bằng thư mục mã nguồn:

- **Chrome, Edge, Cốc Cốc, Brave:** mở `chrome://extensions` (Edge: `edge://extensions`), bật *Developer mode*, bấm *Load unpacked* và chọn thư mục này.
- **Firefox (115+):** mở `about:debugging#/runtime/this-firefox`, bấm *Load Temporary Add-on* và chọn `manifest.json`. Sau đó vào `about:addons` → tiện ích → *Permissions* và bật quyền cho các trang API, vì Firefox không tự cấp.

Khi cập nhật mã nguồn, bấm nút ↻ (Reload) của tiện ích ở trang quản lý tiện ích.

## Lấy API key miễn phí
1. Vào [Google AI Studio](https://aistudio.google.com/apikey) và đăng nhập bằng tài khoản Google.
2. Bấm **Create API key** rồi chép key.
3. Mở tiện ích, bấm nút bánh răng, dán key vào ô **API key** và bấm **Lưu**.

Tiện ích tự nhận ra nhà cung cấp từ phần đầu của key:

| Phần đầu key | Nhà cung cấp |
|---|---|
| `AIza`, `AQ.` | Google Gemini |
| `sk-ant-` | Anthropic |
| `sk-or-` | OpenRouter |
| `gsk_` | Groq |
| `xai-` | xAI |
| `sk-` | OpenAI |

DeepSeek, Mistral hoặc key không nhận ra: chọn **Nhà cung cấp** trong Cài đặt → Nâng cao. Ô **Model AI** để *Tự động* thì tiện ích chọn model rẻ và nhanh của key đó.

## Cách dùng
1. Mở Google Form.
2. Bấm biểu tượng tiện ích rồi bấm **Fill**, hoặc nhấn **Alt+Shift+F**.
3. Xem các câu có viền cam hoặc đỏ, bấm **Hỏi lại** nếu cần, rồi tự bấm **Gửi**.

Đổi phím tắt ở `chrome://extensions/shortcuts` (Firefox: `about:addons` → bánh răng → *Manage Extension Shortcuts*).

## Riêng tư
Tóm tắt: thông tin sinh viên **không bao giờ gửi cho AI**, chỉ câu hỏi của form được gửi tới nhà cung cấp AI mà bạn chọn. Chi tiết ở [PRIVACY.md](PRIVACY.md).

## Giới hạn
- Chưa hỗ trợ câu dạng lưới, ngày/giờ, tải file và lựa chọn "Khác".
- Câu hỏi dài hơn 500 ký tự và đáp án dài hơn 400 ký tự được cắt bớt trước khi gửi cho AI.
- Google có thể đổi giao diện Google Form bất cứ lúc nào, khi đó cách đọc và điền form cần sửa lại (thư mục `src/page/`).
- AI có thể trả lời sai. Luôn kiểm tra trước khi gửi.
- Thông báo lỗi từ AI hiện chỉ có tiếng Việt.

## Cấu trúc
Không cần build, không có thư viện ngoài. Mỗi file làm một việc, nạp theo thứ tự trong `popup.html`.

```
manifest.json            Khai báo tiện ích (Manifest V3)
popup.html               Khung giao diện popup và bộ icon
styles/popup.css         Toàn bộ CSS, gồm chế độ tối
src/
  i18n.js                Chữ tiếng Việt và tiếng Anh
  background.js          Phím tắt Alt+Shift+F
  ai/
    providers.js         Danh sách nhà cung cấp, nhận ra nhà cung cấp từ key
    prompt.js            Soạn prompt, đổi câu trả lời của AI thành giá trị điền
    read-json.js         Đọc JSON trả về từ API, báo lỗi dễ hiểu
    models.js            Lấy danh sách model, chọn model rẻ và nhanh
    request.js           Gọi API, thử lại khi quá tải, đếm token
  page/                  Hàm chạy bên trong trang Google Form
    extract.js           Đọc câu hỏi
    fill.js              Điền câu trả lời
    email-record.js      Tick ô "ghi lại email"
    review-marks.js      Tô viền câu nên xem lại
    pages.js             Nút Tiếp của form nhiều trang (không bao giờ bấm Gửi)
  popup/                 Giao diện popup
    dom.js               Hàm nhỏ dùng chung
    views.js             Chuyển màn hình
    intro.js             Giới thiệu lần đầu
    summary.js           Thẻ sinh viên
    settings.js          Cài đặt AI, tùy chọn, nút Lưu
    profiles.js          Nhiều hồ sơ
    profile-io.js        Xuất / nhập hồ sơ
    language.js          Đổi ngôn ngữ
    log.js               Nhật ký
    footer.js            Dòng phiên bản và tác giả
    main.js              Khởi động popup (nạp sau cùng)
  fill/                  Luồng điền form
    state.js             Biến dùng chung, nút Hủy
    steps.js             Ba bước tiến trình
    tokens.js            Đếm token
    read-page.js         Đọc câu hỏi của trang
    split-questions.js   Tách câu điền tại máy và câu hỏi AI, chia phần
    fill-queue.js        Điền dần khi từng phần AI trả lời
    ask-ai.js            Hỏi AI song song, hỏi lại câu còn thiếu
    fill-page.js         Điền một trang (gọi các file trên)
    review.js            Danh sách "Câu nên xem lại" và nút Hỏi lại
    next-page.js         Bấm "Tiếp" và đợi trang sau
    fill-flow.js         Nút Fill và Sang trang sau
```

Các file trong `src/page/` được chạy trong trang Google Form bằng `chrome.scripting.executeScript`, nên mỗi hàm phải tự chứa, không dùng biến bên ngoài. Google đổi giao diện form thì sửa ở đây.

## Giấy phép
[MIT](LICENSE) © 2026 nhduck · https://github.com/nhduck