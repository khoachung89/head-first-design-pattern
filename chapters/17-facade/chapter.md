---
part: 4
title: Facade
vi: Mặt tiền
gof: Cấu trúc
hf: 7
one: Đặt **một cửa đơn giản** trước nhiều bộ phận phức tạp, để người dùng chỉ phải nói điều mình muốn.
search: The Facade pattern explained in Vietnamese through one place-order call over five subsystems, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Khách bấm "Đặt hàng". Với khách, đó là một việc. Với Món Tới, đó là năm bộ phận cùng làm:

- Bếp trả lời quán còn mở không, rồi nhận nấu.
- Tính giá cộng tiền món và phí giao.
- Thanh toán thu tiền.
- Giao hàng tìm tài xế.
- Tin nhắn báo cho khách.

Từng bộ phận đều viết tốt và có kiểm thử riêng. Khó khăn nằm ở chỗ khác: phải gọi chúng **theo đúng thứ tự**, và phải biết làm gì khi một bước hỏng. Món Tới lại có hai nơi đặt hàng là ứng dụng và trang web.

## Cách viết đầu tiên và chỗ nó gãy

Màn hình của ứng dụng tự gọi từng bộ phận.

@code java/Before.java#ung-dung Ứng dụng: hỏi quán trước, thu tiền sau

Nhóm làm web viết trang của mình sau đó vài tháng. Họ cũng gọi đúng năm bộ phận ấy, chỉ khác thứ tự một chút.

@code java/Before.java#web Trang web: thu tiền trước, hỏi quán sau

@out before.txt

Hai khách cùng đặt ở một quán vừa đóng cửa. Khách dùng ứng dụng không mất gì. Khách dùng web mất 115.000đ và không có món.

Nhìn riêng từng dòng thì code của trang web không sai: mọi hàm được gọi đều chạy đúng. Thứ sai là **thứ tự**, mà thứ tự thì không được ghi ở đâu cả. Nó nằm trong đầu người viết màn hình đầu tiên.

Mỗi màn hình cũng đang phải biết cả năm bộ phận. Ngày thêm bộ phận thứ sáu, ví dụ tích điểm, cả hai nơi cùng phải sửa. Có thêm ứng dụng cho máy tính bảng đặt tại quán thì thành ba nơi.

## Ý tưởng

Khi vào khách sạn, ta nói với lễ tân "cho tôi một phòng, sáng mai cần taxi". Ta không gọi xuống buồng phòng, bảo vệ và hãng xe. Lễ tân biết phải gọi ai, theo thứ tự nào, và xoay xở khi hết xe.

Món Tới cũng cần một quầy như vậy. Quầy có đúng một câu: *đặt hàng*. Phía sau nó là năm bộ phận cũ, giữ nguyên. Ứng dụng và web đều đến quầy.

> Người dùng nói điều mình muốn. Mặt tiền lo cách làm.

## Hình dáng của mẫu

```class
title Hai màn hình chỉ biết một quầy, quầy biết các bộ phận
AppScreen @2,1 { order() }
WebPage @3,1 { order() }
OrderDesk @2,2 { place(shop, portions, area) }
Kitchen @1,3 { isOpen(shop); cook(...) }
Payment @2,3 { charge(...); refund(...) }
Delivery @3,3 { findDriver(area) }
AppScreen --> OrderDesk
WebPage --> OrderDesk
OrderDesk o-> Kitchen
OrderDesk o-> Payment
OrderDesk o-> Delivery
```

Hình bỏ bớt `Pricing` và `Notice` cho dễ nhìn. Quầy cũng giữ hai bộ phận này.

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Facade (mặt tiền) | `OrderDesk` | Biết gọi ai, theo thứ tự nào, hỏng thì làm gì |
| Subsystem (các bộ phận) | `Kitchen`, `Pricing`, `Payment`, `Delivery`, `Notice` | Làm việc của mình, không biết có mặt tiền |
| Client (người dùng) | Ứng dụng, web | Gọi một câu và nhận một câu trả lời |

