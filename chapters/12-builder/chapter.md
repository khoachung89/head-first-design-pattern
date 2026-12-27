---
part: 3
title: Builder
vi: Người dựng
gof: Tạo dựng
hf: 14
one: Gom từng phần của một đối tượng phức tạp vào một **người dựng**, gọi tên từng phần, rồi kiểm tra một lần và giao ra đối tượng hoàn chỉnh.
search: The Builder pattern explained in Vietnamese through a food order with many optional parts, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Đơn hàng đầu tiên của Món Tới chỉ cần hai thứ: giao tới đâu và ăn món gì. Tạo một đơn là gọi constructor với hai tham số, đọc là hiểu ngay.

Rồi khách muốn ghi chú cho bếp. Muốn hẹn giờ. Muốn nhập mã giảm giá, xin thêm dụng cụ ăn, gửi món làm quà cho bạn. Phần nào cũng **không bắt buộc**, và hầu hết đơn chỉ dùng một hai phần.

Đơn vẫn là một đối tượng. Chỉ có việc **tạo ra nó** là ngày càng rối.

## Cách viết đầu tiên và chỗ nó gãy

Cách quen tay là thêm tham số vào constructor. Để người chỉ cần đơn gọn khỏi phải truyền một dãy `null`, ta viết thêm vài constructor ngắn gọi sang constructor dài.

@code java/Before.java#don Mỗi phần mới, constructor dài thêm một ô

Bây giờ có khách đặt đơn 120.000đ, dặn "Ít hành" và nhập mã `GIAM20` để được giảm 20.000đ.

@code java/Before.java#goi Nơi tạo đơn

@out before.txt

Bếp nhận được lời dặn "GIAM20", còn hệ thống đi tìm mã giảm giá tên là "Ít hành". Khách trả đủ 120.000đ thay vì 100.000đ. Trình biên dịch không nói gì, vì ghi chú và mã giảm giá cùng là `String`: đổi chỗ cho nhau vẫn đúng kiểu.

| Chỗ yếu | Hậu quả |
|---|---|
| Các tham số chỉ phân biệt nhau bằng vị trí | Hai ô cùng kiểu bị đổi chỗ mà không ai báo |
| Phần không dùng vẫn phải truyền `null`, `false` | Đọc nơi gọi không biết `true` nghĩa là gì |
| Mỗi tổ hợp cần một constructor ngắn | Đã có bản nhận địa chỉ, tiền, mã giảm giá thì không viết được bản nhận địa chỉ, tiền, ghi chú: Java thấy chúng giống hệt nhau |

Dùng setter thì sao? `order.setNote("Ít hành")` có tên rõ ràng, hết nhầm. Nhưng giữa lúc `new` và lúc gọi xong setter cuối cùng, đơn đang dở dang mà ai cầm nó cũng tưởng là đơn thật. Và đơn sẽ còn sửa được mãi, kể cả khi bếp đã nấu.

## Ý tưởng

Tách hai giai đoạn ra. Trong lúc **gom từng phần**, mọi thứ được phép dở dang. Từ lúc **giao ra**, đơn phải đầy đủ, hợp lệ và không đổi nữa.

Giai đoạn đầu thuộc về một đối tượng riêng, gọi là builder. Nó có một hàm có tên cho mỗi phần, và một hàm `build()` để kết thúc. Nơi gọi chỉ nhắc tới những phần mình cần.

Giống như ghi phiếu gọi món: gạch, sửa, thêm thoải mái trên phiếu. Chỉ khi phiếu được đọc lại và gửi vào bếp thì mới thành đơn.

> Đối tượng dở dang nên có một kiểu riêng, đừng để nó mang tên của đối tượng thật.

## Hình dáng của mẫu

