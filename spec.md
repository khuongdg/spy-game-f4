# DỰ ÁN: SPYFALL - AI LÀ GIÁN ĐIỆP? (PHIÊN BẢN TỪ KHÓA)
Hãy khởi tạo và xây dựng hoàn chỉnh ứng dụng web mobile-first cho game **Spyfall - Ai là gián điệp?** tập trung trọn vẹn vào **Luồng 1: Chơi chung 1 máy (Pass & Play)**.

## 1. TECH STACK & PHONG CÁCH THIẾT KẾ
- **Framework:** Next.js (App Router), TypeScript, Tailwind CSS.
- **State Management:** Zustand (kết hợp `persist` với `sessionStorage` để giữ trạng thái ván đấu và điểm số tích lũy).
- **Animation:** Framer Motion (hiệu ứng lật thẻ bài 3D, chuyển màn hình mượt mà).
- **AI Integration:** Next.js API Route (`/api/generate-keywords`) sử dụng Google Gemini SDK (`@google/genai`, model `gemini-2.5-flash`) với Structured JSON Output để sinh cặp từ khóa tiếng Việt theo lô (5 cặp/lần) + kho từ dự phòng `fallbackKeywords.json` nếu mất mạng hoặc lỗi API.
- **UI/UX Style (Hoạt hình tươi sáng, hiện đại):**
  - Giao diện mobile-first (căn giữa khung tối đa `max-w-md` trên màn hình lớn), nền bầu trời xanh pastel / kem ấm áp.
  - Nút bấm 3D bóng bẩy (glossy buttons có viền đậm và đổ bóng đáy), avatar nhân vật chibi/cartoon dễ thương, font chữ bo tròn thân thiện (`Nunito` hoặc `Quicksand`), hỗ trợ tiếng Việt có dấu chuẩn xác.

## 2. CẤU TRÚC THƯ MỤC DỰ ÁN
Hãy tạo cấu trúc thư mục sạch sẽ, tách biệt logic và giao diện:
- `src/types/game.ts`: Định nghĩa types (`Player`, `Role`: `'CIVILIAN' | 'SPY' | 'MR_WHITE'`, `GamePhase`, `VoteOutcome`, `KeywordPair`, `GameSettings`).
- `src/data/fallbackKeywords.json`: 30 cặp từ khóa tiếng Việt chuẩn chia theo các chủ đề (*Ẩm thực, Địa danh, Đồ vật, Nghề nghiệp, Động vật*).
- `src/app/api/generate-keywords/route.ts`: API nhận `topic` và `usedWords[]`, gọi Gemini trả về mảng 5 cặp `{ civilianWord, spyWord }`, tự động đảo ngẫu nhiên 50/50 vị trí 2 từ trước khi trả về client.
- `src/store/useGameStore.ts`: Toàn bộ state machine điều khiển luồng game, chia vai ngẫu nhiên (đảm bảo **Người trắng không bao giờ đứng đầu danh sách lượt mô tả đầu tiên**), tính phiếu bầu, kiểm tra điều kiện thắng và cộng điểm tích lũy.
- `src/components/screens/`: Các component tương ứng với từng màn hình của game.

## 3. LUỒNG MÀN HÌNH CHI TIẾT & STATE MACHINE (`GamePhase`)

### Màn hình 1: Trang chủ (`HOME`)
- Nền bầu trời xanh tươi sáng kèm hình minh họa thám tử hoạt hình, logo **SPYFALL - AI LÀ GIÁN ĐIỆP?**.
- Nút chính màu xanh lá nổi bật: **CHƠI CHUNG 1 MÁY (PASS & PLAY)** -> chuyển sang `LOBBY`.
- Nút phụ màu xanh dương: **PHÒNG TRỰC TUYẾN (ONLINE)** -> hiển thị thông báo *"Tính năng đang phát triển"*.
- 2 nút nhỏ phía dưới: **Luật chơi** (mở modal hướng dẫn nhanh) và **Cài đặt** (bật/tắt âm thanh).

### Màn hình 2: Sảnh chờ (`LOBBY`) & Popup Thêm người chơi
- Header: Nút Quay lại và tiêu đề **CHƠI CHUNG 1 MÁY** (không dùng mã phòng).
- Danh sách người chơi đã thêm (cho phép xóa người chơi).
- Nút **+ Thêm người chơi**: Mở modal nhập tên người chơi và chọn Avatar nhanh (hỗ trợ nhập liên tục nhiều người).
- Bảng cấu hình ván đấu:
  - Số lượng **Gián điệp** (`-` / `+`, mặc định 1).
  - Toggle bật/tắt **Người trắng** (chỉ cho bật khi tổng người chơi >= 5).
  - Chọn **Chủ đề** (Dropdown các chủ đề có sẵn + tùy chọn **✨ Chủ đề tự nhập (AI)** có ô input cho phép gõ chủ đề bất kỳ).
  - Toggle bật/tắt **Thời gian thảo luận** (Khi BẬT hiện thanh trượt chọn `60s` - `180s`; khi TẮT ẩn thanh trượt).
- Nút **BẮT ĐẦU VÁN**: Chỉ sáng (Active) khi tổng số người chơi >= 4 và `Gián điệp + Người trắng < Dân thường`.

