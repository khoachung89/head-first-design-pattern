# Sổ tay mẫu thiết kế

23 mẫu thiết kế kinh điển, kể bằng một câu chuyện duy nhất: **Món Tới**, một ứng dụng đặt món lớn dần, và code cũ gãy ở đâu mỗi khi có yêu cầu mới. Mỗi mẫu có code chạy được bằng **Java, C#, Python, TypeScript, Go và Rust**, cả sáu bản in ra cùng một kết quả.

> **Về bản quyền:** repo này không chứa nội dung của sách gốc. Lời giải thích, ví dụ, sơ đồ và mã nguồn đều tự viết, chỉ đi theo các chủ đề của từng chương. Muốn học bài bản, hãy mua sách:
> [*Head First Design Patterns*, ấn bản 2](https://www.oreilly.com/library/view/head-first-design/9781492077992/) của Eric Freeman, Elisabeth Robson, Kathy Sierra và Bert Bates (O'Reilly, 2020).
>
> Sách này do Chung Nguyen tự tổng hợp và biên soạn để học. Nó không phải bản dịch hay ấn phẩm chính thức, không liên quan tới O'Reilly Media hay các tác giả, và không được họ bảo trợ hay xác nhận. "Head First" là nhãn hiệu của O'Reilly Media, Inc.; tên repo chỉ nhắc tới cuốn sách đã gợi ý các chủ đề.

## Đọc sách

Tải repo về rồi mở [`book/index.html`](book/index.html) bằng trình duyệt, không cần cài gì. Mỗi chương là một trang riêng, mỗi ngôn ngữ cũng là một trang riêng, mỗi trang chỉ vài chục KB nên máy yếu vẫn đọc tốt.

## Xem hoạt hình

23 mẫu và chương MVC đều có một hoạt hình chạy từng bước: cách viết đầu tiên gãy ở lời gọi nào, mẫu sửa chỗ đó ra sao, và khi có yêu cầu mới thì phần nào đứng yên. Dòng code đang chạy sáng lên bên cạnh, và kết quả in ra là kết quả thật của chương trình.

Bấm **Hoạt hình** ở mục lục hoặc ở đầu mỗi chương. Phím mũi tên để qua bước, phím cách để phát hoặc dừng. Mỗi hoạt hình là một trang riêng, chỉ tải khi mở.

## Mục lục

| Phần | Chương |
|---|---|
| 0. Nền móng | 1 Vì sao cần mẫu thiết kế · 2 Chín nguyên lý thiết kế |
| 1. Đổi hành vi mà không sửa code cũ | 3 Strategy · 4 Template Method · 5 State · 6 Command |
| 2. Báo tin và phối hợp | 7 Observer · 8 Mediator · 9 Chain of Responsibility |
| 3. Tạo đối tượng | 10 Factory Method · 11 Abstract Factory · 12 Builder · 13 Prototype · 14 Singleton |
| 4. Bọc và nối | 15 Decorator · 16 Adapter · 17 Facade · 18 Proxy · 19 Bridge |
| 5. Cấu trúc và dữ liệu | 20 Composite · 21 Iterator · 22 Visitor · 23 Interpreter · 24 Flyweight · 25 Memento |
| 6. Ghép lại | 26 Mẫu kết hợp và MVC · 27 Bản đồ quan hệ · 28 Tra theo triệu chứng |

## Chạy code

Mỗi chương trình là một file, không cần thư viện ngoài:

| Ngôn ngữ | Cần có | Lệnh, trong `chapters/03-strategy/` |
|---|---|---|
| Java | JDK 21 | `cd java`, rồi `java Main.java` |
| C# | .NET 10 | `cd csharp`, rồi `dotnet run main.cs` |
| Python | Python 3.12 | `cd python`, rồi `python main.py` |
| TypeScript | Node.js 22.18 | `cd typescript`, rồi `node main.ts` |
| Go | Go 1.24 | `cd go`, rồi `go run main.go` |
| Rust | Rust 1.85 | `cd rust`, rồi `rustc --edition 2024 main.rs` và chạy file `main` |

`java/Before.java` là bản đầu tiên, trước khi dùng mẫu. Chạy nó để thấy lỗi.

## Sửa sách

Lời văn nằm ở `chapters/<chương>/chapter.md`. Sửa xong thì sinh lại các trang trong `book/`:

```bash
node tools/check.js          # chạy mọi chương trình và so kết quả
node tools/book/build.js     # kiểm tra lời văn và sinh các trang HTML, cả trang hoạt hình
node tools/anim/check.js 03  # chụp và kiểm tra hoạt hình chương 3, cần Chrome hoặc Edge
```

Cách viết một chương: xem [`tools/book/README.md`](tools/book/README.md). Cách vẽ một hoạt hình: xem [`.claude/skills/pattern-animation/SKILL.md`](.claude/skills/pattern-animation/SKILL.md); đó cũng là một skill để Claude Code tự làm theo.

## Giấy phép

- **Mã nguồn** (các chương trình trong `chapters/` và công cụ trong `tools/`): [MIT](LICENSE), được dùng, sửa và phân phối lại miễn là giữ ghi chú bản quyền. Đoạn code trích trong sách cũng theo MIT.
- **Nội dung sổ tay** (`chapters/*/chapter.md`, `tools/anim/scenes/`, `book/`: lời văn, sơ đồ, hoạt hình): © 2026 Chung Nguyen, giữ mọi quyền, không thuộc phạm vi MIT.
- **Của người khác:** phông chữ [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro) tải từ Google Fonts, theo giấy phép SIL Open Font License 1.1. Tên sản phẩm và nhãn hiệu thuộc về chủ của chúng.

Bản đầy đủ nằm trong sách, ở trang [Giấy phép và bản quyền](book/giay-phep.html).
