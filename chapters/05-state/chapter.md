---
part: 1
title: State
vi: Trạng thái
gof: Hành vi
hf: 10
one: Mỗi trạng thái là một đối tượng, tự biết lúc này được làm gì và sẽ sang trạng thái nào. Đối tượng chính chỉ chuyển lời.
search: The State pattern explained in Vietnamese through the life of a food order, with a transition table, diagrams and code in six languages.
---

## Chuyện ở Món Tới

Một đơn hàng sống chừng nửa tiếng. Nó mới được đặt, quán nhận và nấu, tài xế mang đi, rồi hoàn tất. Đôi khi khách đổi ý và hủy giữa chừng.

Cùng một nút "Hủy", nhưng ý nghĩa của nó đổi theo lúc bấm. Quán chưa nấu thì trả lại đủ tiền. Đang nấu thì chỉ trả một nửa, vì nguyên liệu đã dùng. Món đã lên xe thì không hủy được nữa.

Vậy câu hỏi "bấm Hủy thì làm gì?" không có một câu trả lời chung. Mỗi **trạng thái** có một câu trả lời riêng.

## Cách viết đầu tiên và chỗ nó gãy

Bản đầu tiên ghi lại từng chuyện đã xảy ra bằng một cờ đúng sai. Hồi đó đơn chỉ có chưa nấu và đang nấu, nên hàm `cancel` hỏi một câu là đủ.

@code java/Before.java#co Bốn cái cờ và hàm hủy viết từ hồi đầu

Rồi Món Tới có đội tài xế riêng. Người ta thêm `delivering` và `done`, thêm hai hàm mới, chạy thử thấy đúng. Không ai đọc lại `cancel`, vì nó đâu có đổi.

@out before.txt

Lúc món đang trên đường, `cooking` đã tắt, nên `cancel` tưởng đơn chưa nấu và trả lại đủ 120.000đ. Tài xế không hay biết, vẫn giao tới nơi. Đơn này vừa hoàn tất vừa đã hủy: khách có món, có lại tiền, còn quán thì mất trắng.

Có hai chỗ yếu, và chỗ thứ hai mới là gốc:

- Hàm nào cũng phải nhớ hỏi đủ các cờ. Thêm một trạng thái là phải xem lại mọi hàm cũ.
- Bốn cờ đúng sai cho ra 16 tổ hợp, trong khi đơn chỉ có 5 trạng thái có nghĩa. Mười một tổ hợp còn lại đều vô lý, và code cho phép tất cả.

Bước sửa đầu tiên là thay bốn cờ bằng **một** trường `status`. Vậy là hết cảnh vừa hủy vừa hoàn tất. Nhưng các câu `if` theo `status` vẫn nằm rải trong từng hàm, và hàm `cancel` ở trên vẫn quên hỏi "đang giao" như cũ.

## Ý tưởng

Đổi cách chia code. Thay vì chia theo hành động, mỗi hàm lo mọi trạng thái, hãy chia theo **trạng thái**: mỗi trạng thái là một đối tượng, lo mọi hành động có thể xảy ra trong lúc đó.

Đơn hàng giữ đúng một trạng thái hiện tại. Ai bấm nút gì, đơn chuyển lời cho trạng thái đó. Trạng thái làm phần việc của nó, rồi trả lời: *từ giờ hãy dùng trạng thái này*.

> Đừng hỏi "tôi đang ở trạng thái nào". Hãy giao việc cho trạng thái hiện tại.

Trước khi viết code, hãy lập bảng chuyển trạng thái. Đây là thứ đáng giá nhất của cả chương, vì người kinh doanh cũng đọc được và cãi được.

| Đang ở | Nhận | Giao tài xế | Hoàn tất | Hủy |
|---|---|---|---|---|
| Mới | sang đang nấu | từ chối | từ chối | sang đã hủy, trả đủ |
| Đang nấu | từ chối | sang đang giao | từ chối | sang đã hủy, trả một nửa |
| Đang giao | từ chối | từ chối | sang hoàn tất | từ chối |
| Hoàn tất | từ chối | từ chối | từ chối | từ chối |
| Đã hủy | từ chối | từ chối | từ chối | từ chối |

Bảng có 20 ô, và chỉ 5 ô cho phép làm gì đó. Với bốn cờ, bạn phải tự nhớ chặn 15 ô còn lại. Với cách viết dưới đây, chúng bị chặn sẵn.

## Hình dáng của mẫu

