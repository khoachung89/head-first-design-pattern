---
part: 4
title: Bridge
vi: Cầu nối
gof: Cấu trúc
hf: 14
one: Khi một thứ thay đổi theo **hai hướng độc lập**, tách thành hai nhóm lớp rồi nối lại bằng một tham chiếu.
search: The Bridge pattern explained in Vietnamese through notice kinds and delivery channels that vary independently, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Món Tới gửi rất nhiều tin cho khách. Có tin thường: "tài xế đang tới". Có tin khẩn: "quán hết món", khách phải trả lời ngay thì đơn mới đi tiếp được.

Tin được gửi qua SMS hoặc email. Mới đây có thêm thông báo trên ứng dụng.

Hai câu hỏi ở đây không liên quan tới nhau. *Tin này thuộc loại nào?* là chuyện của bộ phận chăm sóc khách. *Gửi qua đường nào?* là chuyện của bộ phận kỹ thuật. Cả hai danh sách đều sẽ dài thêm, mỗi bên theo nhịp riêng.

## Cách viết đầu tiên và chỗ nó gãy

Ban đầu chỉ có `SmsNotice`. Thêm email thì thêm một lớp. Thêm tin khẩn thì mỗi kênh thêm một lớp con nữa. Từng bước đều hợp lý.

@code java/Before.java#cac-lop Mỗi cặp loại tin và kênh là một lớp

Khi thêm kênh ứng dụng, người làm viết `AppNotice` và nối vào hàm chọn. Đáng ra phải có hai lớp mới, nhưng chỉ có một.

@code java/Before.java#chon

@out before.txt

Cả ba dòng đều là tin khẩn. Dòng cuối mất chữ KHẨN, đọc như một tin bình thường, và khách bỏ qua. Không có gì báo lỗi, vì hàm vẫn trả về một `Notice` hợp lệ.

Hãy đếm. Hai loại tin nhân ba kênh là 6 lớp. Bốn loại tin nhân năm kênh là 20 lớp. **Số lớp là tích của hai danh sách**, và mỗi ô trống trong bảng là một lỗi chờ xảy ra. Chưa hết: luật "tin khẩn thì ghi chữ KHẨN" đang bị chép lại ở từng kênh.

## Ý tưởng

Cái tên `UrgentSmsNotice` chứa hai ý. Tên lớp mà ghép từ hai tính từ thuộc hai danh sách khác nhau là dấu hiệu nên tách.

Tách thành hai nhóm. Nhóm thứ nhất là **loại tin**: nói gì, gửi mấy lần, có cần khách nhận được hay không. Nhóm thứ hai là **kênh**: chỉ biết đưa một dòng chữ đi. Mỗi loại tin giữ một kênh, và gọi nó khi cần gửi.

Tham chiếu từ tin sang kênh chính là cây cầu. Bốn loại tin và năm kênh giờ cần 9 lớp, chưa kể hai hợp đồng. Phép nhân đã thành phép cộng.

> Hai danh sách cùng dài ra thì nối chúng lại, đừng nhân chúng lên.

## Hình dáng của mẫu

```class
title Loại tin ở bên trái, kênh ở bên phải, cây cầu là mũi tên nối hai bên
Notice @1,1 <<abstract>> { channel; send(text) }
Channel @3,1 <<interface>> { deliver(line): boolean }
PlainNotice @1,2 { send(text) }
UrgentNotice @2,2 { send(text) }
Sms @3,2 { deliver(line) }
App @4,2 { deliver(line) }
Notice o-> Channel : giữ một
PlainNotice --|> Notice
UrgentNotice --|> Notice
Sms ..|> Channel
App ..|> Channel
```

Hình bỏ bớt kênh `Email` cho đỡ rộng.

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Abstraction (phía trên) | `Notice` | Giữ một kênh, đưa ra việc mà ứng dụng cần |
| Refined abstraction (các biến thể phía trên) | `PlainNotice`, `UrgentNotice` | Mỗi loại tin một cách cư xử |
| Implementor (phía dưới) | `Channel` | Vài thao tác nhỏ nhất để phía trên ghép lại |
| Concrete implementor (các biến thể phía dưới) | `Sms`, `Email`, `App` | Mỗi kênh một cách gửi |

Chữ *abstraction* ở đây dễ gây hiểu lầm. Nó không có nghĩa là lớp trừu tượng. Nó chỉ **tầng trên**, nơi nói bằng lời của nghiệp vụ, đối lại với tầng dưới lo việc làm ra sao.

