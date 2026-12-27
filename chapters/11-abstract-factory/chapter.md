---
part: 3
title: Abstract Factory
vi: Nhà máy trừu tượng
gof: Tạo dựng
hf: 4
one: Một đối tượng chuyên tạo ra **cả bộ** thứ phải đi cùng nhau. Đổi đối tượng đó là đổi cả bộ, không lẫn bộ này với bộ khác.
search: The Abstract Factory pattern explained in Vietnamese through country kits for Vietnam and Thailand, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Món Tới mở thêm ở Thái Lan. Đặt món thì ở đâu cũng giống nhau: chọn món, trả tiền, nhận hóa đơn, chờ giao. Nhưng vài chi tiết phải theo từng nước.

| | Việt Nam | Thái Lan |
|---|---|---|
| Trả tiền | Quét VietQR, tính bằng đồng | Quét PromptPay, tính bằng baht |
| Hóa đơn | Tiếng Việt, ghi "đ" | Tiếng Anh, ghi "THB" |
| Địa chỉ | Số nhà, phường, thành phố | Số nhà, khu, thành phố, mã bưu chính |

Mỗi cột trong bảng là **một bộ**. Các thành phần trong cùng một cột phải đi với nhau. Lấy cách trả tiền của cột này với hóa đơn của cột kia thì ra một đơn hàng sai.

## Cách viết đầu tiên và chỗ nó gãy

Khi mở Thái Lan, cách nhanh nhất là tìm những chỗ khác nhau rồi hỏi: đang ở nước nào? Phần thu tiền được sửa như vậy.

@code java/Before.java#thu-tien Lớp thu tiền, đã biết tới Thái Lan

Phần in hóa đơn do người khác viết từ ngày đầu, nằm ở một file khác. Hồi đó chỉ có một nước nên nó không hỏi gì cả.

@code java/Before.java#hoa-don Lớp in hóa đơn, chưa ai nhớ tới

@out before.txt

Khách ở Bangkok trả 180 baht và nhận một hóa đơn tiếng Việt ghi 180đ. Từng dòng riêng lẻ đều in ra được, không có gì báo lỗi. Cái sai nằm ở chỗ hai dòng đó **không cùng một bộ**.

| Chỗ yếu | Hậu quả |
|---|---|
| Câu hỏi "nước nào?" lặp lại ở mỗi nơi | Quên một nơi là ra một đơn lẫn lộn |
| Không chỗ nào nói những gì phải đi cùng nhau | Người mới không biết một nước cần đủ những gì |
| Mở nước thứ ba phải đi tìm lại mọi `if` | Thời gian mở nước phụ thuộc vào trí nhớ |

## Ý tưởng

Chọn nước **một lần**, rồi lấy mọi thứ từ cùng một chỗ.

Mỗi nước có một đối tượng gọi là nhà máy. Nó biết tạo đủ bộ của nước mình: cách trả tiền, cách ghi địa chỉ, hóa đơn. Phần đặt hàng nhận một nhà máy và xin từng thứ khi cần. Nó không hỏi đang ở nước nào, nên cũng không có gì để quên.

> Đừng chọn từng thứ một. Hãy chọn một bộ, rồi lấy mọi thứ từ bộ đó.

Chữ "trừu tượng" trong tên mẫu có nghĩa là phần đặt hàng chỉ biết **hợp đồng** của nhà máy, không biết đó là nhà máy nước nào.

## Hình dáng của mẫu

```class
title Mỗi nhà máy cụ thể tạo ra đúng đồ của nước mình
Checkout @1,1 { kit: CountryKit; place(code, to) }
CountryKit @2,1 <<interface>> { payment(); addressFormat(); newInvoice(code) }
Invoice @3,1 <<interface>> { add(price); total(); text() }
VietnamKit @1,2 { newInvoice(code) }
ThailandKit @2,2 { newInvoice(code) }
VietnamInvoice @3,2 { text() }
ThaiInvoice @4,2 { text() }
Checkout o-> CountryKit : giữ một
CountryKit ..> Invoice : tạo ra
VietnamKit ..|> CountryKit
ThailandKit ..|> CountryKit
VietnamInvoice ..|> Invoice
ThaiInvoice ..|> Invoice
```

Hình chỉ vẽ một thành phần là hóa đơn. `Payment` và `AddressFormat` cũng có dáng y như vậy: một hợp đồng, và mỗi nước một cách làm.

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Abstract factory (hợp đồng của nhà máy) | `CountryKit` | Kể đủ những thành phần một nước phải có |
| Concrete factory (nhà máy cụ thể) | `VietnamKit`, `ThailandKit` | Tạo ra các thành phần của nước mình |
| Abstract product (hợp đồng của từng thành phần) | `Payment`, `AddressFormat`, `Invoice` | Nói rõ mỗi thành phần làm được gì |
| Concrete product (thành phần cụ thể) | `ThaiInvoice`, `VietnamInvoice`... | Làm theo cách của nước mình |
| Client (nơi sử dụng) | `Checkout` | Xin đồ từ nhà máy, không biết đó là nước nào |

