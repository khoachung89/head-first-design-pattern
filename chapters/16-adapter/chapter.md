---
part: 4
title: Adapter
vi: Bộ chuyển đổi
gof: Cấu trúc
hf: 7
one: Đặt một lớp ở giữa để **đổi hợp đồng** của thứ có sẵn thành hợp đồng mà ứng dụng cần, không phải sửa bên nào.
search: The Adapter pattern explained in Vietnamese through a third-party payment gateway with a different interface, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Món Tới bắt đầu nhận thanh toán bằng thẻ, qua một cổng tên là ViDuPay. Họ gửi sang một thư viện và một tập tài liệu. Đọc xong thì thấy họ nghĩ khác mình ở gần như mọi chỗ:

| | Món Tới | ViDuPay |
|---|---|---|
| Tên hàm | thu tiền, hoàn tiền | `createTxn`, `reverseTxn` |
| Số tiền | số nguyên đồng: `150000` | chữ, đã nhân 100: `"15000000"` |
| Kết quả | thành công, không đủ tiền, thất bại | mã số: `0`, `51`, `91`... |

ViDuPay là tên bịa, nhưng chuyện nhân 100 thì có thật. [Tài liệu của VNPAY](https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html) yêu cầu đúng như vậy: muốn thu 10.000đ thì gửi `1000000`.

Không bên nào sai. Chỉ là hai hình dạng không khớp nhau, và Món Tới không sửa được thư viện của ViDuPay.

## Cách viết đầu tiên và chỗ nó gãy

Người viết màn hình thu tiền đọc tài liệu kỹ, và gọi thẳng thư viện.

@code java/Before.java#thu-tien

Vài tuần sau, một người khác viết màn hình hủy đơn. Người này cũng gọi thẳng ViDuPay.

@code java/Before.java#huy-don

@out before.txt

Khách trả 150.000đ, hủy đơn, và nhận lại 1.500đ. Màn hình vẫn báo "Đã hoàn tiền", vì với ViDuPay thì 1.500đ là một số tiền hợp lệ. Trình biên dịch cũng không giúp được gì: cả hai bên đều chỉ thấy một chuỗi chữ số.

Lỗi nằm ở một dòng, nhưng nguyên nhân thì rộng hơn. **Cách nghĩ của ViDuPay đã tràn vào ứng dụng.** Mọi màn hình chạm tới tiền đều phải nhớ nhân 100, phải nhớ mã 51 là gì. Ngày Món Tới thêm cổng thứ hai, tất cả các màn hình đó phải sửa.

## Ý tưởng

Chủ quán chỉ nói tiếng Việt, nhà cung cấp chỉ nói tiếng Nhật. Không ai bắt cả quán đi học tiếng Nhật. Họ thuê một người phiên dịch, và hai bên cứ nói tiếng của mình.

Trong code cũng vậy. Trước hết, Món Tới viết ra hợp đồng **mình muốn có**, bằng lời của mình: thu bao nhiêu đồng, hoàn bao nhiêu đồng, kết quả ra sao. Lúc này đừng nghĩ tới ViDuPay.

Sau đó viết một lớp làm theo hợp đồng ấy, bên trong gọi ViDuPay. Lớp này lo việc dịch: dịch lời gọi khi đi vào, dịch kết quả khi đi ra. Chuyện nhân 100 chỉ còn nằm ở một dòng.

> Hợp đồng do bên cần dùng đặt ra. Adapter chịu phần lệch.

## Hình dáng của mẫu

