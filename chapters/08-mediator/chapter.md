---
part: 2
title: Mediator
vi: Người điều phối
gof: Hành vi
hf: 14
one: Các bên không gọi thẳng cho nhau. Mỗi bên báo chuyện của mình cho **một** đối tượng ở giữa, và chỉ nơi đó biết phải phối hợp ra sao.
search: The Mediator pattern explained in Vietnamese through a dispatch desk between customer, restaurant and driver, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Một đơn hàng của Món Tới có ba bên: khách, quán và tài xế. Việc của bên này thường kéo theo việc của bên kia. Khách hủy thì quán phải ngừng nấu, tài xế phải quay về. Quán hết món thì khách phải được hoàn tiền. Tài xế hỏng xe thì cần người khác thay, và khách nên biết ai sắp tới.

Từng bên thì đơn giản. Phần khó là **sự phối hợp**: chuyện gì xảy ra thì ai cần biết, và theo thứ tự nào.

## Cách viết đầu tiên và chỗ nó gãy

Cách tự nhiên nhất là ai cần gọi ai thì giữ sẵn người đó. Khách hủy đơn thì báo cho quán và tài xế, nên khách giữ cả hai.

@code java/Before.java#khach Khách biết quán và tài xế

Quán được viết từ trước, khi ứng dụng chỉ nhận đơn tới lấy và chưa có tài xế. Lúc hết món, quán chỉ cần báo cho khách. Sau này có thêm tài xế, nhưng không ai quay lại xem hàm này.

@code java/Before.java#quan Quán chỉ biết khách

@out before.txt

Cả hai đơn đều đã hủy. Ở đơn D-17, khách hủy nên tài xế được báo. Ở đơn D-18, quán hủy, và tài xế vẫn đang chạy tới lấy một món không ai nấu.

Thêm một dòng vào `outOfStock()` là sửa được lỗi này. Nhưng nguyên nhân thì vẫn còn:

| Chỗ yếu | Hậu quả |
|---|---|
| Luật "đơn hủy thì ai cần biết" nằm rải ở mỗi bên | Có hai đường hủy đơn thì phải nhớ viết đúng hai lần |
| Bên nào cũng phải giữ các bên khác | Muốn thử riêng lớp khách, phải dựng cả quán lẫn tài xế |
| Thêm một bên mới là phải sửa các bên cũ | Có thêm tổng đài hỗ trợ thì ba lớp kia đều phải biết |

Số mối nối cũng tăng nhanh. Ba bên gọi thẳng cho nhau thì có tối đa 6 chiều gọi, năm bên thì 20.

## Ý tưởng

Đặt một **bàn điều phối** ở giữa. Mỗi bên chỉ quen bàn này. Khi có chuyện, họ báo đúng chuyện của mình: "quán hết món". Họ không bảo ai phải làm gì.

Bàn điều phối nghe tin, xem đơn đang ở đâu, rồi gọi những bên liên quan. Luật phối hợp trước kia rải ở ba lớp, giờ nằm trong một lớp, đọc một lần là hiểu.

> Mỗi bên nói "chuyện gì đã xảy ra với tôi". Người điều phối quyết định "vậy thì ai cần làm gì".

Việc riêng của từng bên thì **không** chuyển đi. Bàn điều phối quyết định *ai* cần được gọi, còn quán ngừng nấu ra sao vẫn là chuyện của quán.

## Hình dáng của mẫu

