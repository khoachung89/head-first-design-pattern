---
name: pattern-animation
description: Vẽ, sửa và kiểm tra hoạt hình từng bước cho các chương của Sổ tay mẫu thiết kế (repo này). Use whenever the user asks to create, redo, fix or review an animation of a design pattern in this book, touches tools/anim/, or adds a pattern chapter that needs one.
---

# Hoạt hình mẫu thiết kế

Mỗi chương có mẫu có đúng một hoạt hình: `tools/anim/scenes/NN-name.js`. File này chỉ chứa **dữ liệu**: các bảng cảnh, các bước, lời gọi nào chạy từ đâu tới đâu. Phần vẽ nằm ở `tools/anim/player.js`, dùng chung cho mọi trang. `tools/book/build.js` sinh ra `book/anim/NN-name.html` và tự đặt liên kết ở mục lục, đầu chương, hai mục trong chương và các trang code.

Người xem phải thấy được điều chữ khó nói: **đối tượng nào đang giữ đối tượng nào, lời gọi đi qua ai, và khi yêu cầu đổi thì cái gì đứng yên**.

Trước khi viết: đọc [reference.md](reference.md) và cảnh mẫu `tools/anim/scenes/03-strategy.js`.

## Vòng làm việc

1. **Đọc chương**: `chapters/NN-name/chapter.md`, `java/Before.java`, `before.txt`, `java/Main.java`, `expected.txt`. Hoạt hình dùng đúng nhân vật, tên lớp, con số và kết cục của chương. Không bịa thêm chuyện, không đổi số.
2. **Viết ra 10 đến 18 tiêu đề** trước khi vẽ. Chỉ đọc tiêu đề từ trên xuống mà đã hiểu mẫu thì mới bắt đầu viết cảnh.
3. **Viết cảnh**, rồi chạy `node tools/anim/check.js NN` (vài giây mỗi hoạt hình, `--draft` để có ảnh khi còn lỗi, `--quick` để chỉ đo ở năm bề rộng màn hình, không chụp: sửa máy phát thì chạy `--quick` cho cả 24 rồi chụp vài chương).
4. **Mở và nhìn từng ảnh** trong `build/anim-check/`: `NN-1.png`, `NN-2.png`... ở máy tính và `NN-phone-1.png`... ở điện thoại. Bước này bắt buộc với mọi hoạt hình. Máy không biết màu sai nghĩa, mũi tên khó hiểu hay câu chữ sai.
5. Sửa, chạy lại, nhìn lại, tới khi không còn gì để sửa. Sau cùng `node tools/book/build.js` phải báo 0 lỗi.

## Năm phần của câu chuyện

| `p` | Tên trên trang | Bao nhiêu bước | Phải cho thấy |
|---|---|---|---|
| 0 | Bài toán | 1 đến 2 | Món Tới cần gì. Chưa nói tới mẫu |
| 1 | Cách viết đầu tiên | 3 đến 4 | `Before.java` chạy và **gãy thật**, đúng như `before.txt`. Người xem thấy lỗi xảy ra ở lời gọi nào |
| 2 | Dùng mẫu | 4 đến 7 | Ý tưởng trước, rồi các vai của mẫu, rồi `Main.java` chạy từng lời gọi, in ra `expected.txt` |
| 3 | Khi có yêu cầu mới | 1 đến 3 | Thứ được thêm hoặc tráo, và phần **giữ nguyên**. Lấy từ chương, không tự nghĩ yêu cầu |
| 4 | Cần nhớ | 1 đến 2 | Khi nào dùng, khi nào đừng, và mẫu hay bị nhầm cùng |

Phần 2 là phần chính. Mẫu nào cũng có **một khoảnh khắc** làm nên nó, hãy dành hẳn một bước cho khoảnh khắc đó: Strategy là lúc tráo đối tượng, Decorator là lúc lời gọi đi qua từng lớp vỏ rồi quay ra, Observer là lúc một tin tỏa tới nhiều nơi, Visitor là lần gọi thứ hai chọn đúng hàm.

