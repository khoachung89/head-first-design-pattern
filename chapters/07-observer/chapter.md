---
part: 2
title: Observer
vi: Người quan sát
gof: Hành vi
hf: 2
one: Một đối tượng có tin thì báo cho mọi nơi đã **đăng ký** nghe. Nó không cần biết ai đang nghe, và người nghe vào ra lúc nào cũng được.
search: The Observer pattern explained in Vietnamese through order status updates for customers, kitchens and loyalty points, with code in six languages.
---

## Chuyện ở Món Tới

Đơn hàng đổi trạng thái thì khách cần biết. Vì vậy `Order` gọi sang app của khách mỗi lần có thay đổi. Rồi bếp cũng muốn thấy trên màn hình của mình. Rồi có chương trình điểm thưởng, đơn hoàn tất thì cộng điểm.

Sắp tới còn bản đồ tài xế, còn báo cáo, còn khảo sát sau bữa ăn. Danh sách những nơi muốn biết tin dài ra mãi, trong khi bản thân đơn hàng thì không có gì mới.

Vấn đề là: vì sao đơn hàng phải biết tên từng nơi trong danh sách đó?

## Cách viết đầu tiên và chỗ nó gãy

Cách viết thẳng nhất: đơn hàng giữ sẵn từng nơi, đổi trạng thái xong thì gọi lần lượt.

@code java/Before.java#don Đơn hàng tự gọi ba nơi

Chạy tốt cho tới ngày điện thoại của khách mất mạng đúng lúc đơn hoàn tất.

@out before.txt

Lời gọi đầu tiên ném lỗi, nên hai dòng sau không chạy. Đơn đã hoàn tất, nhưng màn hình bếp vẫn ghi "đang nấu" và khách mất 12 điểm. Chuyện mạng của khách chẳng liên quan gì tới điểm thưởng, vậy mà cái này làm hỏng cái kia.

Nhìn lại lớp `Order`, còn hai chỗ yếu nữa:

- Thêm một nơi nhận tin là thêm tham số vào constructor, thêm một trường, thêm một dòng gọi. Mọi chỗ tạo `Order`, kể cả trong test, đều phải sửa theo.
- Không ai **thôi nghe** được. Bếp nấu xong rồi vẫn bị gọi, vì danh sách nằm cứng trong code.

## Ý tưởng

Đảo chiều quan hệ. Đơn hàng không đi tìm người nhận tin nữa. Nó chỉ giữ một **danh sách**, ai cần thì tự ghi tên vào. Khi có tin, nó đọc danh sách và gọi từng người bằng cùng một lời.

Giống như theo dõi một quán trên mạng xã hội. Quán đăng bài một lần, không cần biết bạn là ai. Bạn chán thì bỏ theo dõi, quán không phải sửa gì.

> Người có tin không gọi tên ai. Ai cần nghe thì tự ghi tên.

## Hình dáng của mẫu