```class
title Builder giữ phần dở dang, chỉ build() mới tạo ra Order
Công_thức @1,1 { officeLunch() }
Order.Builder @2,1 { dish(name, price, qty); note(text); voucher(code); build(): Order }
Order @3,1 { address; note; voucher; toPay() }
Line @3,2 { dish; price; qty }
Công_thức --> Order.Builder : gọi từng bước
Order.Builder ..> Order : build()
Order o-> Line
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Product (thứ được dựng) | `Order` | Không đổi được sau khi ra đời, không cho gọi constructor từ ngoài |
| Builder (người dựng) | `Order.Builder` | Nhận từng phần, kiểm tra cả đơn, tạo `Order` |
| Director (người biết công thức) | `officeLunch` | Gọi các bước theo một công thức có sẵn. Có thể không cần |

```seq
title Kiểm tra dồn về build(), vì lúc đó mới biết đủ mọi phần
actors Ứng dụng, Order.Builder, Order
Ứng dụng -> Order.Builder: voucher("GIAM20")
note Order.Builder: chưa có món, chưa vội báo lỗi
Ứng dụng -> Order.Builder: dish("Phở bò", 60000, 2)
Ứng dụng -> Order.Builder: note("Ít hành")
Ứng dụng -> Order.Builder: build()
Order.Builder -> Order: new Order(this)
Order.Builder -> Order.Builder: có món chưa? đủ 100000đ chưa?
Order.Builder --> Ứng dụng: đơn hợp lệ
```

Bản vẽ gốc của mẫu này trong sách GoF có thêm một lớp cha trừu tượng cho builder, để cùng một công thức dựng ra được nhiều loại sản phẩm khác nhau. Trong công việc hằng ngày, bạn sẽ gặp nhiều hơn dạng gọn ở trên: một builder cho một lớp, các lời gọi nối đuôi nhau.

## Viết thành code

**Bước 1.** `Order` đóng cửa constructor, chỉ nhận một builder. Mọi thuộc tính đều `final`. Danh sách món được chép ra bản riêng bằng `List.copyOf`, nếu không thì ai còn giữ builder vẫn thêm được món vào đơn đã giao.

@code java/Main.java#don

**Bước 2.** Builder có thuộc tính thường, sửa thoải mái. Phần bắt buộc là địa chỉ thì đòi ngay ở constructor, không thể quên. Mỗi hàm trả về `this` để gọi nối tiếp.

@code java/Main.java#builder

**Bước 3.** `build()` là cửa ra duy nhất. Luật "mã giảm giá cần đơn từ 100.000đ" dính tới cả mã lẫn món, nên không đặt được trong `voucher()`: lúc đó khách có thể chưa chọn món nào.

@code java/Main.java#build

**Bước 4.** Tổ hợp nào hay dùng thì viết thành công thức. Hàm này trả về builder chứ không trả về đơn, nên nơi gọi còn thêm được ghi chú.

@code java/Main.java#cong-thuc

**Bước 5.** Nơi gọi đọc lên như một phiếu gọi món. Phần nào không có thì không nhắc tới.

@code java/Main.java#dung

@out expected.txt

Đơn đủ thứ có tổng 125.000đ, trừ 20.000đ còn 105.000đ. Đơn quên món và đơn quá nhỏ bị chặn ngay lúc dựng, không lọt được vào bếp.

## Sang ngôn ngữ khác

Lớp `Builder` ở Java giải quyết hai việc: đặt tên cho từng phần, và kiểm tra trước khi giao. Nhiều ngôn ngữ làm sẵn việc thứ nhất, nên lớp đó **không cần tồn tại**.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Tham số có tên và có giá trị mặc định: `voucher: "GIAM20"`. Constructor thấy đủ mọi phần nên kiểm tra luôn tại đó |
| Python | `@dataclass(frozen=True, kw_only=True)` bắt nơi gọi viết tên từng phần. `__post_init__` là chỗ kiểm tra |
| TypeScript | Truyền một object literal, phần tùy chọn đánh dấu `?`. Hàm `createOrder` giữ vai `build()` |
| Go | Functional options: mỗi lựa chọn là một hàm nhỏ, `NewOrder` áp từng cái rồi kiểm tra |
| Rust | Không có tham số mặc định, nên builder rất phổ biến. `build` trả về `Result`, và sau khi gọi thì builder không dùng lại được |

@code python/main.py#don Python: không có lớp Builder nào

@code go/main.go#don Go: builder biến thành một danh sách hàm

Ở C#, có một lối viết khác là thuộc tính `required` và `init` với cú pháp `new Order { Note = "Ít hành" }`. Nó cũng đặt tên rõ ràng, nhưng các thuộc tính được gán **sau** khi constructor chạy xong, nên không có chỗ tự nhiên để kiểm tra những luật dính tới nhiều phần.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Đối tượng có nhiều phần tùy chọn và ngôn ngữ không có tham số đặt tên, như Java hay Rust.
- Các phần được gom dần ở nhiều nơi: màn hình này thêm món, màn hình kia thêm mã giảm giá.
- Muốn đối tượng cuối cùng không đổi được, mà việc tạo nó lại cần nhiều bước.

Đừng dùng khi:

- Chỉ có hai ba phần, kiểu khác nhau. Constructor đọc nhanh hơn.
- Ngôn ngữ của bạn có tham số đặt tên và bạn có đủ dữ liệu cùng một lúc. Viết thêm builder là chép lại thứ đã có.

Cái giá phải trả: ở Java, mỗi thuộc tính phải khai báo hai lần, thêm phần mới là sửa cả hai chỗ. Và phần bắt buộc nếu để thành một hàm của builder thì chỉ bị phát hiện thiếu lúc chạy. Vì vậy, hãy đòi nó ngay ở constructor của builder như `Order.to(address)`.

## Gặp ngoài đời

| Ở đâu | Builder làm gì |
|---|---|
| [`HttpRequest.Builder` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpRequest.Builder.html) | Gom địa chỉ, header, thời gian chờ. `build()` trả về request không đổi được, và báo lỗi nếu chưa có địa chỉ |
| [Protocol Buffers cho Java](https://protobuf.dev/getting-started/javatutorial/) | Mọi message sinh ra đều không đổi được, muốn tạo thì phải qua builder của nó |
| [`WebApplicationBuilder` của ASP.NET Core](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.webapplicationbuilder) | Đăng ký dịch vụ, cấu hình, ghi log trước, rồi `Build()` ra ứng dụng web |
| [grpc-go](https://pkg.go.dev/google.golang.org/grpc#NewClient) | `NewClient(target, opts...)` nhận một dãy `DialOption`, đúng kiểu functional options |
| [Hướng dẫn viết thư viện Rust](https://rust-lang.github.io/api-guidelines/type-safety.html#c-builder) | Có hẳn một mục khuyên dùng builder khi giá trị khó tạo |

## Họ hàng và chỗ hay nhầm

- **[[10|Factory Method]]** quyết định tạo **loại nào**, và trả kết quả ngay trong một lời gọi. Builder đã biết loại, chỉ lo ghép **từng phần** qua nhiều lời gọi.
- **[[11|Abstract Factory]]** tạo cả một họ đối tượng cho khớp nhau. Builder tạo một đối tượng, nhưng cầu kỳ.
- **[[13|Prototype]]** bắt đầu từ một đối tượng đã có rồi sửa vài chỗ. Builder bắt đầu từ tờ giấy trắng.
- **[[20|Composite]]** hay là thứ được builder dựng ra, vì ghép tay một cái cây nhiều tầng rất dễ sai.

Chỗ hay nhầm nhất: thấy các lời gọi nối đuôi nhau thì tưởng là Builder. `stream.filter(...).map(...)` cũng nối đuôi, nhưng mỗi bước là một phép xử lý dữ liệu. Hãy tìm hàm kết thúc biến phần dở dang thành một đối tượng hoàn chỉnh.

[[02|Nguyên lý]] nằm phía sau: mỗi lớp một lý do để thay đổi. `Order` lo việc của một đơn đã có, builder lo việc làm sao để có đơn.

## Gấp sách lại vẫn phải nhớ

1. Builder đặt tên cho từng phần, để hai phần cùng kiểu không bị đổi chỗ.
2. Dở dang thì ở trong builder. Ra khỏi `build()` là hợp lệ và không đổi nữa.
3. Luật nào dính tới nhiều phần thì kiểm tra trong `build()`.
4. Phần bắt buộc đòi ngay từ đầu, phần tùy chọn mới để thành hàm.
5. Có tham số đặt tên thì thường không cần builder.

## Tự hỏi, tự trả lời

? Gọi build() hai lần trên cùng một builder thì được gì?
Hai đơn riêng, vì mỗi lần `build()` tạo một `Order` mới với danh sách món được chép ra. Nếu bỏ `List.copyOf` thì hai đơn dùng chung một danh sách, thêm món cho đơn sau là đơn trước cũng đổi. Bản Rust chặn hẳn chuyện này, vì `build(self)` tiêu thụ luôn builder.

? Có bắt buộc phải có Director không?
Không. Trong ví dụ, đơn gọn và đơn đủ thứ đều được dựng thẳng từ nơi gọi. Director chỉ đáng viết khi có một công thức lặp lại nhiều nơi, và thường chỉ là một hàm như `officeLunch`.

? Dùng kiểu riêng cho mã giảm giá thay cho String thì có hết lỗi đổi chỗ không?
Hết. Nếu có lớp `Voucher` thì truyền nhầm ghi chú vào là không biên dịch được, và đó là việc nên làm dù có builder hay không. Nhưng dãy `null` và `false` vẫn còn đó, nên hai cách bổ sung cho nhau.

? Trong TypeScript, viết sai tên phần tùy chọn thì ai báo?
Trình soạn thảo và `tsc` báo, khi bạn truyền thẳng một object literal. `node main.ts` chỉ bỏ phần kiểu đi rồi chạy, không kiểm tra kiểu. Vì vậy dự án thật nên chạy `tsc --noEmit` trước khi phát hành.
