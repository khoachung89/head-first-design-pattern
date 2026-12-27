---
part: 3
title: Factory Method
vi: Phương thức nhà máy
gof: Tạo dựng
hf: 4
one: Lớp cha viết sẵn các bước làm việc. Đến chỗ cần một đối tượng mới, nó gọi một hàm để **lớp con** quyết định tạo ra cái gì.
search: The Factory Method pattern explained in Vietnamese through SMS, email and app notices, and how it differs from a simple factory and an Abstract Factory.
---

## Chuyện ở Món Tới

Khi món sắp tới, Món Tới báo cho khách. Ban đầu có hai kênh: SMS và email. Sau đó có thêm thông báo trên app.

Việc gửi thì giống nhau ở mọi kênh: mở một kênh, cắt bớt tin nếu quá dài, gửi đi, hỏng thì mở kênh khác và thử lại. Phần khác nhau là **mở kênh thế nào**. SMS cần tên thương hiệu MONTOI để khách biết ai nhắn. Email cần địa chỉ người gửi. App thì không cần gì thêm.

## Cách viết đầu tiên và chỗ nó gãy

Cách viết tự nhiên là cần kênh lúc nào thì `new` lúc đó. Phần thử lại được thêm vào sau, nên cũng `new` một lần nữa.

@code java/Before.java#gui Lớp gửi tin

`SmsChannel` có hai constructor. Một cái nhận tên người gửi, một cái không nhận gì và để nhà mạng tự chọn số. Người viết phần thử lại đã dùng nhầm cái thứ hai.

@out before.txt

Khách của đơn D-31 nhận tin từ một số lạ và tưởng là lừa đảo. Lỗi này khó thấy khi chạy thử, vì nó chỉ xảy ra khi đường truyền bận.

| Chỗ yếu | Hậu quả |
|---|---|
| Cách tạo kênh bị viết lại ở mỗi chỗ cần kênh mới | Hai chỗ tạo hơi khác nhau, và cái sai nằm ở nhánh ít chạy |
| Luồng gửi biết tên mọi lớp kênh | Thêm kênh app là phải sửa luồng gửi đang chạy tốt |

Có người sẽ hỏi: sao không tạo kênh một lần rồi đưa vào từ ngoài, như [[03|Strategy]]? Vì luồng gửi cần một kênh **mới** cho mỗi lần thử. Đưa sẵn một kênh thì khi nó hỏng, không có gì để thay. Thứ luồng gửi cần là **cách tạo** kênh.

## Ý tưởng

Để nguyên luồng gửi ở lớp cha. Tại chỗ từng có chữ `new`, gọi một hàm tên là `createChannel()`. Lớp cha không viết ruột của hàm này. Mỗi lớp con viết ruột cho kênh của mình.

Lớp cha biết **khi nào** cần một kênh, lớp con biết **kênh đó tạo ra sao**. Hàm `createChannel()` chính là factory method.

> Khi luồng xử lý cần một đối tượng mới mà không nên biết đó là lớp nào, hãy để nó gọi một hàm, và để người khác viết hàm đó.

### Ba thứ cùng được gọi là "factory"

Ba người cùng nói "dùng factory đi" có thể đang nghĩ tới ba thứ khác nhau.

| Tên | Nó là gì | Muốn tạo thứ khác thì làm gì |
|---|---|---|
| Simple factory, hay static factory | **Một hàm** chứa `switch`, nhận yêu cầu và trả về đối tượng phù hợp | Sửa hàm đó |
| Factory Method | **Một hàm trong lớp có sẵn luồng xử lý**, để lớp con viết lại | Viết thêm một lớp con |
| [[11|Abstract Factory]] | **Một đối tượng** có nhiều hàm tạo, cho ra cả bộ thứ phải đi với nhau | Đưa vào một đối tượng nhà máy khác |

Simple factory không nằm trong 23 mẫu của GoF, nhưng rất có ích và gặp nhiều nhất. Nếu bạn chỉ cần gom các chữ `new` về một chỗ thì nó là đủ. Chương này dùng cả hai, để bạn thấy chúng đứng ở đâu.

## Hình dáng của mẫu