```seq
title Đổi nhà máy là đổi cả bộ, còn Checkout chạy y như cũ
actors Ứng dụng, Checkout, ThailandKit, ThaiInvoice
Ứng dụng -> Checkout: new Checkout(ThailandKit)
Ứng dụng -> Checkout: place(D-42)
Checkout -> ThailandKit: newInvoice(D-42)
ThailandKit --> Checkout: một ThaiInvoice
Checkout -> ThaiInvoice: add(120), add(60)
Checkout -> ThailandKit: payment()
ThailandKit --> Checkout: cách trả bằng PromptPay
Checkout -> ThaiInvoice: text()
ThaiInvoice --> Checkout: Receipt D-42...
```

## Viết thành code

**Bước 1.** Viết hợp đồng cho từng thành phần, rồi hợp đồng cho nhà máy. Đọc `CountryKit` là biết mở một nước mới cần chuẩn bị những gì.

@code java/Main.java#hop-dong

**Bước 2.** Nơi đặt hàng giữ một nhà máy và chỉ lấy đồ từ đó.

@code java/Main.java#noi-dung

`payment()` và `addressFormat()` không nhớ gì, nên nhà máy có thể trả về mãi một đối tượng. Hóa đơn thì khác: nó cộng dồn giá từng món ăn, nên mỗi đơn phải có một cái **mới**. Tên hàm `newInvoice` nói rõ điều đó.

**Bước 3.** Viết bộ của từng nước. Mọi thứ thuộc về Thái Lan nằm cạnh nhau.

@code java/Main.java#thai-lan

**Bước 4.** Chọn nhà máy ở đúng một nơi, lúc bắt đầu.

@code java/Main.java#dung

@out expected.txt

Đơn ở Bangkok giờ có đủ địa chỉ kèm mã bưu chính, tiền baht và hóa đơn ghi THB. `Checkout` không có dòng nào nhắc tới Thái Lan.

### Dễ thêm theo chiều này, khó thêm theo chiều kia

Nhìn lại bảng ở đầu chương. Thêm một **cột** thì dễ: mở ở Lào là viết `LaosKit` cùng các thành phần của nó, và thêm một dòng trong `kitFor`. Không file cũ nào khác phải sửa.

Thêm một **hàng** thì khó. Giả sử mỗi nước cần thêm cách ghi số điện thoại. Hợp đồng `CountryKit` có thêm một hàm, và **mọi** nhà máy đang có đều phải viết hàm đó, kể cả nhà máy do nhóm khác giữ.

Cái khó này cũng có mặt tốt: trình biên dịch chỉ ra từng nước còn thiếu. Nhưng nếu danh sách thành phần còn thay đổi mỗi tuần thì chưa nên dùng mẫu này.

## Sang ngôn ngữ khác

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Thứ dùng chung là thuộc tính, thứ tạo mới mỗi lần là hàm. Nhìn hợp đồng là phân biệt được |
| Python | Nhà máy là một `dataclass` chứa các thứ gọi được. Lớp `ThaiInvoice` tự nó đã là hàm tạo hóa đơn |
| TypeScript | Mỗi nước là một object chứa ba hàm, không cần lớp nhà máy |
| Go | Interface nhỏ và struct rỗng. Phần cộng tiền chung được nhúng vào từng loại hóa đơn |
| Rust | Mỗi nhà máy khai báo kiểu của từng thành phần bằng associated type, và `place` là hàm tổng quát |

@code python/main.py#bo Python: nhà máy là một bộ thứ gọi được

Khi mỗi thành phần chỉ có một hàm, nhà máy co lại thành một bảng các hàm. Ý chính vẫn còn nguyên: cả bộ được chọn **cùng một lúc**.

Bản Rust chốt nước của mỗi lời gọi ngay lúc biên dịch. `ThailandKit` đã khai báo hóa đơn của nó là `ThaiInvoice` thì trả về loại khác là không biên dịch được. Đổi lại, hợp đồng này không dùng được trực tiếp dưới dạng `dyn CountryKit`, nên muốn chọn nước lúc chạy thì phải rẽ nhánh rồi gọi `place` trong từng nhánh.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Có vài thứ **phải khớp nhau**, và lẫn bộ là lỗi thật: quốc gia, loại cơ sở dữ liệu, hệ điều hành, giao diện sáng và tối.
- Cả bộ được chọn một lần, theo cấu hình hoặc theo khách.
- Danh sách thành phần đã ổn định, còn số bộ thì sẽ tăng.

Đừng dùng khi:

- Chỉ tạo một loại đối tượng. [[10|Factory Method]], hoặc một hàm, là đủ.
- Các thành phần không cần khớp nhau. Khi đó hãy truyền từng thứ riêng, dễ ghép và dễ thử hơn.
- Các bộ chỉ khác nhau ở vài con số hoặc vài chữ. Một file cấu hình cho mỗi nước sẽ gọn hơn nhiều lớp.

