---
part: 1
title: Template Method
vi: Phương thức khuôn mẫu
gof: Hành vi
hf: 8
one: Lớp cha giữ **trình tự** của một công việc trong một hàm. Lớp con chỉ điền vào vài bước, và không đổi được trình tự đó.
search: The Template Method pattern explained in Vietnamese through end-of-day reports exported in several formats, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Mười giờ tối, mỗi quán nhận một báo cáo cuối ngày. Lúc đầu nó là một tin nhắn: tên báo cáo, từng đơn một dòng, cuối cùng là tổng tiền. Chủ quán đọc trên điện thoại là đủ.

Sau đó có quán thuê kế toán, và kế toán cần file CSV để nạp vào phần mềm. Rồi trang quản lý trên web cần một bảng HTML. Ba bản trông rất khác nhau, nhưng cách làm ra chúng thì giống: bỏ các đơn đã hủy, viết phần đầu, viết từng đơn, cộng tổng.

Lần này thứ đứng yên là **trình tự**. Thứ thay đổi là cách viết từng bước.

## Cách viết đầu tiên và chỗ nó gãy

Đã có một lớp chạy tốt, cách nhanh nhất để có bản CSV là chép lớp đó ra rồi sửa vài dòng chữ. Ai cũng từng làm vậy, và ngày hôm đó nó đúng.

Tháng trước, có quán phàn nàn rằng tổng tiền tính cả đơn khách đã hủy. Người sửa mở bản tin nhắn, thêm một dòng `if`, thử lại thấy đúng, rồi đóng việc.

@code java/Before.java#chu Bản tin nhắn, đã sửa

@code java/Before.java#csv Bản CSV, chép ra từ trước đó

Hai bản đọc cùng ba đơn. Đơn DH02 trị giá 85.000đ đã bị hủy.

@out before.txt

Chủ quán thấy 184.000đ, kế toán thấy 269.000đ, lệch đúng một đơn DH02. Cả hai lớp đều chạy không lỗi, nên không ai biết cho tới lúc đối sổ.

Đừng vội trách người sửa. Luật "bỏ đơn hủy" thuộc về **mọi** báo cáo, nhưng trong code không có chỗ nào đại diện cho "mọi báo cáo". Nó chỉ tồn tại dưới dạng nhiều bản chép, và người sửa phải tự nhớ có bao nhiêu bản.

## Ý tưởng

Viết trình tự **một lần**, ở lớp cha. Chỗ nào mỗi định dạng làm mỗi khác thì lớp cha không tự viết, mà gọi một hàm để trống. Lớp con điền vào chỗ trống đó.

Điều đáng để ý là chiều của lời gọi. Bình thường lớp con gọi hàm của lớp cha để dùng nhờ. Ở đây thì ngược lại: lớp cha đang chạy, tới đúng lúc thì nó gọi xuống lớp con. Lớp con không biết bước nào chạy trước, bước nào chạy sau, và cũng không cần biết.

> Đừng gọi chúng tôi, chúng tôi sẽ gọi bạn.

## Hình dáng của mẫu