```class
title Mỗi bên chỉ biết bàn điều phối, và chỉ bàn điều phối biết đủ mọi bên
Party @2,1 <<abstract>> { desk: Dispatch; orderCancelled() }
Dispatch @3,1 <<interface>> { placed(dish); driverLost(from); cancelled(from) }
Customer @1,2 { order(dish); cancel() }
Restaurant @2,2 { outOfStock(); cook(dish) }
Driver @3,2 { breakDown(); pickUp() }
DispatchDesk @4,1 { customer; restaurant; driver; free }
Party o-> Dispatch : báo tin cho
Customer --|> Party
Restaurant --|> Party
Driver --|> Party
DispatchDesk ..|> Dispatch
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Mediator (hợp đồng điều phối) | `Dispatch` | Nói rõ các bên được báo những chuyện gì |
| Concrete mediator (người điều phối) | `DispatchDesk` | Giữ các bên, giữ tình trạng chung, chứa luật phối hợp |
| Colleague (các bên tham gia) | `Customer`, `Restaurant`, `Driver` | Làm việc của mình, có chuyện thì báo về giữa |

Sơ đồ bỏ bớt ba đường nối từ `DispatchDesk` tới ba bên cho dễ nhìn. Ba bên nằm trong các thuộc tính của nó.

```seq
title Quán báo hết món, không cần biết ai sẽ bị ảnh hưởng
actors Tài xế Nam, Quán, DispatchDesk, Khách, Tài xế Hà
Tài xế Nam -> DispatchDesk: driverLost(tôi)
DispatchDesk -> Tài xế Hà: pickUp()
DispatchDesk -> Khách: driverChanged(Hà)
== quán hết món ==
Quán -> DispatchDesk: cancelled(tôi)
DispatchDesk -> Khách: orderCancelled()
DispatchDesk -> Tài xế Hà: orderCancelled()
note DispatchDesk: Hà trở lại hàng chờ
```

## Viết thành code

**Bước 1.** Viết hợp đồng của người điều phối. Tên hàm là chuyện đã xảy ra, không phải mệnh lệnh cho ai. Mỗi bên giữ hợp đồng này và không giữ bên nào khác.

@code java/Main.java#hop-dong

**Bước 2.** Viết các bên. So `outOfStock()` với bản cũ: quán không còn giữ khách, và cũng không phải nhớ rằng còn có tài xế.

@code java/Main.java#cac-ben

**Bước 3.** Gom luật phối hợp vào bàn điều phối. Cả hai đường hủy đơn cùng đi qua `cancelled()`, nên không thể có một đường quên báo tài xế.

@code java/Main.java#ban

Hàm `driverLost()` cho thấy vì sao cần một nơi ở giữa. Muốn tìm người thay thì phải biết ai đang rảnh, và danh sách đó không thuộc về khách, quán hay một tài xế nào.

**Bước 4.** Tạo bàn trước, tạo các bên, rồi nối lại.

@code java/Main.java#dung

@out expected.txt

Tài xế Hà nhận đơn bún bò thay Nam, được báo khi quán hết món, rồi nhận tiếp đơn cơm tấm. Cả ba việc đều do bàn điều phối quyết định.

## Sang ngôn ngữ khác

Có một chỗ hơi khó chịu ở mẫu này: các bên giữ bàn, bàn lại giữ các bên. Đó là một **vòng tham chiếu**, và mỗi ngôn ngữ xử lý một kiểu.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Gần như Java. Phần bàn điều phối gọn hơn nhờ `?.` khi chưa có tài xế |
| Python | Không khai báo hợp đồng riêng. Vòng tham chiếu do bộ gom rác xử lý |
| TypeScript | Mỗi bên chỉ nhận một hàm `tell(news)`. Tin là một kiểu hợp (union), nên trình kiểm tra kiểu nhắc khi quên một loại |
| Go | Phần chung là struct `Party` được nhúng vào từng bên, thay cho kế thừa |
| Rust | Các bên không giữ bàn. Bàn sở hữu mọi bên và nhận tin dưới dạng `enum` |

Bản Rust đáng xem nhất. Quy tắc sở hữu làm cho hai đối tượng giữ lẫn nhau trở nên phiền phức: phải dùng tới `Rc`, `Weak` và `RefCell`. Cách tự nhiên hơn là để bàn sở hữu tất cả, và biến lời báo thành dữ liệu.

@code rust/main.rs#ban Rust: tin là dữ liệu, bàn là chủ

Cách này dùng ở ngôn ngữ nào cũng được, và có thêm cái lợi: tin là dữ liệu thì có thể ghi lại, xếp hàng hoặc phát lại khi kiểm thử.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Từ ba bên trở lên phải phối hợp, và luật phối hợp phức tạp hơn việc của từng bên.
- Cùng một tình huống có nhiều đường dẫn tới, như đơn bị hủy từ phía khách hoặc phía quán.
- Muốn dùng lại từng bên ở nơi khác mà không phải kéo theo cả nhóm.

Đừng dùng khi:

- Chỉ có hai bên, và lời gọi chỉ đi một chiều. Gọi thẳng dễ đọc hơn nhiều.
- Bên báo tin không cần ai phối hợp, chỉ cần nhiều nơi cùng nghe. Khi đó [[07|Observer]] gọn hơn.

Cái giá phải trả là **người điều phối dễ phình to**. Việc gì không biết để đâu người ta cũng bỏ vào đó. Vài tháng sau, nó tính tiền, gửi email, kiểm tra voucher, và trở thành lớp không ai dám sửa.

Có ba cách giữ cho nó gọn:

1. Chỉ để ở giữa luật liên quan tới **từ hai bên trở lên**. Việc của riêng một bên thì trả về bên đó.
2. Chia theo câu chuyện. Một bàn lo giao hàng, một bàn lo khiếu nại, thay vì một bàn lo tất cả.
3. Để ý các dấu hiệu: hàm chỉ gọi một bên duy nhất, hoặc những thuộc tính chỉ một hàm dùng tới.

## Gặp ngoài đời

| Ở đâu | Ai điều phối ai |
|---|---|
| [`ButtonGroup` của Java Swing](https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/swing/ButtonGroup.html) | Bật một nút thì các nút khác trong nhóm tắt. Các nút không biết nhau, chỉ nhóm biết luật |
| [React, chia sẻ trạng thái](https://react.dev/learn/sharing-state-between-components) | Hai component cần khớp nhau thì chuyển trạng thái lên component cha gần nhất, để cha điều khiển cả hai |
| [Saga kiểu orchestration](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga) | Cùng ý tưởng ở mức dịch vụ: một bộ điều phối nói cho từng dịch vụ biết phải làm bước nào |
| [MediatR trong .NET](https://github.com/LuckyPennySoftware/MediatR) | Chuyển yêu cầu tới nơi xử lý trong cùng một tiến trình. Nó tách hai đầu ra khỏi nhau, nhưng tự nó không chứa luật phối hợp nào |

## Họ hàng và chỗ hay nhầm

- **[[07|Observer]]** cũng gỡ các bên ra khỏi nhau. Khác ở chỗ ai quyết định: với Observer, nơi phát tin không biết ai nghe, và **mỗi người nghe tự quyết** phản ứng ra sao. Với Mediator, **nơi ở giữa quyết** ai làm gì. Hai mẫu hay đi cùng nhau: các bên phát tin, người điều phối là người nghe.
- **[[17|Facade]]** cũng đứng giữa, nhưng lời gọi chỉ đi một chiều: từ ngoài vào các hệ thống con, và chúng không biết có Facade. Với Mediator, các bên **biết** người điều phối và chủ động báo về.
- **[[09|Chain of Responsibility]]** chuyển một yêu cầu lần lượt qua từng bước. Mediator thì chọn người cần gọi theo tình huống.

Câu hỏi giúp phân biệt: *ai biết luật phối hợp?* Mỗi người nghe tự biết phần mình là Observer. Một nơi biết tất cả là Mediator.

Hai [[02|nguyên lý]] nằm phía sau: giữ các đối tượng gắn lỏng với nhau, và mỗi lớp một lý do để thay đổi.

## Gấp sách lại vẫn phải nhớ

1. Nhiều bên gọi thẳng cho nhau thì luật phối hợp nằm rải rác, và sớm muộn có một đường bị quên.
2. Mỗi bên chỉ biết người điều phối, và chỉ báo chuyện của mình.
3. Người điều phối quyết định ai cần làm gì. Làm như thế nào vẫn là việc của từng bên.
4. Độ phức tạp không biến mất, nó dời về một chỗ dễ đọc.
5. Người điều phối rất dễ phình to: việc của riêng một bên thì đừng để ở giữa.

## Tự hỏi, tự trả lời

? Dồn hết vào một chỗ thì khác gì viết một lớp khổng lồ?
Khác ở thứ được dồn. Chỉ luật phối hợp vào giữa, còn việc nấu, việc trả tiền, việc chạy xe vẫn ở lớp riêng. Nếu bàn điều phối bắt đầu tự làm những việc đó thì đúng là nó đang thành lớp khổng lồ.

? Có nhiều đơn cùng lúc thì sao?
Bản trong sách lo mỗi lúc một đơn cho ngắn. Làm thật thì mỗi tin kèm theo mã đơn, và bàn giữ một bảng tra từ mã đơn tới ba bên của đơn đó. Hàng chờ tài xế thì dùng chung cho mọi đơn.

? Vì sao `cancelled` nhận tham số `from`?
Để bàn không báo ngược lại cho chính người vừa hủy. Khách tự hủy thì không cần nghe tin đơn bị hủy.

? Có bắt buộc phải có interface `Dispatch` không?
Không. Nếu chỉ có một bàn điều phối thì các bên giữ thẳng lớp `DispatchDesk` cũng được. Interface có ích khi viết kiểm thử: đưa vào một bàn giả rồi xem quán đã báo đúng tin hay chưa.
