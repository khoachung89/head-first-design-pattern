---
part: 1
title: Strategy
vi: Chiến lược
gof: Hành vi
hf: 1
one: Tách từng cách làm ra thành đối tượng riêng, cùng một hợp đồng. Nơi sử dụng giữ **một** cách và đổi được bất cứ lúc nào.
search: The Strategy pattern explained in Vietnamese through delivery fee rules in a food ordering app, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Món Tới là một ứng dụng đặt món. Ngày đầu, phí giao chỉ có một cách tính: 12.000đ cho 2 km đầu, mỗi km sau đó thêm 5.000đ. Một công thức, một dòng code.

Rồi bộ phận kinh doanh có ý tưởng. Khu mới mở thì đồng giá 15.000đ. Hội viên được miễn phí khi đơn từ 100.000đ. Trời mưa thì tính 8.000đ mỗi km để tài xế chịu ra đường. Ý nào cũng hợp lý, và chắc chắn còn ý tiếp theo.

Đơn hàng vẫn là đơn hàng. Thứ thay đổi liên tục chỉ là **cách tính phí**.

## Cách viết đầu tiên và chỗ nó gãy

Cách tự nhiên nhất là thêm một nhánh `if` cho mỗi cách tính.

@code java/Before.java#checkout Lớp thu tiền

Đọc rất dễ hiểu, và chạy đúng. Vấn đề xuất hiện ở màn hình giỏ hàng: khách cần xem phí **trước khi** bấm đặt, nên có người chép đoạn này sang đó. Tuần trước, luật trời mưa được thêm vào lớp thu tiền, nhưng không ai nhớ tới bản chép.

@code java/Before.java#cart Lớp giỏ hàng, bản chép bị bỏ quên

@out before.txt

Khách thấy 22.000đ rồi bị thu 32.000đ. Không dòng code nào báo lỗi. Có ba chỗ yếu ở đây:

| Chỗ yếu | Hậu quả |
|---|---|
| Mỗi cách tính mới phải sửa một hàm đang chạy tốt | Sửa luật trời mưa có thể làm hỏng luật hội viên |
| Tên cách tính là một chuỗi chữ | Gõ sai `"mua"` thì rơi xuống dòng cuối, vẫn ra một con số |
| Nơi nào cần phí cũng phải biết đủ mọi luật | Dễ bị chép, và các bản chép sẽ lệch nhau |

Nghĩ tới kế thừa? `MemberOrder`, `RainyOrder`... cũng không ổn: một đơn đang mở không thể đổi lớp khi trời đổ mưa, và hội viên đặt món lúc trời mưa thì thuộc lớp nào?

## Ý tưởng

Tìm phần hay đổi, rồi **đưa nó ra ngoài**. Mỗi cách tính phí là một đối tượng riêng. Tất cả cùng trả lời một câu hỏi: *đơn này phí bao nhiêu?*

Đơn hàng giữ một đối tượng như vậy và hỏi nó khi cần. Đơn không biết, và cũng không cần biết, phía sau là công thức nào.

> Đừng hỏi "đơn này thuộc loại nào". Hãy đưa cho đơn một thứ biết tính.

## Hình dáng của mẫu