```seq
title Không tìm được tài xế: quầy tự trả lại tiền
actors Web, OrderDesk, Kitchen, Payment, Delivery
Web -> OrderDesk: place(Cơm Cô Ba, 1, Q9)
OrderDesk -> Kitchen: isOpen(Cơm Cô Ba)
Kitchen --> OrderDesk: có
OrderDesk -> Payment: charge(65000)
OrderDesk -> Delivery: findDriver(Q9)
Delivery --> OrderDesk: không có ai
OrderDesk -> Payment: refund(65000)
OrderDesk --> Web: không có tài xế, đã hoàn tiền
```

## Viết thành code

**Bước 1.** Giữ nguyên các bộ phận. Chúng không biết có mặt tiền, và cũng không cần đổi gì để có nó.

@code java/Main.java#bo-phan Ba trong năm bộ phận

**Bước 2.** Viết mặt tiền. Thứ tự các bước và cách xử lý khi hỏng giờ nằm ở một chỗ, đọc từ trên xuống là hiểu.

@code java/Main.java#facade

`OrderDesk` nhận năm bộ phận từ bên ngoài thay vì tự `new`. Nhờ vậy kiểm thử có thể đưa vào một `Payment` giả.

**Bước 3.** Mọi nơi đặt hàng gọi cùng một hàm.

@code java/Main.java#dung

@out expected.txt

Quán đóng cửa thì không có dòng thu tiền nào. Không có tài xế thì tiền được trả lại. Web và ứng dụng không cần biết hai luật này, nên cũng không thể làm sai.

Để ý dòng cuối. Trang danh sách quán chỉ muốn biết quán có mở không, và nó hỏi thẳng `Kitchen`. **Mặt tiền không cấm ai đi cửa sau.** Nó là đường tắt cho việc hay làm, không phải bức tường.

## Sang ngôn ngữ khác

Mặt tiền là một ý tưởng về **ranh giới**, không nhất thiết là một lớp. Ngôn ngữ có module hoặc package tốt thì chính module đó là mặt tiền.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Giống Java. Để các bộ phận ở mức `internal` thì dự án khác không gọi được, khi đó cần thêm một hàm tạo sẵn `OrderDesk` cho họ |
| Python | Có thể tự tạo sẵn các bộ phận và chỉ cho thay bộ phận nào cần. Trong một package, file `__init__.py` thường là mặt tiền |
| TypeScript | Mặt tiền là một hàm `placeOrder`, module chỉ `export` đúng hàm đó |
| Go | Tên viết thường thì không ra khỏi package, nên package chỉ để lộ `OrderDesk`. Lỗi trả về là giá trị `error` |
| Rust | Một module với một hàm `pub`. Lý do từ chối là một `enum`, nên khi dùng `match`, trình biên dịch nhắc nếu bỏ sót một lý do |

@code rust/main.rs#facade Rust: mặt tiền là một module

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Từ hai nơi trở lên phải gọi cùng một nhóm bộ phận theo cùng một thứ tự.
- Một thư viện mạnh nhưng nhiều nút vặn, còn mình chỉ dùng vài cách quen thuộc.
- Muốn dọn dần một phần code rối. Đặt mặt tiền ở trước, cho mọi người gọi qua đó, rồi mới sửa phía sau.

Đừng dùng khi:

- Mặt tiền chỉ có những hàm chuyển tiếp một đối một. Nó không giấu được gì, chỉ thêm một chỗ phải sửa.
- Mỗi nơi gọi cần một trình tự khác hẳn nhau. Ép chung vào một hàm sẽ sinh ra hàng loạt tham số bật tắt.

Cái giá phải trả: mặt tiền **rất dễ phình**. Vì nó đã giữ sẵn mọi bộ phận, ai có việc mới cũng thấy tiện tay viết vào đó. Vài năm sau `OrderDesk` có 60 hàm: đặt, hủy, đổi món, đối soát, báo cáo. Hãy chia theo việc của người dùng, chẳng hạn một quầy đặt hàng và một quầy đối soát. Và để luật ở đúng bộ phận của nó: công thức giá thuộc về `Pricing`, mặt tiền chỉ hỏi kết quả.

Cũng cần nói thật là hoàn tiền trong đời thực khó hơn ví dụ này. Lệnh hoàn cũng có thể hỏng, máy chủ có thể tắt giữa chừng. Mặt tiền cho bạn một chỗ để xử lý chuyện đó, chứ không tự giải quyết nó.

## Gặp ngoài đời