```class
title Lớp cha chỉ biết hợp đồng Channel, lớp con mới biết tên lớp cụ thể
Notifier @1,1 <<abstract>> { createChannel(): Channel; send(text) }
Channel @3,1 <<interface>> { limit(): int; deliver(text): boolean }
SmsNotifier @1,2 { createChannel() }
EmailNotifier @2,2 { createChannel() }
SmsChannel @3,2 { sender; line }
EmailChannel @4,2 { from }
Notifier --> Channel : gửi qua
SmsNotifier --|> Notifier
EmailNotifier --|> Notifier
SmsChannel ..|> Channel
EmailChannel ..|> Channel
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Creator (lớp có luồng xử lý) | `Notifier` | Viết luồng gửi, gọi `createChannel()` khi cần kênh |
| Concrete creator (lớp con) | `SmsNotifier`, `EmailNotifier`, `AppNotifier` | Viết ruột của `createChannel()` |
| Product (hợp đồng của thứ được tạo) | `Channel` | Nói rõ luồng gửi được dùng những gì |
| Concrete product (thứ được tạo) | `SmsChannel`, `EmailChannel`, `AppChannel` | Gửi tin theo cách riêng |

Mỗi lớp con bên trái tạo ra một lớp kênh bên phải: `SmsNotifier` tạo `SmsChannel`, `EmailNotifier` tạo `EmailChannel`. Hình bỏ bớt cặp của app.

```seq
title Kênh đầu bận, luồng gửi xin một kênh mới và không biết đó là SMS
actors Ứng dụng, Notifier, SmsNotifier, SmsChannel
Ứng dụng -> Notifier: send(tin)
Notifier -> SmsNotifier: createChannel()
SmsNotifier --> Notifier: kênh đường 1
Notifier -> SmsChannel: deliver(tin)
SmsChannel --> Notifier: false, đang bận
== thử lại ==
Notifier -> SmsNotifier: createChannel()
SmsNotifier --> Notifier: kênh đường 2
Notifier -> SmsChannel: deliver(tin)
SmsChannel --> Notifier: true
```

`Notifier` và `SmsNotifier` trong hình là hai phần của **cùng một đối tượng**: phần viết ở lớp cha và phần viết ở lớp con. Hình tách ra để thấy lời gọi đi từ cha xuống con.

## Viết thành code

**Bước 1.** Viết hợp đồng cho thứ được tạo ra. Luồng gửi cần biết giới hạn độ dài và cần gửi, chỉ vậy thôi.

@code java/Main.java#kenh

**Bước 2.** Viết luồng gửi ở lớp cha. Trong lớp này không có tên của kênh cụ thể nào, và cũng không có chữ `new` nào.

@code java/Main.java#luong

`send` có chữ `final` để lớp con không sửa được luồng. Lớp con chỉ thay được đúng một chỗ.

**Bước 3.** Mỗi kênh một lớp con. Tên MONTOI giờ chỉ xuất hiện một lần, nên lần gửi lại không thể khác lần gửi đầu.

@code java/Main.java#lop-con

**Bước 4.** Vẫn phải có ai đó chọn lớp con theo ý khách. Việc này giao cho một simple factory.

@code java/Main.java#dung

@out expected.txt

SMS bận ở đường 1, lần thử thứ hai vẫn mang tên MONTOI. Cùng một nội dung, SMS bị cắt còn 70 ký tự, app còn 45, email giữ nguyên. Luồng gửi không có dòng `if` nào hỏi đây là kênh gì.

Thêm một kênh mới cần một lớp kênh, một lớp con của `Notifier`, và một dòng trong `notifierFor`. Luồng gửi giữ nguyên.

## Sang ngôn ngữ khác

Lớp con ở đây chỉ để thay **một hàm**. Ngôn ngữ nào đưa được hàm đi như một giá trị thì không cần tới lớp con.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Gần như Java. Hàm không ghi `virtual` thì lớp con không viết đè được, nên không cần từ khóa như `final` |
| Python | Lớp cũng là thứ gọi được để tạo đối tượng, nên `create_channel = AppChannel` là đủ |
| TypeScript | `Notifier` nhận một hàm `() => Channel` qua constructor, không có lớp con nào |
| Go | Không có kế thừa. `Notifier` có một trường `NewChannel func() Channel`, giống trường `New` của `sync.Pool` |
| Rust | Trait có hàm `create_channel` bắt buộc và hàm `send` viết sẵn. Hàm viết sẵn gọi hàm bắt buộc |

@code typescript/main.ts#luong TypeScript: đưa thẳng cách tạo vào

Ở Java và C# cũng viết được như vậy: nhận một `Supplier<Channel>` hoặc `Func<IChannel>`. Với code mới, đây thường là lựa chọn nhẹ hơn. Lớp con hợp khi mỗi loại còn phải viết đè vài hàm khác nữa, hoặc khi bạn đang mở rộng một khung có sẵn vốn được thiết kế theo kiểu này.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Có một luồng xử lý chung, và giữa luồng cần tạo ra đối tượng mà mỗi trường hợp một khác.
- Đối tượng phải được tạo **trong lúc chạy luồng**, có khi nhiều lần, nên không đưa sẵn từ ngoài vào được.
- Bạn viết thư viện, và người dùng thư viện cần thay loại đối tượng mà không sửa code của bạn.

Đừng dùng khi:

- Chỉ muốn gom các chữ `new` về một chỗ. Một simple factory là đủ.
- Chỉ có một lớp cụ thể, và chưa thấy lớp thứ hai. `new` không phải là điều xấu.
- Tạo sẵn đối tượng rồi truyền vào được. Cách đó đơn giản nhất.

Cái giá phải trả: mỗi loại kênh kéo theo **hai lớp**, một kênh và một lớp con của `Notifier`. Luồng xử lý cũng bị cắt làm đôi, nên người đọc phải nhìn cả lớp cha lẫn lớp con mới hiểu hết. Và trong Java hay C#, một lớp chỉ có một lớp cha, nên dùng mẫu này là đã tiêu mất chỗ đó.

## Gặp ngoài đời

| Ở đâu | Factory method là hàm nào |
|---|---|
| [`AbstractExecutorService` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/AbstractExecutorService.html) | `newTaskFor`. Luồng của `submit` viết sẵn, lớp con viết đè hàm này để dùng loại tác vụ của mình |
| [`Logger.makeRecord` của Python](https://docs.python.org/3/library/logging.html#logging.Logger.makeRecord) | Tài liệu gọi thẳng nó là factory method: lớp con viết đè để tạo bản ghi riêng |
| [`RecyclerView.Adapter` của Android](https://developer.android.com/reference/androidx/recyclerview/widget/RecyclerView.Adapter) | `onCreateViewHolder`, được gọi khi danh sách cần một ô hiển thị mới |
| [`Collection.iterator` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#iterator%28%29) | Mỗi loại tập hợp tự tạo bộ duyệt của nó, xem thêm [[21|Iterator]] |

Những hàm như `List.of(...)` cũng hay được gọi là "static factory method". Chúng là hàm tĩnh, dùng thay cho constructor, không có lớp con nào viết đè. Tên gần giống, nhưng không phải mẫu của chương này.

## Họ hàng và chỗ hay nhầm

- **[[11|Abstract Factory]]** tạo **cả bộ** đối tượng đi với nhau, và là một đối tượng riêng được đưa vào nơi cần. Factory Method tạo **một** đối tượng, và là một hàm của chính lớp đang dùng nó. Các hàm bên trong một Abstract Factory thường được viết như Factory Method.
- **[[04|Template Method]]** có cùng dáng: lớp cha giữ khung, lớp con điền chỗ trống. Factory Method là trường hợp chỗ trống đó dùng để **tạo đối tượng**. Hàm `send` trong chương này là một Template Method.
- **[[03|Strategy]]** nhận từ ngoài một đối tượng đã tạo sẵn để *làm việc*. Factory Method lo chuyện đối tượng ấy *được tạo ra* thế nào. Nơi chọn chiến lược thường là một simple factory.
- **[[13|Prototype]]** cũng tránh gọi `new` với tên lớp cụ thể, nhưng bằng cách sao chép một đối tượng mẫu, không cần lớp con.

Câu hỏi giúp phân biệt: *ai quyết định lớp cụ thể?* Một `switch` là simple factory. Lớp con là Factory Method. Một đối tượng nhà máy được đưa vào là Abstract Factory.

Hai [[02|nguyên lý]] nằm phía sau: phụ thuộc vào thứ trừu tượng, và mở để mở rộng, đóng với sửa đổi.

## Gấp sách lại vẫn phải nhớ

1. Cách tạo một đối tượng cũng là kiến thức. Đừng để nó bị chép ra nhiều nơi.
2. Lớp cha biết khi nào cần đối tượng, lớp con biết tạo ra cái nào.
3. Simple factory, Factory Method và Abstract Factory là ba thứ khác nhau.
4. Hợp nhất khi luồng xử lý phải tạo đối tượng mới giữa chừng, có khi nhiều lần.
5. Nếu ngôn ngữ cho truyền hàm, một hàm biết tạo thường gọn hơn một lớp con.

## Tự hỏi, tự trả lời

? `notifierFor` vẫn có `switch`. Vậy đã bớt được gì?
Bớt số chỗ phải biết tên lớp. Trước đây, hai chỗ trong luồng gửi cùng tự chọn và tự tạo. Giờ chỉ `notifierFor` chọn, và mỗi lớp con tạo đúng một loại.

? Có thể viết ruột mặc định cho `createChannel()` không?
Được. Lớp cha trả về một kênh thông dụng, lớp con nào cần khác thì viết đè. `newTaskFor` trong Java làm đúng như vậy. Để trống thì có lợi khác: trình biên dịch bắt lớp con phải tự quyết định.

? Gọi factory method trong constructor của lớp cha được không?
Nên tránh. Trong Java, lúc constructor của lớp cha chạy thì các thuộc tính của lớp con chưa được gán, nên hàm viết đè có thể đọc phải `null` hoặc 0. Hãy tạo khi cần dùng tới, như `send` ở trên.

? Kiểm thử luồng gửi lại thế nào?
Viết một lớp con nhỏ ngay trong bài kiểm thử, cho `createChannel()` trả về một kênh giả: lần đầu báo hỏng, lần sau nhận tin. Không cần SMS thật, và luồng được thử vẫn là luồng thật.
