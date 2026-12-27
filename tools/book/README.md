# Cách viết sách

Mỗi chương là một thư mục `chapters/NN-ten/`: lời văn trong `chapter.md`, code trong sáu thư mục ngôn ngữ. `build.js` sinh ra toàn bộ `book/`. Không sửa tay file trong `book/`.

```powershell
node tools/check.js 03-strategy      # chạy code của một chương, so kết quả giữa sáu ngôn ngữ
node tools/book/build.js             # kiểm tra lời văn, vẽ sơ đồ, sinh các trang HTML
```

`chapters/03-strategy` là chương mẫu. Đọc nó trước, cả lời lẫn code.

## Vì sao nhiều trang nhỏ

Mỗi chương một trang, mỗi ngôn ngữ một trang riêng, mỗi trang vài chục KB. Sơ đồ được vẽ thành SVG lúc build và code được tô màu lúc build, nên máy người đọc không phải tải hay chạy thư viện nào.

## Các file của một chương

| File | Nội dung |
|---|---|
| `chapter.md` | Lời văn |
| `java/Before.java` | Bản đầu tiên, chạy được và **cho thấy lỗi thật** qua kết quả in ra |
| `java/Main.java`, `csharp/main.cs`, `python/main.py`, `typescript/main.ts`, `go/main.go`, `rust/main.rs` | Cùng một chương trình, in ra **đúng cùng một kết quả** |
| `before.txt`, `expected.txt` | Kết quả của hai chương trình Java, do `check.js --write` ghi |

## chapter.md

Phần đầu:

```
---
part: 1                  phần 0 tới 6
title: Strategy          tên gốc
vi: Chiến lược           tên tiếng Việt
gof: Hành vi             Tạo dựng, Cấu trúc hoặc Hành vi; chỉ chương về mẫu mới có
hf: 1                    chương tương ứng trong Head First Design Patterns, ấn bản 2
one: ...                 cả mẫu trong một câu, tối đa 200 ký tự
search: ...              một câu tiếng Anh mô tả trang
---
```

Chương về mẫu có đúng 11 mục `##`, đúng thứ tự như chương mẫu. `build.js` báo lỗi nếu thiếu.

Trong lời văn:

- `**đậm**`, `*nghiêng*`, `` `code` ``, `[chữ](https://...)`, danh sách `-` và `1.`, bảng `|`, tiêu đề nhỏ `###`.
- `[[05]]` hoặc `[[05|chữ]]` là liên kết tới chương 5.
- `> câu` là câu chốt. `? câu hỏi` rồi dòng dưới là câu trả lời.
- `@code java/Main.java#ten Chú thích` chèn đoạn code nằm giữa `// [ten]` và `// [/ten]` (Python dùng `# [ten]`). Bỏ `#ten` thì chèn cả file. Code trong sách luôn lấy từ file chạy được, đừng gõ lại.
- `@out expected.txt` chèn kết quả.

## Sơ đồ lớp

    ```class
    title Câu nói sơ đồ này cho thấy điều gì
    Order @1,1 { fee: ShippingFee; toPay() }
    ShippingFee @2,1 <<interface>> { of(order): int }
    ByDistance @2,2 { of(order) }
    Order o-> ShippingFee : giữ một
    ByDistance ..|> ShippingFee
    ```

`@cột,hàng` đếm từ 1. Mũi tên: `--|>` kế thừa, `..|>` làm theo hợp đồng, `o->` giữ lâu dài, `-->` dùng, `..>` tạo ra. Đường nối đi qua hộp khác thì build báo lỗi: đổi chỗ hộp. Tên lớp không có khoảng trắng, dùng `_` nếu cần. Giữ sơ đồ dưới 8 hộp và rộng tối đa 4 cột; đặt lớp cha ở hàng trên lớp con. Tên thành phần ngắn, dưới 26 ký tự.

## Sơ đồ tuần tự

    ```seq
    title Câu nói sơ đồ này cho thấy điều gì
    actors Ứng dụng, Order, ByDistance
    Ứng dụng -> Order: toPay()
    Order -> Order: tự làm một việc
    ByDistance --> Order: 22000
    note Order: ghi chú ngắn
    == chuyện gì vừa đổi ==
    ```

Tối đa 5 vai, khoảng 6 tới 12 dòng.

## Tiêu chuẩn lời văn