## Quy ước

- **Một bước, một ý.** Tối đa 6 lời gọi. Nhiều hơn thì tách bước.
- **Tiêu đề nói điều vừa xảy ra** ("Bấm đặt: bị thu 32.000đ"), không phải nhãn ("Bước 4", "Vấn đề").
- **Chữ 1 đến 3 câu ngắn**, nói *vì sao*, không kể lại hình. Từ ngữ hằng ngày. Không gạch ngang dài, không emoji, không khẩu hiệu, không hỏi tu từ liên tục. Tiền trong câu viết `22.000đ`; trong lời gọi và trường dữ liệu viết như code, `22000`.
- **Code và kết quả lấy từ file thật** (`code`, `on`, `out`), không gõ lại. Dòng đang chạy phải sáng lên đúng lúc lời gọi của nó chạy: đặt `on` trong chính lời gọi đó.
- **Màu có nghĩa cố định**: xanh dương `go` là bình thường, xanh lá `ok` là đúng hoặc kết quả trả về, đỏ `bad` là hỏng, cam `warn` là cần chú ý, tím `alt` là thứ vừa thêm cho yêu cầu mới.
- **Liên kết đứng yên** (`links`) là quan hệ: `has` là đang giữ, `is` là cùng hợp đồng. **Lời gọi** (`flows`) là chuyện đang xảy ra. Đừng dùng cái này thay cái kia.
- **Giữ nguyên bảng cảnh qua nhiều bước** để người xem thấy cái gì đổi. Đổi cảnh khi câu chuyện sang ý khác. Giữ chỗ cho đối tượng sắp xuất hiện bằng `hide: true`.
- **Không lộ kết quả sớm**: trường dữ liệu đổi trong `set` của lời gọi mang nó tới, không phải trong `set` của bước.
- Hợp đồng (interface, abstract class) vẽ với `k: "i"`; nơi gọi từ ngoài vẽ với `k: "app"`.

## Lỗi hay gặp

| Trên ảnh | Nguyên nhân, cách sửa |
|---|---|
| Đường đi chui qua một thẻ | Hai thẻ gọi nhau không nằm cạnh nhau. Đổi `at`, hoặc `phone` nếu chỉ hỏng ở điện thoại |
| Số thứ tự đè lên thẻ, hai số chồng nhau | Hai thẻ quá sát hoặc quá nhiều lời gọi giữa cùng một cặp. Tách bước |
| Từ bị bẻ đôi trong thẻ ở điện thoại | Tên dài mà hàng có 3 thẻ. Tên lớp chỉ được xuống dòng giữa hai từ (`Waiting`, `Driver`). Còn dài thì xếp 2 thẻ một hàng bằng `phone` |
| Thẻ vẫn đỏ ở bước sau dù chuyện đã qua | Trạng thái cộng dồn trong cùng bảng cảnh. Trả lại bằng `set`, hoặc `reset: true` |
| Bảng code trống hoặc sai đoạn | `code` cũng cộng dồn. Bước đổi chủ đề thì đổi `code`; bước chỉ có bảng so sánh thì `wide: true` |
| Dòng sáng không khớp lời gọi | `on` đặt ở bước thay vì ở lời gọi |
| Nhiều chữ hơn hình | Đang viết lại chương. Đưa ý đó thành đối tượng, trường dữ liệu hoặc lời gọi |

## Xong nghĩa là

- [ ] `check.js NN` báo `OK` và mọi ảnh, cả điện thoại, đã được nhìn.
- [ ] Đủ hai kết cục của chương: `before.txt` và `expected.txt` đều hiện ra, đúng số.
- [ ] Đọc riêng các tiêu đề vẫn hiểu câu chuyện; bỏ hết chữ, chỉ xem hình vẫn thấy ai gọi ai.
- [ ] Phần 3 chỉ rõ cái gì giữ nguyên.
- [ ] `node tools/book/build.js` báo 0 lỗi.
