# Quyền riêng tư

DRL Form Filler không có máy chủ riêng, không thu thập dữ liệu và không có phân tích hay theo dõi.

## Lưu ở đâu
Mọi thứ lưu trong bộ nhớ của tiện ích trên trình duyệt của bạn (`chrome.storage.local`): API key, cài đặt, hồ sơ sinh viên, nhật ký (nếu bật) và tổng số token. Dữ liệu này không được mã hóa riêng, ai dùng được trình duyệt của bạn thì có thể đọc được. Gỡ tiện ích là xóa hết.

## Gửi đi đâu
Chỉ gửi tới **nhà cung cấp AI mà bạn chọn** (Google Gemini, OpenAI, Anthropic, OpenRouter, Groq, xAI, DeepSeek hoặc Mistral), bằng API key của bạn:
- **Có gửi:** tiêu đề câu hỏi và các lựa chọn của form đang mở.
- **Không bao giờ gửi:** họ tên, MSSV, khoa, lớp, email, email sinh viên. Câu hỏi về thông tin cá nhân được điền ngay trên máy. Với câu khó nhận ra, AI chỉ trả lời "câu này hỏi trường nào" và tiện ích tự điền giá trị trên máy.

Dữ liệu gửi cho nhà cung cấp AI tuân theo chính sách của nhà cung cấp đó.

## Nhật ký và file xuất
- Nhật ký chỉ lưu trên máy, giữ 10 lần gần nhất, tắt mặc định. Nhật ký không ghi API key, thông tin sinh viên hay câu trả lời; nếu thông báo lỗi lỡ chứa các giá trị này thì chúng bị thay bằng `***`.
- File "Xuất hồ sơ" chứa thông tin sinh viên nhưng không có API key. Cẩn thận khi gửi file này cho người khác.

## Quyền tiện ích xin
| Quyền | Để làm gì |
|---|---|
| `storage` | Lưu cài đặt và hồ sơ trên máy |
| `activeTab` | Chỉ đọc và điền tab bạn đang mở, khi bạn bấm Fill hoặc phím tắt |
| `scripting` | Chạy hàm đọc và điền form trong tab đó |
| `docs.google.com/forms/*` | Chỉ trang Google Form: để vẫn điền tiếp được sau khi form sang trang sau (Firefox bỏ quyền `activeTab` mỗi khi trang tải lại) |
| Các địa chỉ API (`api.openai.com`, `generativelanguage.googleapis.com`...) | Gọi AI trực tiếp từ trình duyệt |

Tiện ích không xin quyền đọc mọi trang web, không tự chạy trên trang nào và chỉ làm việc khi bạn bấm Fill hoặc phím tắt.