### Màn hình 3 & 4: Chuyển giao máy (`PASS_DEVICE`) & Lật thẻ bí mật (`REVEAL_CARD`)
- Lặp qua từng người chơi theo thứ tự:
  - **Bước chuyển máy (`PASS_DEVICE`):** Thanh tiến độ `Người chơi X / Tổng`, minh họa chuyền điện thoại, chữ lớn *"Hãy đưa điện thoại cho [Tên]"*, nút vàng **"Tôi là [Tên] - Xem từ khóa"**.
  - **Bước xem thẻ (`REVEAL_CARD`):** Thẻ bài úp ở giữa màn hình. Bắt buộc thao tác **Nhấn và giữ (Press & Hold)** để lật xem nội dung:
    - *Dân thường / Gián điệp:* Chỉ hiện từ khóa của mình (không lộ tên vai trò).
    - *Người trắng:* Hiện thông báo *"Bạn là Người Trắng (Không có từ khóa)"*.
  - Nút **"Đã nhớ - Chuyển máy"** (hoặc **"Bắt đầu thảo luận"** ở người cuối cùng): Chỉ kích hoạt sau khi người chơi đã chạm giữ xem thẻ ít nhất 1 lần.

### Màn hình 5: Thảo luận & Bỏ phiếu (`VOTING`)
- Tiêu đề lớn: **AI LÀ GIÁN ĐIỆP?**.
- **Hiển thị thời gian động:**
  - Nếu có bật thời gian thảo luận ở Sảnh chờ: Hiển thị đồng hồ đếm ngược lớn bên dưới tiêu đề (đổi màu đỏ cảnh báo ở 10s cuối).
  - Nếu tắt thời gian thảo luận: Chỉ hiển thị dòng chữ **AI LÀ GIÁN ĐIỆP?**, ẩn đồng hồ.
- Lưới thẻ người chơi còn sống (làm mờ và khóa thẻ người đã bị loại ở các vòng trước). **Không có nút Bỏ qua lượt vote**.
- Chọn 1 người chơi (hiện hồng tâm mục tiêu) và bấm **Xác nhận phiếu bầu**.

### Màn hình 6: Xử lý kết quả Vote (`VOTE_RESULT`) — Chia rõ 3 trường hợp
Dựa trên kết quả người chơi được chọn bị loại, hiển thị đúng 1 trong 3 giao diện sau:
1. **Trường hợp 1 — Hòa phiếu (`TIE`):**
   - Hiển thị: *"Hòa phiếu -> Không ai bị loại"*.
   - Bấm nút **Tiếp tục**: Quay lại màn hình `VOTING` để tiếp tục vòng mô tả tiếp theo (giữ nguyên từ khóa cũ).
2. **Trường hợp 2 — Cao phiếu nhất là Dân thường hoặc Gián điệp (`ELIMINATED_HIDDEN`):**
   - Hiển thị: *"Cao phiếu nhất: [Tên] -> Bị loại"* kèm biểu tượng ẩn danh (**giữ bí mật hoàn toàn vai trò**).
   - Bấm nút **Tiếp tục**: Hệ thống chạy kiểm tra điều kiện thắng:
     - Nếu hết sạch Gián điệp & Người trắng -> Chuyển sang `GAME_OVER` (**Phe Dân thường thắng**).
     - Nếu số người còn sống trên bàn chỉ còn **2 người** (và còn ít nhất 1 Gián điệp/Người trắng) -> Chuyển sang `GAME_OVER` (**Phe Gián điệp / Người trắng thắng**).
     - Nếu chưa ngã ngũ -> Quay lại `VOTING` cho vòng mô tả tiếp theo.
3. **Trường hợp 3 — Cao phiếu nhất là Người trắng (`MR_WHITE_REVEALED`):**
   - Hiển thị: *"Cao phiếu nhất: [Tên] -> Vai trò: Người trắng"*.
   - Bấm nút **Tiếp tục**: Chuyển thẳng sang màn hình `LAST_STAND`.

### Màn hình 7: Cơ hội Lật kèo (`LAST_STAND`)
- Dành riêng cho **Người trắng** vừa bị vote loại: Đồng hồ đếm ngược `15s`, ô nhập liệu *"Nhập từ khóa của Dân thường..."* và nút **Chốt đáp án**.
- So sánh không phân biệt hoa/thường và khoảng trắng thừa với `civilianWord`:
  - **Đoán đúng (hoặc hết giờ mà đoán đúng):** Người trắng lật kèo thắng ngay -> Chuyển sang `GAME_OVER`.
  - **Đoán sai / Hết 15s:** Người trắng bị loại chính thức -> Chạy kiểm tra điều kiện phe thắng (như Trường hợp 2) để quyết định sang `GAME_OVER` hay quay lại `VOTING`.

### Màn hình 8: Tổng kết & Điểm cộng (`GAME_OVER`)
- Banner công bố phe chiến thắng.
- Giải mật song song 2 từ khóa: **Từ khóa Dân thường** vs **Từ khóa Gián điệp**.
- Bảng điểm cộng ván này và điểm tích lũy của tất cả người chơi (Dân thường thắng `+100đ`, Gián điệp sống sót `+150đ`, Người trắng lật kèo `+200đ`).
- 2 nút điều hướng:
  - **TIẾP TỤC VÒNG MỚI:** Giữ nguyên danh sách người chơi và điểm tích lũy, lấy cặp từ khóa mới và bắt đầu ngay từ bước `PASS_DEVICE`.
  - **THOÁT GAME:** Xóa điểm tích lũy và quay về màn hình `HOME`.

## 4. YÊU CẦU THỰC THI
Hãy tạo đầy đủ toàn bộ các file code, cài đặt dependencies cần thiết (`zustand`, `framer-motion`, `lucide-react`, `@google/genai`), tạo file `.env.example` hướng dẫn đặt `GEMINI_API_KEY`, và kiểm tra build không có lỗi TypeScript trước khi hoàn tất.