```seq
title Tin khẩn tự lo việc gửi lại, kênh chỉ trả lời tới hay chưa
actors Ứng dụng, UrgentNotice, App
Ứng dụng -> UrgentNotice: send(quán hết món)
UrgentNotice -> App: deliver(KHẨN, quán hết món)
App --> UrgentNotice: chưa tới
UrgentNotice -> App: deliver(KHẨN, quán hết món)
App --> UrgentNotice: đã tới
UrgentNotice --> Ứng dụng: xong
```

Để ý `send` và `deliver` không phải là một hàm đổi tên. Một lần `send` có thể là nhiều lần `deliver`. Tầng trên **ghép** những thao tác nhỏ của tầng dưới thành việc lớn hơn.

## Viết thành code

**Bước 1.** Phía kênh. Hợp đồng chỉ có một thao tác, càng nhỏ thì thêm kênh càng dễ. Kênh ứng dụng ở đây cố tình hay trượt, để thấy tin khẩn làm gì.

@code java/Main.java#kenh

**Bước 2.** Phía loại tin. Lớp cha giữ kênh, mỗi lớp con là một cách cư xử. Luật ghi chữ KHẨN giờ chỉ nằm ở một chỗ.

@code java/Main.java#tin

**Bước 3.** Ghép tùy ý.

@code java/Main.java#dung

@out expected.txt

Năm lớp chạy đủ sáu cách ghép, không ô nào bị bỏ trống. Trên kênh ứng dụng, tin thường trượt thì thôi, còn tin khẩn trượt lần đầu và gửi lại tới khi tới nơi. Lớp `App` không hề biết có loại tin khẩn.

Thêm kênh gọi điện: một lớp mới bên phải, và cả hai loại tin dùng được ngay. Thêm loại tin gom cuối ngày: một lớp mới bên trái, và gửi được qua cả ba kênh.

## Sang ngôn ngữ khác

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Gần như y hệt Java, constructor gọn hơn |
| Python | Không cần lớp cha `Notice`. Hai loại tin chỉ cần cùng có hàm `send` |
| TypeScript | Hai phía đều là hàm. `urgent(sms)` trả về một hàm gửi tin khẩn qua SMS |
| Go | Không có lớp cha. Mỗi loại tin là một struct giữ một `Channel` |
| Rust | Loại tin mượn kênh qua `&dyn Channel`, nên nhiều loại tin dùng chung một kênh được |

@code typescript/main.ts#hai-phia TypeScript: cây cầu là một tham số

Trong Go và Rust, vốn không có kế thừa lớp, cách viết này là cách tự nhiên nhất, và người ta hiếm khi gọi tên nó. Bảng 2 nhân 3 lớp con ở đầu chương là một cái bẫy của kế thừa. Không có kế thừa thì khó sa vào hơn.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Có hai danh sách cùng dài thêm, và cách ghép nào cũng có nghĩa.
- Tên lớp bắt đầu ghép nhiều tính từ: `UrgentSmsNotice`, `MonthlyPdfReport`.
- Muốn hai nhóm người sửa hai phía mà không chờ nhau.

Đừng dùng khi:

- Mới có một danh sách thay đổi. Khi đó một [[03|Strategy]] hoặc một interface bình thường là đủ. Tách tiếp khi danh sách thứ hai xuất hiện.
- Hai phía thật ra dính nhau. Nếu tin khẩn chỉ gửi được bằng SMS và có luật riêng cho từng kênh, thì cây cầu sẽ đầy những câu `if (channel instanceof Sms)`.

Cái giá phải trả: hợp đồng ở giữa rất khó đặt cho vừa. Quá nhỏ thì tầng trên không tận dụng được điểm mạnh của từng kênh, ví dụ email có tiêu đề mà SMS thì không. Quá lớn thì mỗi kênh mới phải viết cả đống hàm nó không cần. Và người đọc phải nhìn hai nơi mới biết một tin được gửi thế nào.

## Gặp ngoài đời

Ít thư viện nào ghi chữ "Bridge" trong tài liệu, nhưng cách chia này gặp khá nhiều:

| Ở đâu | Phía trên | Phía dưới |
|---|---|---|
| [`database/sql` của Go](https://pkg.go.dev/database/sql) | `DB`, `Tx`, `Stmt` mà ứng dụng dùng | [`driver`](https://pkg.go.dev/database/sql/driver), các interface nhỏ mà mỗi hệ cơ sở dữ liệu phải làm theo |
| [`log/slog` của Go](https://pkg.go.dev/log/slog) | `Logger` tạo ra bản ghi từ lời gọi của bạn | `Handler` quyết định xử lý bản ghi đó ra sao |
| [Hệ vẽ của Qt](https://doc.qt.io/qt-6/qpaintengine.html) | `QPainter` với các lệnh vẽ | `QPaintEngine` định nghĩa cách vẽ lên từng loại thiết bị, trên từng nền tảng |

## Họ hàng và chỗ hay nhầm

- **[[03|Strategy]]** có hình gần như y hệt: một đối tượng giữ một hợp đồng. Strategy chỉ có **một** danh sách thay đổi, là cách làm một việc, và nơi giữ nó thường chỉ có một lớp. Bridge có **hai** danh sách, bên giữ cũng có nhiều biến thể. Nếu Món Tới chỉ có một loại tin và nhiều kênh thì đó là Strategy.
- **[[16|Adapter]]** cũng nối hai hợp đồng khác nhau. Adapter đến **sau**, để hai thứ lỡ lệch nhau làm việc được. Bridge được vẽ **từ đầu**, để hai thứ khỏi dính nhau. Hai mẫu hay đi chung: kênh SMS có thể là một adapter bọc thư viện của nhà mạng.
- **[[15|Decorator]]** cũng dùng cách ghép để tránh bùng nổ số lớp. Decorator chồng nhiều lớp **cùng một** hợp đồng. Bridge nối **hai** hợp đồng, mỗi bên góp đúng một.
- **[[18|Proxy]]** giữ nguyên hợp đồng và đứng thay một đối tượng để canh việc gọi. Tin khẩn không đứng thay cho kênh nào, nó là khách hàng của kênh.
- **[[17|Facade]]** cũng là tầng trên gọi tầng dưới, nhưng chỉ để cho **gọn**. Bridge muốn cả hai tầng đều thay được.
- **[[10|Factory Method]]** cũng kể chuyện gửi tin qua nhiều kênh, nhưng trả lời câu hỏi *ai tạo ra kênh*. Bridge trả lời câu hỏi *loại tin và kênh nối với nhau thế nào*.

Một chuyện vui về tên gọi: tài liệu Java viết `InputStreamReader` là "a bridge" giữa luồng byte và luồng ký tự. Theo ý định thì nó là Adapter. Chữ trong tài liệu không phải lúc nào cũng là tên mẫu.

Năm mẫu trong phần này đều đặt một lớp ở giữa. Mỗi mẫu gói lại trong một chữ: Decorator **thêm**, Adapter cho **vừa**, Facade cho **gọn**, Proxy **canh**, Bridge tách **hai hướng**. [[27|Bản đồ quan hệ]] đặt cả năm cạnh nhau.

Hai [[02|nguyên lý]] nằm phía sau: ưu tiên ghép đối tượng hơn kế thừa, và tách phần thay đổi ra khỏi phần đứng yên, ở đây là hai phần thay đổi theo hai nhịp.

## Gấp sách lại vẫn phải nhớ

1. Số lớp là tích của hai danh sách: đó là lúc nghĩ tới Bridge.
2. Tách thành hai nhóm, nối bằng một tham chiếu. Nhân thành cộng.
3. Tầng trên ghép các thao tác nhỏ của tầng dưới thành việc có nghĩa.
4. Bridge vẽ từ đầu, Adapter vá về sau.
5. Mới có một danh sách thì chưa cần cầu.

## Tự hỏi, tự trả lời

? Có ba hướng thay đổi thì sao, ví dụ thêm ngôn ngữ của tin?
Hỏi xem hướng thứ ba thuộc về bên nào. Ngôn ngữ ảnh hưởng tới nội dung nên loại tin có thể giữ thêm một bộ dịch. Mỗi hướng độc lập là một tham chiếu nữa. Nhưng tới hướng thứ ba, hãy tự hỏi mọi cách ghép có thật sự cần không.

? Đổi kênh lúc chương trình đang chạy được không?
Được, vì kênh chỉ là một tham chiếu. Nhưng đó không phải mục đích chính. Nếu việc đổi qua lại lúc chạy mới là điều bạn cần thì hãy nghĩ theo hướng [[03|Strategy]].

? Ai quyết định ghép loại tin nào với kênh nào?
Nơi gọi, hoặc một nơi chuyên lo việc này. Khách chọn nhận tin qua đâu thì đọc cài đặt của khách rồi ghép. Khi luật chọn dài ra, gom nó vào một [[11|Abstract Factory]] hoặc một hàm tạo đơn giản.

? Nếu tin khẩn trượt cả ba lần thì sao?
Trong ví dụ, nó im lặng dừng lại, và như vậy là chưa đủ cho đời thực. `send` nên trả về kết quả để nơi gọi biết mà gọi điện cho khách. Nhờ tách hai phía, luật này chỉ phải thêm ở `UrgentNotice`.