```class
title Lớp cha giữ trình tự, mỗi lớp con điền các bước
DailyReport @2,1 <<abstract>> { export(orders); header(); row(order); total(sum); note(cancelled) }
TextReport @1,2 { header(); row(order); total(sum); note(cancelled) }
CsvReport @2,2 { header(); row(order); total(sum) }
HtmlReport @3,2 { header(); row(order); total(sum) }
TextReport --|> DailyReport
CsvReport --|> DailyReport
HtmlReport --|> DailyReport
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Template method (hàm khuôn) | `export` | Giữ trình tự, không cho ghi đè |
| Primitive operation (bước bắt buộc) | `header`, `row`, `total` | Lớp cha để trống, lớp con nào cũng phải viết |
| Hook (bước tùy chọn) | `note` | Có sẵn cách làm mặc định, lớp con thích thì ghi đè |
| Concrete class (lớp cụ thể) | `TextReport`, `CsvReport`, `HtmlReport` | Chỉ lo cách viết của riêng mình |

Lúc chạy chỉ có một đối tượng `CsvReport`. Sơ đồ dưới tách nó thành hai cột để thấy phần nào do lớp cha viết, phần nào do lớp con viết.

```seq
title Phần code của lớp cha gọi xuống phần code của lớp con
actors Ứng dụng, DailyReport, CsvReport
Ứng dụng -> DailyReport: export(orders)
DailyReport -> DailyReport: bỏ đơn đã hủy
DailyReport -> CsvReport: header()
DailyReport -> CsvReport: row(DH01), row(DH03)
DailyReport -> CsvReport: total(184000)
DailyReport -> DailyReport: note(1), bản mặc định
DailyReport --> Ứng dụng: cả báo cáo
```

## Viết thành code

**Bước 1.** Viết hàm khuôn. Mọi luật chung nằm ở đây: bỏ đơn hủy, cộng tổng, ghép các dòng. Từ khóa `final` khóa trình tự lại, còn `protected` cho biết các bước chỉ để điền, không phải để bên ngoài gọi lẻ.

@code java/Main.java#khung

**Bước 2.** Mỗi định dạng là một lớp con. Trong đó không còn dòng nào lo chuyện đơn hủy hay cộng tiền.

@code java/Main.java#dinh-dang

Hàm `note` là một **hook**. Chủ quán đọc tin nhắn thì nên biết có đơn bị bỏ ra, nên `TextReport` ghi đè nó. Phần mềm kế toán gặp một dòng lạ thì đọc lỗi, nên `CsvReport` để yên.

**Bước 3.** Thêm định dạng mới chỉ là điền ba chỗ trống.

@code java/Main.java#html

**Bước 4.** Nơi gọi chỉ biết `DailyReport`.

@code java/Main.java#dung

@out expected.txt

Ba bản giờ cùng ra 184.000đ. Quan trọng hơn, `HtmlReport` viết sau cùng, người viết nó có thể chưa từng nghe về luật đơn hủy, mà kết quả vẫn đúng.

### Bao nhiêu chỗ trống là vừa

Mỗi bước bắt buộc là một việc bạn giao cho người viết lớp con. Ba bước thì dễ, mười hai bước thì chẳng ai muốn viết lớp con nữa. Nếu phần lớn lớp con điền giống nhau, hãy biến bước đó thành hook với cách làm mặc định.

Cũng nên tránh kiểu hook bắt lớp con nhớ gọi `super.note()`. Quên gọi thì không có lỗi nào báo. Khi lớp cha có việc nhất định phải làm, hãy để nó tự làm trong hàm khuôn rồi mới gọi hook.

## Sang ngôn ngữ khác

Mẫu này dựa vào kế thừa, nên nó đổi hình khá nhiều ở những ngôn ngữ không có kế thừa lớp.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Hàm không ghi `virtual` thì lớp con không override được, nên `Export` tự khóa mà không cần từ khóa nào. Hook là hàm `virtual` |
| Python | `@abstractmethod` chặn việc tạo đối tượng khi thiếu bước. `@final` chỉ có tác dụng với công cụ kiểm tra kiểu, lúc chạy không ai cản |
| TypeScript | Có `abstract` và `protected`, không có `final`. Trình tự được giữ bằng lời hẹn trong nhóm |
| Go | Không có lớp cha. Trình tự là một hàm thường, nhận vào một interface gồm các bước |
| Rust | Trait có hàm viết sẵn: `export` và `note` có thân, ba hàm kia để trống. Kiểu cài đặt trait vẫn ghi đè được `export`; muốn khóa hẳn thì đưa nó ra thành một hàm rời |

Người mới sang Go hay thử bắt chước lớp cha bằng cách nhúng struct. Cách đó không chạy như mong đợi: hàm của struct được nhúng chỉ gọi hàm của chính nó, không gọi bản viết lại ở struct bên ngoài. Hãy đưa các bước vào qua tham số.

@code go/main.go#khung Go: trình tự là một hàm, các bước là một interface

Hook cũng khác. `Export` hỏi định dạng "bạn có hàm `Note` không?", có thì gọi. Thư viện chuẩn dùng cách hỏi này trong [`io.Copy`](https://pkg.go.dev/io#Copy): nguồn nào có sẵn `WriteTo` thì được dùng thẳng hàm đó.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Nhiều lớp làm cùng một trình tự, chỉ khác ở vài bước. Dấu hiệu rõ nhất là những lớp được chép từ nhau.
- Có luật mà không bản nào được quên, như bỏ đơn hủy, ghi nhật ký, đóng kết nối.
- Bạn viết một bộ khung cho người khác cắm code của họ vào.

Đừng dùng khi:

- Trình tự giữa các bản thật ra khác nhau. Dấu hiệu là lớp cha đầy những hook kiểu `shouldSkipHeader()`.
- Một lớp cần thay đổi theo hai chiều cùng lúc, ví dụ vừa theo định dạng vừa theo ngôn ngữ. Kế thừa sẽ sinh ra một lớp cho mỗi tổ hợp.
- Cần đổi cách làm lúc đang chạy. Đối tượng đã tạo ra thì không đổi lớp được.

Cái giá phải trả: lớp con dính chặt vào lớp cha. Sửa trình tự ở lớp cha là sửa hành vi của mọi lớp con, kể cả lớp do nhóm khác viết. Người đọc một lớp con cũng phải mở lớp cha mới biết hàm của mình được gọi lúc nào.

Vì vậy, khi các bước đứng riêng được, nhiều người dùng cách của Go ở mọi ngôn ngữ: một hàm giữ trình tự, nhận vào một đối tượng chứa các bước.

## Gặp ngoài đời

| Ở đâu | Khung có sẵn và chỗ phải điền |
|---|---|
| [`AbstractList` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html) | Viết `get` và `size` là có một danh sách chỉ đọc, đủ cả duyệt và tìm kiếm. Hàm `set` là hook, mặc định ném ra lỗi "không hỗ trợ" |
| [`unittest` của Python](https://docs.python.org/3/library/unittest.html#unittest.TestCase.setUp) | Thư viện quyết định lúc nào chạy `setUp`, hàm test và `tearDown`. Hai hàm đầu và cuối là hook, mặc định không làm gì |
| [`BackgroundService` của .NET](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/multi-container-microservice-net-applications/background-tasks-with-ihostedservice) | Phần khởi động và dừng đã viết sẵn. Bạn chỉ điền `ExecuteAsync` |
| [`sort.Sort` của Go](https://pkg.go.dev/sort#Sort) | Thuật toán sắp xếp có sẵn, các bước `Len`, `Less`, `Swap` đưa vào qua interface, không cần kế thừa |

## Họ hàng và chỗ hay nhầm

- **[[03|Strategy]]** thay **cả cách làm** bằng một đối tượng rời, chọn lúc chạy. Template Method giữ nguyên cách làm, chỉ chừa vài bước cho lớp con, và đối tượng đã tạo ra thì không đổi bước được nữa. Hỏi "ai giữ trình tự?": nếu là lớp cha thì đó là Template Method.
- **[[10|Factory Method]]** thường là một bước trong hàm khuôn, bước "tạo ra một đối tượng". Hai mẫu này hay đi cùng nhau.
- **[[15|Decorator]]** thêm việc vào trước và sau một đối tượng từ **bên ngoài**. Template Method chừa sẵn chỗ thêm việc ở **bên trong**, và chỉ ở những chỗ lớp cha cho phép.
- **[[12|Builder]]** cũng có nhiều bước, nhưng bên ngoài gọi từng bước và gọi theo ý mình. Ở đây lớp cha gọi, theo thứ tự đã định.

Đứng sau mẫu này là [[02|nguyên lý]] "đừng gọi chúng tôi, chúng tôi sẽ gọi bạn". Nó cũng kéo ngược với một nguyên lý khác, "ưu tiên ghép đối tượng hơn kế thừa", nên hãy cân nhắc trước khi dựng thêm một tầng lớp cha.

## Gấp sách lại vẫn phải nhớ

1. Trình tự viết một lần ở lớp cha, và khóa lại.
2. Luật chung nằm trong hàm khuôn, để lớp mới viết sau cũng không quên được.
3. Bước bắt buộc thì để trống, bước tùy chọn thì có cách làm mặc định.
4. Lớp cha gọi lớp con, không phải ngược lại.
5. Không muốn kế thừa thì đưa các bước vào qua một interface.

## Tự hỏi, tự trả lời

? Sao không viết một hàm chung `boDonHuy()` rồi cho mỗi báo cáo tự gọi?
Đỡ chép hơn, nhưng người viết báo cáo mới vẫn phải nhớ gọi. Hàm khuôn thì không trông vào trí nhớ: luật chạy dù lớp con có biết tới nó hay không.

? Khi nào một bước nên là hook, khi nào nên bắt buộc?
Hãy hỏi: nếu lớp con quên viết bước này thì kết quả còn đúng không? Còn đúng, như thiếu dòng ghi chú, thì làm hook. Sai, như thiếu dòng tổng, thì bắt buộc, để trình biên dịch nhắc.

? Lớp cha gọi một bước để trống ngay trong constructor được không?
Đừng. Trong Java, constructor của lớp cha chạy trước khi các trường của lớp con được gán. Bước đó dễ đọc phải `null` hoặc số 0. Hãy gọi các bước từ một hàm thường, sau khi đối tượng đã tạo xong.

? Kiểm thử hàm khuôn thế nào khi lớp cha không tạo được đối tượng?
Viết trong test một lớp con nhỏ, trả về những chuỗi dễ nhận ra, rồi kiểm tra thứ tự và việc bỏ đơn hủy. Từng lớp con thật chỉ cần kiểm tra cách viết của riêng nó.