| Ở đâu | Che bớt điều gì |
|---|---|
| [`subprocess.run` của Python](https://docs.python.org/3/library/subprocess.html) | Một hàm cho hầu hết nhu cầu chạy chương trình khác. Tài liệu nói rõ: việc phức tạp hơn thì dùng thẳng lớp `Popen` bên dưới |
| [`http.Get` của Go](https://pkg.go.dev/net/http#Get) | Gọi giúp một client mặc định. Muốn tự đặt header thì tạo request và dùng client |
| [`File.ReadAllText` của .NET](https://learn.microsoft.com/en-us/dotnet/api/system.io.file.readalltext) | Mở file, đọc hết thành chuỗi, rồi đóng file, trong một lời gọi |

Cả ba đều để ngỏ lớp bên dưới cho người cần nhiều hơn. Đó là dấu hiệu của một mặt tiền tốt.

Cẩn thận với cái tên: [Facade của Laravel](https://laravel.com/docs/12.x/facades) là một cách gọi các đối tượng trong service container bằng cú pháp hàm tĩnh. Chính tài liệu của họ mô tả chúng là "static proxies". Vai trò đó gần với [[18|Proxy]] hơn là mẫu trong chương này.

## Họ hàng và chỗ hay nhầm

- **[[16|Adapter]]** cũng đưa ra một hợp đồng khác. Adapter phải **vừa** với một hợp đồng đã có người chờ sẵn. Facade tự nghĩ ra hợp đồng sao cho **gọn** nhất. Adapter thường bọc một đối tượng, Facade thường che nhiều, nhưng số lượng không phải điểm chính.
- **[[08|Mediator]]** cũng đứng giữa nhiều đối tượng. Với Facade, lời gọi chỉ đi một chiều và các bộ phận không biết có nó. Với Mediator, các bên **biết** người điều phối và chủ động báo về cho nó.
- **[[18|Proxy]]** đứng trước **một** đối tượng, giữ nguyên hợp đồng, để canh việc gọi. Facade đổi hẳn hợp đồng và không canh gì cả.
- **[[15|Decorator]]** thêm việc cho một đối tượng mà không đổi hợp đồng. Facade không thêm việc mới, nó chỉ gọi đúng thứ tự những việc đã có.
- **[[19|Bridge]]** cũng có một lớp phía trên gọi xuống lớp phía dưới, nhưng để **cả hai bên** đổi riêng được. Facade chỉ lo cho bên gọi được nhẹ.

[[02|Nguyên lý]] nằm phía sau: chỉ nói chuyện với người quen. Trước đây mỗi màn hình quen năm bộ phận, giờ chỉ quen một quầy.

## Gấp sách lại vẫn phải nhớ

1. Một cửa đơn giản trước nhiều bộ phận phức tạp.
2. Thứ tự và cách xử lý khi hỏng nằm ở một chỗ.
3. Các bộ phận không biết có mặt tiền.
4. Mặt tiền là đường tắt, không phải bức tường.
5. Chia mặt tiền theo việc của người dùng, đừng để nó phình.

## Tự hỏi, tự trả lời

? Mặt tiền khác gì một lớp service bình thường?
Nhiều khi không khác. Lớp `OrderService` trong các dự án web thường chính là một mặt tiền: nó gọi vài bộ phận theo đúng thứ tự. Tên gọi "Facade" có ích khi bạn muốn nhấn mạnh rằng nó che một nhóm lớp và nên được giữ mỏng.

? Có nên cấm mọi nơi gọi thẳng vào bộ phận phía sau không?
Mặc định thì không. Nhưng với việc nguy hiểm, như thu tiền, thì nên cấm bằng công cụ của ngôn ngữ: để `Payment` ở mức nội bộ của package. Khi ấy việc cấm là quyết định riêng của bạn về ranh giới, không phải yêu cầu của mẫu.

? Có thể có hai mặt tiền trước cùng một nhóm bộ phận không?
Có, và thường là tốt. Khách cần "đặt hàng", nhân viên cần "đối soát cuối ngày". Hai quầy có thể cùng dùng `Payment` mà không cần biết nhau.

? Mặt tiền có nên là đối tượng duy nhất trong chương trình không?
Thường chỉ cần tạo một cái rồi truyền đi. Đừng vội biến nó thành [[14|Singleton]], vì như vậy kiểm thử sẽ khó thay các bộ phận bên trong.