```class
title Đơn hàng giữ một cách tính phí và chỉ biết hợp đồng chung
Order @1,1 { fee: ShippingFee; setFee(fee); toPay() }
ShippingFee @3,1 <<interface>> { of(order): int }
ByDistance @2,2 { of(order) }
FlatFee @3,2 { amount; of(order) }
MemberFee @4,2 { of(order) }
Order o-> ShippingFee : giữ một
ByDistance ..|> ShippingFee
FlatFee ..|> ShippingFee
MemberFee ..|> ShippingFee
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Context (nơi sử dụng) | `Order` | Giữ một chiến lược, gọi nó đúng lúc |
| Strategy (hợp đồng) | `ShippingFee` | Nói rõ nhận gì, trả gì |
| Concrete strategy (cách làm cụ thể) | `ByDistance`, `FlatFee`, `MemberFee` | Mỗi lớp chỉ lo đúng một công thức |

```seq
title Đổi cách tính giữa chừng, đơn hàng không hề thay đổi
actors Ứng dụng, Order, ByDistance, FlatFee
Ứng dụng -> Order: toPay()
Order -> ByDistance: of(đơn này)
ByDistance --> Order: 22000
Order --> Ứng dụng: 142000
== khách chuyển sang khu đồng giá ==
Ứng dụng -> Order: setFee(FlatFee)
Ứng dụng -> Order: toPay()
Order -> FlatFee: of(đơn này)
FlatFee --> Order: 15000
Order --> Ứng dụng: 135000
```

## Viết thành code

**Bước 1.** Viết hợp đồng. Chỉ một câu hỏi, càng nhỏ càng dễ thay.

@code java/Main.java#hop-dong

**Bước 2.** Mỗi nhánh `if` cũ thành một lớp. Nhánh nào cần nhớ số liệu riêng, như giá đồng loạt, thì giữ số đó trong lớp của mình.

@code java/Main.java#cach-tinh

**Bước 3.** Đơn hàng giữ hợp đồng, không giữ lớp cụ thể. Hàm `fee()` chỉ chuyển câu hỏi đi.

@code java/Main.java#don

**Bước 4.** Nơi gọi chọn cách tính. Luật trời mưa chỉ có một dòng, viết lambda là đủ, không cần thêm lớp.

@code java/Main.java#dung

@out expected.txt

Giỏ hàng và màn hình thu tiền giờ cùng gọi `order.fee()`. Không còn bản chép nào để quên.

## Sang ngôn ngữ khác

Hợp đồng ở đây chỉ có **một hàm**. Ngôn ngữ nào coi hàm là một giá trị thì chiến lược có thể chỉ là một hàm.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Dùng `delegate` làm hợp đồng. Hàm thường, hàm của đối tượng và lambda đều truyền vào được |
| Python | Hàm là đối tượng, nên truyền thẳng `by_distance`. `flat_fee(15_000)` trả về một hàm nhớ sẵn con số |
| TypeScript | Hợp đồng là một kiểu hàm `(order: Order) => number` |
| Go | Interface được khớp ngầm. `FeeFunc` biến hàm thường thành chiến lược, giống cách `http.HandlerFunc` làm trong thư viện chuẩn |
| Rust | `Box<dyn ShippingFee>` để đổi được lúc chạy. Nếu chọn cố định lúc biên dịch thì dùng kiểu tổng quát và khỏi cần `Box` |

@code python/main.py#don Python: mỗi chiến lược là một hàm

Vậy khi nào vẫn nên viết lớp? Khi chiến lược cần nhiều hơn một hàm, cần giữ cấu hình, hoặc cần một cái tên rõ ràng để người khác tìm thấy.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Có từ hai cách trở lên để làm cùng một việc, và danh sách còn dài thêm.
- Cần đổi cách làm lúc chương trình đang chạy, theo khách, theo khu vực, theo cấu hình.
- Muốn kiểm thử riêng từng công thức mà không phải dựng cả đơn hàng.

Đừng dùng khi:

- Chỉ có một cách, và chưa ai nói tới cách thứ hai. Một hàm là đủ.
- Hai nhánh `if` ngắn, ổn định nhiều năm. Tách ra chỉ làm người đọc phải mở thêm file.

Cái giá phải trả: thêm nhiều lớp nhỏ, và **nơi gọi phải biết chọn**. Câu hỏi "dùng cách nào?" không mất đi, nó chỉ dời ra một chỗ. Nên gom việc chọn vào đúng một nơi, thường là một [[10|Factory Method]] hoặc một bảng tra.

## Gặp ngoài đời

| Ở đâu | Chiến lược là gì |
|---|---|
| [`Comparator` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html) | Cách so sánh hai phần tử. `List.sort` giữ thuật toán sắp xếp, còn bạn đưa vào cách so |
| [Passport.js](https://www.passportjs.org/concepts/authentication/strategies/) | Mỗi kiểu đăng nhập là một strategy, và thư viện gọi đúng bằng tên đó |
| [`http.RoundTripper` của Go](https://pkg.go.dev/net/http#RoundTripper) | Cách gửi một request. Thay nó để thử nghiệm mà không cần mạng thật |

## Họ hàng và chỗ hay nhầm

- **[[05|State]]** có sơ đồ lớp gần như y hệt. Khác ở chỗ ai đổi: với Strategy, **bên ngoài** chọn và các chiến lược không biết nhau. Với State, đối tượng **tự chuyển** từ trạng thái này sang trạng thái kia.
- **[[04|Template Method]]** cũng cho thay một phần cách làm, nhưng bằng kế thừa và cố định lúc viết code. Strategy dùng một đối tượng rời nên đổi được lúc chạy.
- **[[15|Decorator]]** thêm việc **bọc ngoài** một đối tượng và chồng được nhiều lớp. Strategy thay **ruột bên trong**, mỗi lúc một cái.
- **[[06|Command]]** cũng gói hành động vào đối tượng, nhưng để cất đi, xếp hàng hoặc hoàn tác, chứ không phải để có nhiều cách làm một việc.

Hai [[02|nguyên lý]] nằm phía sau: tách phần thay đổi ra khỏi phần đứng yên, và ưu tiên ghép đối tượng hơn kế thừa.

## Gấp sách lại vẫn phải nhớ

1. Phần nào hay đổi thì tách ra thành đối tượng riêng.
2. Nơi sử dụng giữ **hợp đồng**, không giữ lớp cụ thể.
3. Thêm cách mới là thêm code mới, không sửa code cũ.
4. Hợp đồng chỉ có một hàm thì một lambda là đủ.
5. Việc chọn cách nào vẫn còn đó: gom nó về một nơi.

## Tự hỏi, tự trả lời

? Hội viên đặt món lúc trời mưa thì sao? Thêm lớp `RainyMemberFee`?
Làm vậy được khi chỉ có một tổ hợp. Nếu các luật cần chồng lên nhau thường xuyên thì đó là dấu hiệu nên dùng [[15|Decorator]], vì Strategy chỉ thay chứ không chồng.

? Thêm luật phí mới thì những file nào phải sửa?
Thêm một lớp mới, và sửa đúng một nơi chọn chiến lược. `Order`, giỏ hàng, màn hình thu tiền và các luật cũ đều giữ nguyên.

? Vì sao `of` nhận cả đơn hàng thay vì chỉ nhận số km?
Vì mỗi luật cần dữ liệu khác nhau: luật hội viên cần tổng tiền, luật trời mưa cần số km. Đổi lại, chiến lược biết nhiều về `Order` hơn. Nếu mọi luật chỉ cần số km thì nên truyền đúng số km.

? Dùng `switch` trên `enum` có phải là Strategy không?
Không. `switch` vẫn gom mọi công thức vào một chỗ và phải sửa khi có luật mới. Nhưng nếu danh sách nhỏ và ít đổi thì `switch` lại dễ đọc hơn, và trình biên dịch còn nhắc khi thiếu nhánh.