1. **Tự viết.** Không dịch, không chép, không dùng ví dụ của sách gốc (vịt, trạm thời tiết, cà phê, pizza, máy kẹo, điều khiển từ xa, rạp hát tại nhà, thực đơn hai nhà hàng).
2. Mọi chuyện xảy ra trong **Món Tới**, một ứng dụng đặt món. Tiền là số nguyên đồng. Trong lời viết `22.000đ`, chương trình in `22000đ`.
3. Bắt đầu bằng cách một người mới sẽ viết và thấy hợp lý. Rồi cho nó gãy bằng một yêu cầu mới có thật, thấy được trong kết quả chạy.
4. Số trong lời văn phải khớp với kết quả chương trình.
5. Câu ngắn, chữ thường ngày, chủ ngữ rõ, mỗi đoạn 2 tới 4 câu. Không khẩu hiệu, không biểu tượng cảm xúc, không gạch ngang dài. Chỉ viết hoa chữ đầu câu và tên riêng.
6. Thuật ngữ tiếng Anh giữ nguyên khi người làm nghề vẫn gọi thế, giải thích ở lần đầu.
7. Chính tả: khóa, hóa, tọa, xóa, hủy, tùy (dấu đặt ở chữ đầu của cặp nguyên âm). Số thập phân dùng dấu phẩy.
8. Nói thật về cái giá. Mẫu nào thời nay ít dùng, hoặc ngôn ngữ đã làm sẵn, thì nói rõ.
9. "Gặp ngoài đời": 3 tới 5 dòng, mỗi dòng có liên kết tới **tài liệu chính thức** đã mở ra đọc và đúng với điều đang nói. Không chắc thì bỏ.
10. "Họ hàng và chỗ hay nhầm": nói khác nhau ở **ý định**, kèm một câu giúp phân biệt.

Tên chín nguyên lý ở chương 2, dùng đúng chữ này:

1. Tách phần thay đổi ra khỏi phần đứng yên
2. Ưu tiên ghép đối tượng hơn kế thừa
3. Viết theo hợp đồng, không theo lớp cụ thể
4. Giữ các đối tượng gắn lỏng với nhau
5. Mở để mở rộng, đóng với sửa đổi
6. Phụ thuộc vào thứ trừu tượng
7. Chỉ nói chuyện với người quen
8. Đừng gọi chúng tôi, chúng tôi sẽ gọi bạn
9. Mỗi lớp một lý do để thay đổi

## Tiêu chuẩn code

- Mỗi chương trình một file, không thư viện ngoài, khoảng 50 tới 110 dòng, chạy bằng một lệnh.
- **Java 21.** `public class Main` đứng đầu file, `public class Before` cũng vậy.
- **C#** chạy bằng `dotnet run main.cs`: dòng đầu là `#:property PublishAot=false`, có `Console.OutputEncoding = System.Text.Encoding.UTF8;`, câu lệnh trước, kiểu sau.
- **TypeScript** chạy thẳng bằng Node: không `enum`, không `namespace`, không khai báo thuộc tính trong tham số của constructor.
- **Go** qua được `go vet` và đúng định dạng gofmt. **Rust** ấn bản 2024, không có cảnh báo nào.
- Viết đúng thói quen của từng ngôn ngữ, đừng dịch từng dòng từ Java. Chỗ nào ngôn ngữ làm mẫu gọn hơn thì tận dụng, rồi nói ra trong mục "Sang ngôn ngữ khác".
- Kết quả phải cố định: không giờ thật, không số ngẫu nhiên, không phụ thuộc thứ tự của map hay luồng.
- Lời chú thích trong code bằng tiếng Việt, ngắn, nói **vì sao**.
- Mỗi dòng dưới 100 ký tự, vì người đọc xem trên điện thoại.

## Hoạt hình

Mỗi chương về mẫu có một cảnh `tools/anim/scenes/NN-ten.js`; thiếu thì `build.js` báo. Mỗi hoạt hình là một trang riêng, chương chỉ đặt liên kết tới, để trang đọc vẫn nhẹ. Liên kết được đặt tự động ở mục lục, đầu chương, cuối mục "Cách viết đầu tiên và chỗ nó gãy" (mở đúng phần đó), đầu mục "Viết thành code" và các trang code.

Cách viết một cảnh nằm trong [`.claude/skills/pattern-animation/`](../../.claude/skills/pattern-animation/SKILL.md). Sửa số liệu hay code của chương thì chạy lại `node tools/anim/check.js NN`: code và kết quả trong hoạt hình lấy từ chính các file của chương, nhưng con số trong lời và trên thẻ thì phải tự sửa.