Cái giá phải trả: nhiều lớp và nhiều hợp đồng. Hai nước với ba thành phần đã có 4 hợp đồng và 2 nhà máy, chưa kể các lớp cụ thể. Người đọc cũng phải đi thêm một bước mới thấy lớp nào thật sự đang chạy.

Cũng nên biết giới hạn của mẫu. Nó không ngăn được người viết `ThailandKit` trả về nhầm `VietnamInvoice`. Nhưng nếu có nhầm, cái sai nằm trong đúng một lớp ngắn, thay vì ở bất kỳ chỗ nào có chữ `if`.

## Gặp ngoài đời

| Ở đâu | Bộ gồm những gì |
|---|---|
| [`DbProviderFactory` của .NET](https://learn.microsoft.com/en-us/dotnet/api/system.data.common.dbproviderfactory) | Kết nối, câu lệnh và những thứ khác của cùng một loại cơ sở dữ liệu: `CreateConnection`, `CreateCommand`... |
| [`FileSystem` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/FileSystem.html) | Tài liệu gọi nó là nhà máy của nhiều loại đối tượng: đường dẫn, bộ so khớp đường dẫn, bộ theo dõi thay đổi |
| [`Toolkit` của Java AWT](https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/java/awt/Toolkit.html) | Lớp cha trừu tượng, mỗi lớp con gắn các thành phần giao diện với một hệ thống cửa sổ cụ thể |

## Họ hàng và chỗ hay nhầm

- **[[10|Factory Method]]** tạo một thứ, bằng một hàm của chính lớp đang dùng nó. Abstract Factory tạo cả bộ, bằng một đối tượng riêng được đưa vào. Thấy nhiều factory method nằm cạnh nhau và luôn phải thay cùng lúc thì hãy gom chúng thành một nhà máy.
- **[[12|Builder]]** lo việc dựng **một** đối tượng phức tạp qua nhiều bước. Abstract Factory trả về từng thứ ngay, và quan tâm tới việc chúng có hợp nhau không.
- **[[03|Strategy]]** cũng là một đối tượng được giữ và thay được. Khác ở chỗ Strategy *làm việc*, còn nhà máy *đưa ra đồ* để người khác làm việc.
- **[[14|Singleton]]** hay đi kèm, vì mỗi nước thường chỉ cần một nhà máy. Tạo một lần rồi truyền vào là đủ, không cần tới Singleton.

Câu hỏi giúp phân biệt: *nếu lấy lẫn một thứ của bộ khác thì có sai không?* Có thì nghĩ tới Abstract Factory. Không thì chúng chưa phải là một bộ.

Hai [[02|nguyên lý]] nằm phía sau: phụ thuộc vào thứ trừu tượng, và viết theo hợp đồng, không theo lớp cụ thể.

## Gấp sách lại vẫn phải nhớ

1. Có những thứ phải đi theo bộ. Lẫn bộ là lỗi, dù từng thứ đều chạy đúng.
2. Chọn bộ một lần, ở một nơi, rồi lấy mọi thứ từ đó.
3. Nơi sử dụng chỉ biết hợp đồng của nhà máy và của từng thành phần.
4. Thêm một bộ mới thì dễ. Thêm một loại thành phần mới thì phải sửa mọi nhà máy.
5. Chỉ tạo một loại đối tượng thì chưa cần tới mẫu này.

## Tự hỏi, tự trả lời

? Sao không truyền thẳng ba thành phần vào `Checkout`, khỏi cần nhà máy?
Truyền được, nếu cả ba dùng chung cho nhiều đơn. Nhưng hóa đơn phải tạo mới cho từng đơn, nên vẫn cần đưa vào một cách tạo. Và khi truyền rời, không có gì cản người gọi đưa PromptPay kèm hóa đơn tiếng Việt.

? Hai nước có một thành phần giống hệt nhau thì sao?
Hai nhà máy cùng trả về một lớp, không có gì sai. Nếu nhiều nước chỉ khác nhau một chỗ, hãy viết một nhà máy nhận các thành phần qua constructor rồi tạo từng nước bằng cách ghép, giống bản Python ở trên.

? Kiểm thử `Checkout` thế nào?
Viết một `CountryKit` giả trả về các thành phần đơn giản, rồi kiểm tra thứ tự và số tiền. Đây là lợi ích hay gặp nhất của mẫu này, kể cả khi bạn chưa có nước thứ hai.

? Thư viện tiêm phụ thuộc như Spring có thay được mẫu này không?
Thay được một phần. Khi mỗi máy chủ chỉ phục vụ một nước, thư viện chọn bộ theo cấu hình lúc khởi động là đủ. Khi một chương trình phục vụ nhiều nước cùng lúc thì vẫn cần một đối tượng đại diện cho cả bộ, và chọn nó theo từng đơn.