```class
title Đơn hàng giữ danh sách người nghe và chỉ biết hợp đồng chung
Order @1,1 { listeners; subscribe(listener); setStatus(status) }
StatusListener @2,1 <<interface>> { onChange(order, status) }
CustomerApp @1,2 { onChange(order, status) }
KitchenScreen @2,2 { onChange(order, status) }
LoyaltyPoints @3,2 { total; onChange(order, status) }
Order o-> StatusListener : giữ nhiều
CustomerApp ..|> StatusListener
KitchenScreen ..|> StatusListener
LoyaltyPoints ..|> StatusListener
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Subject (nơi có tin) | `Order` | Giữ danh sách, cho vào, cho ra, báo tin |
| Observer (hợp đồng) | `StatusListener` | Nói rõ tin đến dưới dạng nào |
| Concrete observer (người nghe cụ thể) | `CustomerApp`, `LoyaltyPoints`, màn hình bếp | Tự quyết định làm gì với tin |

Trong bản Java, màn hình bếp chỉ có một dòng nên được viết bằng lambda.

```seq
title Một người nghe bị lỗi, người còn lại vẫn nhận được tin
actors Ứng dụng, Order, CustomerApp, LoyaltyPoints
Ứng dụng -> Order: subscribe(CustomerApp)
Ứng dụng -> Order: subscribe(LoyaltyPoints)
== đơn hoàn tất ==
Ứng dụng -> Order: setStatus(hoàn tất)
Order -> CustomerApp: onChange(đơn, hoàn tất)
CustomerApp --> Order: lỗi mất kết nối
Order -> Order: ghi lỗi, đi tiếp
Order -> LoyaltyPoints: onChange(đơn, hoàn tất)
LoyaltyPoints -> Order: total()
Order --> LoyaltyPoints: 120000
```

## Viết thành code

**Bước 1.** Viết hợp đồng: có tin thì gọi hàm này.

@code java/Main.java#hop-dong

**Bước 2.** Đơn hàng giữ danh sách và báo tin. Có bốn quyết định nhỏ trong đoạn này.

@code java/Main.java#don

- `subscribe` trả về thứ dùng để thôi nghe. Người gọi không cần giữ lại đúng đối tượng đã ghi tên, nên lambda cũng gỡ ra được.
- Trạng thái không đổi thì im lặng, để không ai phải xử lý một tin thừa.
- `List.copyOf` chép danh sách trước khi duyệt. Có người thôi nghe ngay trong lúc đang nhận tin thì vòng lặp cũng không vấp.
- Mỗi lời gọi nằm trong `try` riêng. Một người nghe hỏng không được làm người khác mất tin.

**Bước 3.** Viết những người nghe. Mỗi lớp chỉ lo chuyện của mình.

@code java/Main.java#nguoi-nghe

**Bước 4.** Ghép lại ở nơi khởi động.

@code java/Main.java#dung

@out expected.txt

Vẫn là chiếc điện thoại mất mạng lúc nãy, nhưng lần này khách được cộng đủ 12 điểm. Bếp thôi nghe từ trước nên không bị gọi nữa. Muốn thêm bản đồ tài xế, bạn viết một lớp mới và một dòng `subscribe`, còn `Order` để nguyên.

### Đưa sẵn hay để hỏi lại

Lời báo nên mang theo những gì? Có hai lối:

| Lối | Cách làm | Được | Mất |
|---|---|---|---|
| Đẩy (push) | Gửi kèm dữ liệu: trạng thái mới, số tiền | Người nghe không cần biết `Order` | Khó đoán ai cần gì, tin dễ phình ra |
| Kéo (pull) | Chỉ báo "có thay đổi" kèm đơn hàng, ai cần gì thì hỏi | Hợp đồng ổn định | Người nghe dính vào `Order`, và có thể hỏi khi đơn đã đổi tiếp |

Code ở trên dùng cả hai: trạng thái mới được đẩy đi vì ai cũng cần, còn số tiền thì điểm thưởng tự hỏi. Khi tin phải đi xa, ra khỏi chương trình này, hãy nghiêng hẳn về đẩy, vì ở nơi nhận không còn đối tượng `Order` nào để hỏi.

## Sang ngôn ngữ khác

Mẫu này phổ biến tới mức nhiều ngôn ngữ và thư viện đã làm sẵn một phần.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Có từ khóa `event`: đăng ký bằng `+=`, thôi nghe bằng `-=`. Gọi thẳng cả danh sách thì một lỗi sẽ chặn những người sau, nên code trong chương duyệt từng người |
| Python | Người nghe là một hàm bất kỳ. Hàm gắn với đối tượng, như `app.on_change`, truyền thẳng vào được |
| TypeScript | Dùng `Set` các hàm. Cẩn thận với `this`: truyền một hàm thường của lớp đi nơi khác là mất `this` |
| Go | Hai hàm không so sánh được với nhau, nên mỗi lần đăng ký được nhớ bằng một con trỏ. Lỗi là giá trị trả về |
| Rust | Đơn giữ người nghe bằng tham chiếu yếu `Weak`. Người nghe bị hủy thì tự rơi khỏi danh sách |

@code csharp/main.cs#don C#: event lo danh sách, ta lo chuyện lỗi

Java từng có sẵn `java.util.Observable`, nhưng lớp này đã bị đánh dấu không nên dùng từ Java 9. [Tài liệu](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Observable.html) giải thích rằng nó khá hạn chế, và không nói trước thứ tự báo tin. Tự viết như trên cũng chỉ vài dòng.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Một chuyện xảy ra, nhiều nơi phải làm gì đó, và danh sách nơi ấy còn thay đổi.
- Nơi có tin không nên biết những nơi nhận, vì chúng thuộc phần khác của hệ thống.
- Cần thêm bớt người nghe lúc đang chạy, như màn hình được mở ra rồi đóng lại.

Đừng dùng khi:

- Chỉ có một nơi cần biết và sẽ mãi như vậy. Gọi thẳng thì người đọc theo dấu được ngay.
- Các bước phải chạy theo thứ tự, bước sau cần kết quả bước trước. Đó là một quy trình, hãy viết nó thành một hàm rõ ràng.
- Người nghe **bắt buộc** phải thành công thì việc chính mới được coi là xong, như trừ tiền.

Cái giá phải trả là **khó lần dấu**. Đọc `setStatus` không biết được chuyện gì sẽ xảy ra tiếp theo, phải đi tìm mọi nơi gọi `subscribe`. Ngoài ra còn bốn cái bẫy hay gặp:

- **Quên thôi nghe.** Đơn hàng giữ tham chiếu tới người nghe, nên màn hình đã đóng vẫn nằm trong bộ nhớ và vẫn bị gọi. Mở đóng một trăm lần là có một trăm màn hình cũ cùng nhận tin. Hãy ghép `subscribe` với một chỗ dọn dẹp chắc chắn được chạy.
- **Người nghe chậm.** Ở đây lời gọi chạy lần lượt và ngay tại chỗ. Một người nghe mất hai giây thì `setStatus` cũng mất hai giây. Việc nặng nên bỏ vào hàng đợi rồi trả về ngay.
- **Báo vòng tròn.** Người nghe lại đổi trạng thái của chính đơn đó, thế là sinh ra một lượt tin mới ngay bên trong lượt cũ, và người nghe sau nhận tin ngược thứ tự.
- **Báo quá sớm.** Báo tin khi dữ liệu chưa lưu xong, rồi lưu thất bại, thì khách nhận được một tin không có thật. Hãy lưu trước, báo sau.

## Gặp ngoài đời

| Ở đâu | Ai báo, ai nghe |
|---|---|
| [`addEventListener` trên trình duyệt](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener) | Nút bấm báo, hàm của bạn nghe. Đưa vào một `signal` là gỡ được bằng một lời gọi `abort()` |
| [`EventEmitter` của Node.js](https://nodejs.org/api/events.html) | Gọi người nghe lần lượt, đúng thứ tự đăng ký. Quá nhiều người nghe cho một sự kiện thì in cảnh báo, vì có thể ai đó quên gỡ |
| [`event` của C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/events/how-to-subscribe-to-and-unsubscribe-from-events) | Tài liệu nhắc phải thôi nghe trước khi bỏ người nghe đi, nếu không nó còn bị giữ lại |
| [`LiveData` của Android](https://developer.android.com/topic/libraries/architecture/livedata) | Người nghe gắn với vòng đời của màn hình. Màn hình bị hủy thì tự được gỡ |

## Họ hàng và chỗ hay nhầm

- **Pub/sub qua message broker** (Kafka, RabbitMQ...) cùng tinh thần nhưng khác tầng. Trong Observer, nơi có tin tự giữ danh sách và gọi hàm trực tiếp trong cùng chương trình. Qua broker, hai bên không biết nhau, chạy ở máy khác nhau, và tin có thể tới trễ, tới hai lần. Hỏi "chương trình này tắt thì tin có còn không?": với Observer thì không.
- **[[08|Mediator]]** cũng gỡ các đối tượng rời nhau, nhưng nó **hiểu** chuyện và quyết định ai phải làm gì. Subject của Observer chỉ báo, không ra lệnh.
- **[[05|State]]** quyết định đơn được chuyển sang đâu. Observer lo phần sau đó: ai cần biết.
- **[[09|Chain of Responsibility]]** cũng đi qua một danh sách, nhưng một mắt xích có thể chặn lại. Trong Observer, ai cũng nhận được tin.

[[02|Nguyên lý]] nằm phía sau: giữ các đối tượng gắn lỏng với nhau. `Order` và điểm thưởng vẫn làm việc cùng nhau, mà không bên nào phải sửa khi bên kia đổi cách làm.

## Gấp sách lại vẫn phải nhớ

1. Nơi có tin giữ một danh sách và một hợp đồng, không giữ tên ai.
2. Đã có đăng ký thì phải có thôi nghe, và phải có chỗ chắc chắn gọi nó.
3. Một người nghe hỏng không được làm người khác mất tin.
4. Đừng dựa vào thứ tự người nghe. Cần thứ tự thì viết thành quy trình.
5. Lưu xong rồi mới báo.

## Tự hỏi, tự trả lời

? Người nghe bị lỗi thì chỉ ghi nhật ký thôi sao?
Với đơn hàng thì đúng, vì trạng thái đã đổi thật rồi và không nên đổi ngược chỉ vì một tin nhắn. Nhưng "mất điểm thưởng" là chuyện lớn hơn "mất một tin nhắn". Tin nào không được phép mất thì ghi vào cơ sở dữ liệu hoặc hàng đợi để thử lại, đừng chỉ gọi hàm.

? Có nên gửi luôn trạng thái cũ?
Nên, nếu có người cần biết đơn chuyển **từ đâu** sang đâu. Người nghe tự nhớ trạng thái cũ thì dễ lệch, vì có thể nó đăng ký giữa chừng.

? Dùng tham chiếu yếu như bản Rust thì khỏi lo quên thôi nghe?
Đỡ lo, nhưng có mặt trái. Đăng ký một người nghe mà không ai khác giữ nó thì nó biến mất ngay, và bạn sẽ thắc mắc sao không có tin. Ở những ngôn ngữ có bộ dọn rác, lúc nó biến mất còn không đoán trước được. Gọi thôi nghe rõ ràng vẫn dễ hiểu hơn.

? Một người nghe cho mọi đơn hàng thì đăng ký vào từng đơn sao?
Không cần. Hãy đặt danh sách ở một nơi chung, ví dụ một đối tượng `OrderEvents`, và mọi đơn báo tin qua đó. Mẫu vẫn vậy, chỉ là nơi có tin giờ là cả hệ thống đơn hàng.
