---
part: 2
title: Chain of Responsibility
vi: Chuỗi trách nhiệm
gof: Hành vi
hf: 14
one: Yêu cầu đi qua một dãy bước xử lý. Mỗi bước hoặc trả lời luôn, hoặc chuyển cho **bước sau**, và không cần biết sau mình là ai.
search: The Chain of Responsibility pattern explained in Vietnamese through order checks in a food ordering app, with middleware, diagrams and code in six languages.
---

## Chuyện ở Món Tới

Trước khi nhận một đơn, Món Tới phải kiểm tra vài điều. Giỏ có món không? Quán còn mở không? Địa chỉ có nằm trong vùng giao không? Voucher còn dùng được không? Chỉ cần một câu trả lời là "không" thì đơn bị từ chối, kèm lý do.

Danh sách này không đứng yên. Tháng sau có thêm bước chặn khách đặt rồi không nhận nhiều lần. Khách tự tới lấy thì lại không cần xét vùng giao.

Mỗi bước thì ngắn và rõ. Thứ hay thay đổi là **có những bước nào, và bước nào chạy trước**.

## Cách viết đầu tiên và chỗ nó gãy

Cách dễ nghĩ ra nhất là viết hết vào một hàm, điều kiện này lồng trong điều kiện kia.

@code java/Before.java#nhan Hàm nhận đơn

Lan có voucher GIAM20, dùng được một lần. Lần đầu Lan nhập nhầm địa chỉ ở Thủ Đức, bị từ chối, rồi sửa lại thành Quận 3.

@out before.txt

Lan chưa mua được gì mà voucher đã mất. Hàm này xét voucher **trước** vùng giao, và lúc xét thì xóa luôn voucher khỏi danh sách. Đơn bị từ chối ở bước sau, nhưng không ai trả voucher lại.

| Chỗ yếu | Hậu quả |
|---|---|
| Thứ tự các bước chìm trong các lớp ngoặc | Voucher bị trừ quá sớm mà đọc lướt không thấy |
| Lý do từ chối nằm xa điều kiện của nó | "Giỏ đang trống" ở cuối hàm, còn điều kiện ở đầu hàm |
| Mọi bước dính trong một hàm | Đơn tới lấy cần bỏ bước vùng giao, nên phải chép cả hàm hoặc thêm một cờ |

Đảo hai `if` là sửa được lỗi của Lan. Viết lại thành các `if` nối tiếp, sai thì `return` ngay, sẽ dễ đọc hơn nhiều, và với vài bước cố định thì tới đó là đủ. Nhưng Món Tới có hai loại đơn với hai bộ bước khác nhau, nên cần đi thêm một đoạn.

## Ý tưởng

Tách mỗi lần kiểm tra thành **một bước** riêng, rồi nối các bước thành chuỗi. Đơn hàng vào bước đầu. Mỗi bước có hai lựa chọn: trả lời luôn, hoặc chuyển đơn cho bước sau.

Một bước không biết sau mình là ai, cũng không biết mình đứng thứ mấy. Nhờ vậy, thêm, bớt hay đổi chỗ các bước chỉ là sửa nơi nối chuỗi.

> Mỗi bước chỉ cần trả lời một câu: việc này dừng ở tôi, hay đi tiếp?

Có hai kiểu chuỗi, và người ta gọi cả hai bằng cùng một tên:

| Kiểu | Ai làm việc | Ví dụ |
|---|---|---|
| Một người nhận | Bước nào xử lý được thì nhận, các bước sau không thấy yêu cầu nữa | Duyệt hoàn tiền: nhân viên duyệt khoản nhỏ, khoản lớn chuyển trưởng ca, lớn nữa chuyển quản lý |
| Ai cũng tới lượt | Bước nào cũng làm phần của mình rồi cho đi tiếp, trừ khi có lý do để chặn | Kiểm tra đơn trong chương này, và middleware của các thư viện web |

Cấu trúc của hai kiểu giống hệt nhau, chỉ khác ở chỗ việc chuyển tiếp là ngoại lệ hay là bình thường.

## Hình dáng của mẫu