```class
title Ứng dụng chỉ biết hợp đồng của mình, chỉ adapter biết ViDuPay
Checkout @1,1 { pay(order) }
PaymentGateway @2,1 <<interface>> { charge(order, amount); refund(order, amount) }
ViDuPayAdapter @2,2 { client; charge(...); refund(...) }
CashOnDelivery @1,2 { charge(...); refund(...) }
ViDuPayClient @3,2 { createTxn(ref, text); reverseTxn(ref, text) }
Checkout --> PaymentGateway : dùng
ViDuPayAdapter ..|> PaymentGateway
CashOnDelivery ..|> PaymentGateway
ViDuPayAdapter o-> ViDuPayClient : dịch rồi gọi
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Target (hợp đồng mình cần) | `PaymentGateway` | Nói bằng lời của ứng dụng |
| Adaptee (thứ có sẵn, lệch hình) | `ViDuPayClient` | Giữ nguyên, không sửa được |
| Adapter (người dịch) | `ViDuPayAdapter` | Dịch tên hàm, đơn vị tiền và mã kết quả |

```seq
title Adapter dịch cả lời gọi đi vào lẫn kết quả đi ra
actors Ứng dụng, ViDuPayAdapter, ViDuPayClient
Ứng dụng -> ViDuPayAdapter: charge(A1, 150000)
ViDuPayAdapter -> ViDuPayAdapter: nhân 100, đổi ra chữ
ViDuPayAdapter -> ViDuPayClient: createTxn(A1, "15000000")
ViDuPayClient --> ViDuPayAdapter: 0
ViDuPayAdapter --> Ứng dụng: thành công
== khách không đủ tiền ==
Ứng dụng -> ViDuPayAdapter: charge(A2, 900000)
ViDuPayAdapter -> ViDuPayClient: createTxn(A2, "90000000")
ViDuPayClient --> ViDuPayAdapter: 51
ViDuPayAdapter --> Ứng dụng: không đủ tiền
```

## Viết thành code

**Bước 1.** Viết hợp đồng theo nhu cầu của ứng dụng. Kết quả là một `enum` có tên, không phải con số.

@code java/Main.java#hop-dong

**Bước 2.** Nhìn lại thứ có sẵn. Đây là bản giả lập thư viện của ViDuPay, coi như không ai được đụng vào.

@code java/Main.java#thu-vien

**Bước 3.** Viết adapter. Mỗi chỗ lệch thành một hàm nhỏ: `money` lo đơn vị tiền, `result` lo mã kết quả.

@code java/Main.java#adapter

Có hai chi tiết đáng dừng lại:

- `100L` chứ không phải `100`. Nhân bằng kiểu `int` thì đơn trên 21,4 triệu đồng sẽ tràn số, và ra một số tiền vô nghĩa.
- Mã lạ rơi vào `default` và thành `FAILED`. Adapter là nơi hai bên hiểu lầm nhau, nên gặp thứ không hiểu thì phải nói là hỏng, đừng đoán là ổn.

**Bước 4.** Ứng dụng chỉ nói chuyện với `PaymentGateway`.

@code java/Main.java#dung

@out expected.txt

Phần còn lại của ứng dụng không thấy chuỗi `"15000000"` hay mã `51` nào. Trả tiền mặt do Món Tới tự viết nên làm theo hợp đồng ngay từ đầu. Chỉ thứ gì **có sẵn và lệch hình** mới cần adapter.

### Adapter bằng ghép và adapter bằng kế thừa

Cách ở trên gọi là *object adapter*: adapter **giữ** một `ViDuPayClient`. Còn một cách nữa là *class adapter*: `class ViDuPayAdapter extends ViDuPayClient implements PaymentGateway`. Cách này bớt được một đối tượng, nhưng có ba điểm dở:

- Người dùng adapter cũng gọi được `createTxn`, tức là cách nghĩ của ViDuPay lại lọt ra ngoài.
- Không bọc được một client do nơi khác tạo sẵn, ví dụ client đã cấu hình khóa bí mật.
- Không viết được nếu lớp kia là `final`.

Vì vậy hãy mặc định dùng cách ghép.

## Sang ngôn ngữ khác

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Giống Java. Phương thức mở rộng giúp gọi tên khác cho dễ đọc, nhưng không làm một lớp có sẵn khớp thêm một interface |
| Python | Không cần khai báo interface. Bảng mã kết quả là một `dict`, mã lạ lấy giá trị mặc định |
| TypeScript | Kiểu khớp theo hình dạng, nên adapter có thể là một hàm trả về object, khỏi cần lớp |
| Go | Interface khớp ngầm: nếu thư viện tình cờ có đúng tên hàm, tham số và kiểu trả về thì dùng thẳng, khỏi cần adapter. Lệch thì bọc bằng một struct |
| Rust | Gắn được trait của mình lên kiểu của người khác, nên **không cần lớp bọc** |

@code rust/main.rs#adapter Rust: dạy kiểu của ViDuPay hiểu hợp đồng của Món Tới

Rust chỉ cho làm thế khi trait hoặc kiểu là của mình, theo [quy tắc orphan](https://doc.rust-lang.org/reference/items/implementations.html). Nếu cả trait lẫn kiểu đều đến từ thư viện ngoài thì phải bọc kiểu đó trong một struct mới, gọi là *newtype*: `struct MyViDuPay(vidupay::Client);`. Lúc ấy ta lại có một adapter như ở Java.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Phải dùng một thứ không sửa được: thư viện ngoài, dịch vụ của đối tác, một phần code cũ không ai dám đụng.
- Có hoặc sắp có nhiều nhà cung cấp cho cùng một việc.
- Muốn kiểm thử ứng dụng mà không gọi cổng thanh toán thật.

Đừng dùng khi:

- Cả hai bên đều là code của mình. Sửa một bên cho khớp thường tốt hơn là nuôi thêm một lớp dịch.
- Hai bên lệch nhau về **ý nghĩa**, không chỉ về hình dạng. Nếu cổng thanh toán không hỗ trợ hoàn tiền thì không adapter nào tự nghĩ ra việc đó được. Hãy sửa hợp đồng để nói thật điều này.

Cái giá phải trả: thêm một lớp để bảo trì, và nó phải chạy theo mỗi lần thư viện đổi phiên bản. Hợp đồng chung cũng có xu hướng chỉ giữ lại những gì mọi nhà cung cấp đều có, nên tính năng riêng của một cổng sẽ khó dùng hơn.

Hãy giữ adapter **mỏng**. Nó chỉ dịch. Luật nghiệp vụ, như "đơn trên 2 triệu phải xác nhận lại", không thuộc về nó, vì đổi cổng thanh toán là mất luôn luật.

## Gặp ngoài đời

| Ở đâu | Đổi từ gì sang gì |
|---|---|
| [`InputStreamReader` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/InputStreamReader.html) | Nhận một luồng byte, đưa ra hợp đồng `Reader` đọc theo ký tự |
| [`util.promisify` của Node.js](https://nodejs.org/api/util.html) | Nhận một hàm kiểu callback, trả về hàm trả promise |
| [`RecyclerView.Adapter` của Android](https://developer.android.com/develop/ui/views/layout/recyclerview) | Đứng giữa dữ liệu của ứng dụng và danh sách cần các view để hiển thị |

## Họ hàng và chỗ hay nhầm

- **[[17|Facade]]** cũng đứng trước code có sẵn và cũng đưa ra hợp đồng khác. Adapter đổi hình dạng cho **vừa** với một hợp đồng đã định trước. Facade tự đặt ra hợp đồng mới cho **gọn**, thường là trước nhiều lớp cùng lúc.
- **[[15|Decorator]]** cũng bọc một đối tượng nhưng **giữ nguyên** hợp đồng và thêm việc. Adapter đổi hợp đồng và cố không thêm việc gì.
- **[[18|Proxy]]** cũng giữ nguyên hợp đồng, để canh việc gọi. Người gọi Proxy tưởng đang gọi đối tượng thật. Người gọi Adapter thì không gọi thẳng đối tượng kia được, vì hình dạng khác nhau.
- **[[19|Bridge]]** cũng nối hai hợp đồng. Khác ở thời điểm: Adapter đến **sau**, để cứu hai thứ đã lỡ lệch nhau. Bridge được vẽ **từ đầu**, để hai bên thay đổi riêng.
- **[[03|Strategy]]**: nhiều adapter cùng một hợp đồng thì cũng thay nhau được như các chiến lược. Adapter nói về cách mỗi lớp được làm ra, Strategy nói về việc chọn lớp nào.

Hai [[02|nguyên lý]] nằm phía sau: viết theo hợp đồng, không theo lớp cụ thể, và phụ thuộc vào thứ trừu tượng.

## Gấp sách lại vẫn phải nhớ

1. Viết hợp đồng theo nhu cầu của mình trước, nhìn thư viện sau.
2. Adapter dịch cả hai chiều: lời gọi đi vào, kết quả và lỗi đi ra.
3. Mỗi chỗ lệch chỉ được biết ở một nơi.
4. Gặp thứ không hiểu thì báo hỏng, đừng đoán.
5. Adapter mỏng: chỉ dịch, không chứa luật.

## Tự hỏi, tự trả lời

? Chỉ có một cổng thanh toán, có cần adapter không?
Nếu thư viện chỉ được gọi ở một chỗ thì chưa cần. Nhưng từ chỗ thứ hai trở đi, adapter đáng giá ngay cả khi không có ý định đổi cổng: nó giữ chuyện nhân 100 ở một nơi. Lỗi hoàn 1.500đ ở đầu chương xảy ra khi Món Tới chỉ có đúng một cổng.

? Thư viện ném ngoại lệ riêng của nó thì sao?
Bắt lại trong adapter và đổi sang kết quả hoặc ngoại lệ của mình, kèm ngoại lệ gốc để còn tra lỗi. Nếu để `ViDuPayException` bay lên màn hình thu tiền thì ứng dụng lại phụ thuộc vào ViDuPay như cũ.

? Kiểm thử adapter thế nào?
Đưa cho nó một client giả và kiểm tra đúng việc dịch: 150.000đ có thành `"15000000"` không, mã 51 và mã lạ ra kết quả gì. Ngoài ra nên có một bài chạy với môi trường thử của nhà cung cấp, vì client giả chỉ biết những gì ta tin là đúng.

? Sau này nhận cả tiền nước ngoài thì hợp đồng sửa thế nào?
Lúc đó hợp đồng nên nhận một kiểu tiền riêng, gồm số tiền và loại tiền, thay cho số nguyên trần. Trình biên dịch khi ấy cũng chặn được việc truyền nhầm một con số bất kỳ.