```class
title Đơn hàng giữ một trạng thái, trạng thái tự biết việc của mình
Order @1,1 { state: OrderState; accept(); cancel() }
OrderState @3,1 <<interface>> { accept(); handOver(driver); complete(); cancel(order) }
New @1,2 { accept(); cancel(order) }
Cooking @2,2 { handOver(driver); cancel(order) }
Delivering @3,2 { driver; complete() }
Done @4,2
Cancelled @4,1
Order o-> OrderState : giữ một
New ..|> OrderState
Cooking ..|> OrderState
Delivering ..|> OrderState
Done ..|> OrderState
Cancelled ..|> OrderState
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Context (đối tượng chính) | `Order` | Giữ trạng thái hiện tại, chuyển lời cho nó |
| State (hợp đồng) | `OrderState` | Kể ra mọi hành động có thể xảy ra |
| Concrete state (trạng thái cụ thể) | `New`, `Cooking`, `Delivering`, `Done`, `Cancelled` | Chỉ viết những việc được phép lúc đó |

```seq
title Cùng một lời gọi cancel(), hai lúc khác nhau, hai kết quả
actors Khách, Order, Cooking, Delivering
Khách -> Order: cancel()
Order -> Cooking: cancel(đơn này)
Cooking -> Order: refund(60000)
Cooking --> Order: trạng thái mới: Cancelled
== một đơn khác, món đã lên xe ==
Khách -> Order: cancel()
Order -> Delivering: cancel(đơn này)
Delivering --> Order: từ chối
Order --> Khách: đang giao thì không thể hủy
```

## Viết thành code

**Bước 1.** Viết hợp đồng, mỗi hành động một hàm. Mẹo nằm ở phần mặc định: **từ chối tất cả**. Trạng thái nào không nói gì về một việc thì việc đó bị cấm.

@code java/Main.java#hop-dong

**Bước 2.** Mỗi trạng thái một lớp. Đặt cạnh bảng ở trên, mỗi lớp là một hàng, và chỉ có những ô được phép.

@code java/Main.java#trang-thai

Hãy nhìn `Delivering`. Tên tài xế nằm trong trạng thái này, vì chỉ lúc đang giao mới có tài xế. Nếu để `driver` trong `Order` thì gần như lúc nào nó cũng là `null`, và mọi nơi đọc nó đều phải dè chừng.

**Bước 3.** Đơn hàng không còn câu `if` nào về trạng thái. Hàm của trạng thái ném lỗi thì phép gán không xảy ra, nên đơn vẫn ở chỗ cũ.

@code java/Main.java#don

**Bước 4.** Chạy lại đúng tình huống lúc nãy, và một đơn bị hủy khi đang nấu.

@code java/Main.java#dung

@out expected.txt

Đơn 1 không hủy được giữa đường và kết thúc ở "hoàn tất". Đơn 2 hủy lúc đang nấu thì được trả 60.000đ, sau đó có ai bấm hoàn tất cũng bị từ chối.

### Ai quyết định trạng thái tiếp theo?

Có ba chỗ để đặt quyết định này, chỗ nào cũng có người dùng:

- **Trong từng trạng thái**, như ở đây. Luật chuyển nằm cạnh việc phải làm. Đổi lại, các trạng thái biết tên nhau.
- **Trong đối tượng chính.** Các trạng thái rời nhau hoàn toàn, nhưng `Order` lại phình ra theo số luật.
- **Trong một bảng riêng**, tra theo cặp trạng thái và sự kiện. Hợp khi luật nhiều, cần in ra hoặc cần đọc từ cấu hình.

## Sang ngôn ngữ khác

Phần khác nhau lớn nhất là ngôn ngữ có giúp bạn **kể hết** các trạng thái hay không.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Lớp cha là một `abstract record` có các hàm `virtual` từ chối sẵn. Trạng thái cuối như `Done` chỉ cần một dòng |
| Python | Cách chia lớp giống Java. Từ chối bằng một lỗi riêng, `NotAllowed`, để không lẫn với lỗi lập trình |
| TypeScript | Trạng thái là một object. Hàm nào không có nghĩa là không cho phép, và `?.` lo phần kiểm tra |
| Go | Mỗi trạng thái nhúng `refuseAll` để có sẵn các hàm từ chối. Từ chối là một `error` trả về, không phải ngoại lệ |
| Rust | Dùng `enum` và `match`. Dữ liệu riêng như tên tài xế nằm ngay trong nhánh của `enum` |

@code rust/main.rs#trang-thai Rust: cả bảng chuyển trạng thái trong một match

Bản Rust thật ra **không** phải mẫu State theo nghĩa cổ điển: không có đối tượng nào cho từng trạng thái. Nhưng nó giải quyết đúng vấn đề đó, và với một danh sách trạng thái cố định thì nó gọn hơn. Java 21 cũng viết được như vậy bằng `sealed interface` và `switch`.

Rust còn một cách mạnh hơn, thường gọi là **typestate**: mỗi trạng thái là một kiểu riêng, và hàm chuyển nhận kiểu này trả kiểu kia. Khi đó gọi "hủy" trên một đơn đang giao là lỗi biên dịch. Cách này hợp với những thứ có đường đi biết trước trong code. Đơn hàng đọc lên từ cơ sở dữ liệu thì tới lúc chạy mới biết trạng thái, nên khó dùng.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Cùng một lời gọi mà kết quả khác hẳn nhau tùy lúc, và điều đó xảy ra ở nhiều hàm.
- Có những trạng thái mang dữ liệu riêng, hoặc có việc phải làm khi vào và khi ra.
- Bạn đang thấy nhiều cờ đúng sai có tên `isXxx` mà không bao giờ được bật cùng nhau.

Đừng dùng khi:

- Trạng thái chỉ để hiển thị. Một `enum` là đủ.
- Có hai ba trạng thái và mỗi hàm chỉ khác nhau một dòng. Một `switch` trên `enum` đọc nhanh hơn nhiều, và ở nhiều ngôn ngữ trình biên dịch còn nhắc khi thiếu nhánh.

Cái giá phải trả: năm trạng thái là năm lớp, và muốn thấy toàn cảnh phải mở cả năm. Hãy giữ bảng chuyển trạng thái ở đầu file hoặc trong tài liệu. Thêm một **hành động** mới cũng phải sửa hợp đồng, rồi xem lại từng trạng thái.

### Chuyện ngoài bộ nhớ

Đơn hàng thật nằm trong cơ sở dữ liệu. Ở đó người ta lưu một mã như `dang-nau`, và dựng lại đối tượng trạng thái khi đọc lên.

Mẫu này cũng không tự lo việc hai người bấm cùng lúc. Khách bấm hủy đúng lúc tài xế nhận món, hai máy chủ cùng đọc thấy "đang nấu", và cả hai đều cho phép. Cách chặn thường gặp là chỉ cập nhật khi trạng thái chưa đổi: `UPDATE ... WHERE id = ? AND status = 'dang-nau'`. Không có dòng nào được cập nhật nghĩa là mình tới sau, phải đọc lại.

## Gặp ngoài đời

| Ở đâu | Các trạng thái |
|---|---|
| [Kết nối TCP](https://www.rfc-editor.org/rfc/rfc9293.html#name-state-machine-overview) | Bản đặc tả viết cả giao thức thành một máy trạng thái: `LISTEN`, `ESTABLISHED`, `TIME-WAIT`... kèm sơ đồ chuyển |
| [PaymentIntent của Stripe](https://docs.stripe.com/payments/paymentintents/lifecycle) | Một lần thu tiền đi qua các trạng thái có tên. Tài liệu ghi rõ còn hủy được tới lúc nào |
| [`Promise` của JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) | Ba trạng thái: đang chờ, thành công, thất bại. Xong rồi thì không đổi nữa |
| [Sách chính thức của Rust](https://doc.rust-lang.org/book/ch18-03-oo-design-patterns.html) | Viết mẫu State theo kiểu hướng đối tượng, rồi viết lại bằng kiểu để bước sai không biên dịch được |

Ba dòng đầu là máy trạng thái ở tầng ý tưởng. Bên trong chúng có thể là lớp, `enum` hay bảng tra, tài liệu không hứa điều đó.

## Họ hàng và chỗ hay nhầm

- **[[03|Strategy]]** có sơ đồ gần như trùng khít. Với Strategy, **bên ngoài** chọn cách làm, các cách làm không biết nhau và không tự đổi. Với State, việc đổi xảy ra **từ bên trong**, theo luật, và người gọi thường không hay. Hỏi "ai đổi, và có luật nào nói cái gì theo sau cái gì không?"
- **[[07|Observer]]** hay đi kèm: State quyết định đơn chuyển sang đâu, Observer báo cho những nơi cần biết.
- **[[06|Command]]** gói **hành động** thành đối tượng. State gói **hoàn cảnh** thành đối tượng.
- **[[24|Flyweight]]**: trạng thái không giữ dữ liệu riêng thì mọi đơn dùng chung một đối tượng được. Bản TypeScript làm đúng như vậy với `cooking` và `done`.

Hai [[02|nguyên lý]] nằm phía sau: tách phần thay đổi ra khỏi phần đứng yên, và mỗi lớp một lý do để thay đổi.

## Gấp sách lại vẫn phải nhớ

1. Nhiều cờ đúng sai cho phép những tổ hợp vô lý. Một trạng thái thì không.
2. Lập bảng chuyển trạng thái trước khi viết code.
3. Mặc định là từ chối. Mỗi trạng thái chỉ viết những việc nó cho phép.
4. Dữ liệu chỉ có nghĩa trong một trạng thái thì để trong trạng thái đó.
5. Ít trạng thái, ít khác biệt thì `enum` và `switch` là đủ.

## Tự hỏi, tự trả lời

? Thêm trạng thái "chờ tài xế" giữa đang nấu và đang giao thì sửa những đâu?
Viết một lớp `WaitingDriver`. Có thêm hành động "nấu xong", nên hợp đồng và `Order` mỗi nơi thêm một hàm. `Cooking` đổi chỗ chuyển tới. Các trạng thái khác giữ nguyên, vì mặc định từ chối đã chặn sẵn hành động mới cho chúng.

? Từ chối thì nên ném lỗi hay lặng lẽ bỏ qua?
Nên báo ra. Bỏ qua thì khách bấm hủy, màn hình không nói gì, và khách tưởng đã hủy. Riêng việc lặp lại vô hại, như bấm hủy một đơn đã hủy, có thể coi là thành công.

? Mỗi lần chuyển lại tạo một đối tượng trạng thái mới, có tốn không?
Gần như không đáng kể với một đơn hàng. Nếu đo thấy tốn thì cho các trạng thái không có dữ liệu riêng dùng chung một đối tượng.