```class
title Mỗi bước giữ bước đứng sau mình, và chỉ biết nó là một Step
Step @2,1 <<abstract>> { next: Step; handle(order); pass(order) }
NotEmpty @1,2 { handle(order) }
InArea @2,2 { areas; handle(order) }
UseVoucher @3,2 { live; handle(order) }
Log @4,2 { handle(order) }
Step o-> Step : bước sau
NotEmpty --|> Step
InArea --|> Step
UseVoucher --|> Step
Log --|> Step
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Handler (hợp đồng) | `Step` | Giữ bước sau, có hàm `pass` để chuyển tiếp |
| Concrete handler (bước cụ thể) | `NotEmpty`, `RestaurantOpen`, `InArea`, `UseVoucher`, `Log` | Lo đúng một việc, rồi dừng hoặc chuyển |
| Client (nơi gửi yêu cầu) | `main` | Nối chuỗi, đưa đơn vào bước đầu |

```seq
title Đơn D-23 bị chặn ở vùng giao, nên bước voucher không hề được gọi
actors Ứng dụng, Log, InArea, UseVoucher
Ứng dụng -> Log: handle(D-23, Thủ Đức)
Log -> InArea: pass
InArea --> Log: ngoài vùng giao
Log --> Ứng dụng: in ra, trả về
== Lan sửa địa chỉ thành Quận 3 ==
Ứng dụng -> Log: handle(D-23, Quận 3)
Log -> InArea: pass
InArea -> UseVoucher: pass
UseVoucher -> UseVoucher: đơn được nhận, trừ voucher
UseVoucher --> InArea: nhận đơn
InArea --> Log: nhận đơn
Log --> Ứng dụng: in ra, trả về
```

Hình bỏ bớt hai bước `NotEmpty` và `RestaurantOpen` cho gọn. Hãy để ý đường về: câu trả lời đi ngược lại qua từng bước đã chuyển tiếp. Phần sau sẽ dùng tới điều này.

## Viết thành code

**Bước 1.** Viết lớp cha. Nó giữ bước sau và lo việc chuyển tiếp, để các bước con không phải tự kiểm tra xem mình có đứng cuối chuỗi không.

@code java/Main.java#hop-dong

**Bước 2.** Mỗi lần kiểm tra thành một lớp. Điều kiện và lý do từ chối giờ nằm cạnh nhau.

@code java/Main.java#kiem-tra

**Bước 3.** Có những việc cần biết kết quả của **phần còn lại**. Gọi `pass` trước, nhận câu trả lời, rồi mới làm.

@code java/Main.java#truoc-sau

`UseVoucher` chỉ trừ voucher sau khi mọi bước đứng sau nó đã đồng ý. Dù ai đó xếp nó lên trước bước vùng giao, Lan vẫn không mất voucher. Còn `Log` đứng đầu chuỗi, nên nó thấy câu trả lời cuối cùng của mọi đơn.

**Bước 4.** Nối chuỗi. Thứ tự các bước giờ nằm trên một câu lệnh, ai cũng đọc được.

@code java/Main.java#dung

@out expected.txt

Lần này D-23 bị từ chối vì địa chỉ, sửa xong thì được nhận cùng voucher. D-24 dùng voucher TET đã hết hạn nên bị chặn ở bước cuối. D-25 ở Thủ Đức nhưng khách tự tới lấy, nên đi qua chuỗi không có bước vùng giao.

## Sang ngôn ngữ khác

Mỗi bước chỉ có một hàm, nên nhiều ngôn ngữ viết chuỗi bằng hàm thay cho lớp. Hàm `next` được **đưa vào** mỗi lần gọi, thay vì cất sẵn trong đối tượng.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Mỗi bước là một lambda `(order, next)`. `Aggregate` gói chúng lại từ cuối lên đầu |
| Python | Mỗi bước là một hàm. Bước cần cấu hình thì là hàm trả về hàm |
| TypeScript | Cùng dạng `(order, next)`, gần giống cách viết middleware của Express và Koa |
| Go | `func(next Handler) Handler`, đúng thói quen viết middleware quanh `http.Handler`. Lý do từ chối là một `error` |
| Rust | Mỗi bước nhận phần chuỗi còn lại dưới dạng `Next`. Gọi `pass` là dùng hết nó, nên trình biên dịch không cho chuyển tiếp hai lần |

@code go/main.go#chuoi Go: mỗi bước bọc lấy phần đứng sau nó

Đưa `next` vào lúc gọi có một cái lợi thật: một bước dùng được trong nhiều chuỗi cùng lúc. Ở bản Java, mỗi đối tượng chỉ nhớ một bước sau, nên `main` phải tạo `new Log()` riêng cho từng chuỗi. Dùng chung một đối tượng thì chuỗi sau sẽ nối đè lên chuỗi trước.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Có nhiều bước xử lý độc lập, và danh sách hoặc thứ tự còn thay đổi.
- Cùng một nhóm bước cần ghép theo nhiều cách, như đơn giao và đơn tới lấy.
- Nơi gửi yêu cầu không nên biết ai sẽ xử lý nó.

Đừng dùng khi:

- Chỉ có vài điều kiện cố định. Mấy dòng `if` nối tiếp nhau dễ đọc hơn.
- Khách cần thấy **mọi** lỗi cùng lúc, như khi điền biểu mẫu. Chuỗi dừng ở lỗi đầu tiên. Khi đó hãy chạy hết một danh sách kiểm tra rồi gom các lỗi lại.

Cái giá phải trả:

- **Khó lần theo.** Nhìn một bước thì không biết trước và sau nó là gì. Muốn biết đơn dừng ở đâu, phải ghi lại hoặc dò từng bước.
- **Quên chuyển tiếp thì không ai báo.** Một bước quên gọi `pass` sẽ lặng lẽ chặn phần còn lại.
- **Có thể không ai nhận.** Với kiểu "một người nhận", phải quyết định trước chuyện gì xảy ra khi đi hết chuỗi.
- **Thứ tự vẫn quan trọng.** Mẫu này làm thứ tự dễ thấy và dễ đổi, chứ không tự chọn thứ tự đúng cho bạn.

## Gặp ngoài đời

| Ở đâu | Chuỗi là gì |
|---|---|
| [`Filter` của Jakarta Servlet](https://jakarta.ee/specifications/servlet/6.0/apidocs/jakarta.servlet/jakarta/servlet/Filter.html) | Mỗi filter gọi `chain.doFilter()` để đi tiếp, hoặc không gọi để chặn request |
| [Middleware của Express](https://expressjs.com/en/guide/using-middleware/) | Không kết thúc request thì phải gọi `next()`. Quên gọi thì request bị treo |
| [Middleware của ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/) | Mỗi middleware chọn có gọi phần sau hay không, và làm được việc cả trước lẫn sau đó |
| [Sự kiện nổi lên trong trình duyệt](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling) | Cú bấm đi từ phần tử trong cùng ra các phần tử bao ngoài, tới khi có nơi gọi `stopPropagation()` |

## Họ hàng và chỗ hay nhầm

- **[[15|Decorator]]** cũng là các đối tượng gọi nối nhau, và middleware nhìn rất giống nó. Khác ở ý định: Decorator **thêm việc** quanh một đối tượng chính và thường luôn gọi vào trong. Ở Chain, một bước **được quyền dừng** cả chuỗi, và có thể không có đối tượng chính nào.
- **[[08|Mediator]]** cũng tách nơi gửi khỏi nơi xử lý, nhưng có một nơi ở giữa biết mọi bên và chọn người cần gọi. Trong chuỗi, không ai biết toàn cảnh, trừ nơi nối nó.
- **[[07|Observer]]** báo cho mọi người nghe, và người này không chặn được người kia. Trong chuỗi, bước trước quyết định bước sau có được thấy yêu cầu hay không.

Câu hỏi giúp phân biệt: *một bước có được quyền dừng tất cả không?* Nếu có, bạn đang nhìn một chuỗi trách nhiệm.

Hai [[02|nguyên lý]] nằm phía sau: giữ các đối tượng gắn lỏng với nhau, và mỗi lớp một lý do để thay đổi.

## Gấp sách lại vẫn phải nhớ

1. Mỗi bước lo một việc, rồi dừng hoặc chuyển tiếp.
2. Bước không biết hàng xóm của mình. Chỉ nơi nối chuỗi biết thứ tự.
3. Có hai kiểu: một người nhận, hoặc ai cũng tới lượt.
4. Việc để lại hậu quả, như trừ voucher, chỉ làm khi phần còn lại đã đồng ý.
5. Vài điều kiện cố định thì mấy dòng `if` là đủ.

## Tự hỏi, tự trả lời

? Nên xếp các bước theo thứ tự nào?
Bước rẻ đứng trước, bước tốn kém đứng sau. Xem giỏ có trống không thì chỉ tốn một phép so sánh, còn hỏi hệ thống voucher có thể phải gọi qua mạng. Việc ghi lại kết quả thì đặt ngoài cùng, để thấy được cả những đơn bị chặn.

? Sao không để các bước trong một danh sách rồi chạy vòng lặp?
Nếu bước nào cũng chỉ trả lời "được" hoặc "không" thì vòng lặp gọn hơn, và nên dùng nó. Chuỗi có ích khi một bước cần làm việc **sau khi** phần còn lại chạy xong, như `UseVoucher` và `Log`.

? Hai đơn dùng cùng một voucher vào đúng một lúc thì sao?
Code trong chương không lo chuyện đó: cả hai có thể cùng thấy voucher còn. Làm thật thì việc trừ phải nằm ở cơ sở dữ liệu, bằng một lệnh vừa kiểm tra vừa trừ, và đơn nào trừ không được thì bị từ chối.

? Ném ngoại lệ có phải là một chuỗi trách nhiệm không?
Cách đi của nó rất giống: ngoại lệ đi ngược lên từng hàm gọi cho tới khi có `catch` nhận. Khác ở chỗ chuỗi đó do các lời gọi hàm tạo ra, bạn không tự nối hay đổi thứ tự được.
