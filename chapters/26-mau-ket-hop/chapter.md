---
part: 6
title: Mẫu kết hợp và MVC
vi: Mẫu kết hợp và MVC
hf: 12
one: Trong code thật, các mẫu hiếm khi đứng một mình. **MVC** là một nhóm mẫu đi cùng nhau lâu tới mức có tên riêng.
search: How design patterns work together in one order flow, and MVC explained in Vietnamese as Observer, Strategy and Composite combined, with code in six languages.
---

Các chương trước tách từng mẫu ra để nhìn cho rõ. Chương này ghép chúng lại. Trước hết là một đơn hàng đi qua cả hệ thống, sau đó là MVC.

## Một đơn hàng đi qua bao nhiêu mẫu

Khách bấm "Đặt hàng". Đây là những gì xảy ra ở Món Tới:

```seq
title Mỗi chặng do một mẫu lo, và không chặng nào biết hết mọi thứ
actors Ứng dụng, Đặt hàng, Kiểm tra, Tính giá, Đơn hàng
Ứng dụng -> Đặt hàng: đặt(giỏ hàng)
Đặt hàng -> Kiểm tra: hợp lệ không?
Kiểm tra --> Đặt hàng: hợp lệ
Đặt hàng -> Tính giá: tổng bao nhiêu?
Tính giá --> Đặt hàng: 142000
Đặt hàng -> Đơn hàng: tạo, chuyển sang "mới"
Đơn hàng -> Đơn hàng: báo cho ai đang nghe
Đặt hàng --> Ứng dụng: mã đơn
```

| Chặng | Mẫu | Vì sao là mẫu đó |
|---|---|---|
| Một nút bấm, nhiều hệ thống phía sau | [[17|Facade]] | Ứng dụng chỉ cần một lời gọi |
| Giỏ trống, quán đóng cửa, ngoài vùng giao | [[09|Chain of Responsibility]] | Thêm bớt bước kiểm tra mà không sửa bước khác |
| Phí giao theo khu vực, theo thời tiết | [[03|Strategy]] | Một cách tính tại một thời điểm, đổi được |
| Chồng nhiều ưu đãi lên giá | [[15|Decorator]] | Nhiều lớp cùng áp dụng, thứ tự có ý nghĩa |
| Cổng thanh toán của bên thứ ba | [[16|Adapter]] | Hình dạng của họ khác hợp đồng của mình |
| Đơn đi từ mới tới hoàn tất | [[05|State]] | Mỗi trạng thái cho phép những việc khác nhau |
| Báo cho khách, quán, điểm thưởng | [[07|Observer]] | Đơn không cần biết ai đang nghe |

Không ai ngồi xuống và quyết định "hãy dùng bảy mẫu". Mỗi mẫu xuất hiện vì một yêu cầu làm code cũ khó chịu. Nếu Món Tới chỉ có một quán và một cách trả tiền thì bốn trong bảy dòng trên là thừa.

> Đừng đếm số mẫu trong một thiết kế. Hãy hỏi mỗi mẫu đang gỡ khó khăn nào.

## Dùng chung và kết hợp là hai chuyện khác nhau

Một đoạn code có ba mẫu chưa chắc là **mẫu kết hợp**. Tên đó (tiếng Anh là *compound pattern*) dành cho một nhóm mẫu cùng giải quyết **một vấn đề chung hay gặp lại**, đủ thường xuyên để cả nhóm được đặt tên. Bảng trên là các mẫu cùng xuất hiện trong một luồng. MVC mới là mẫu kết hợp.

## MVC giải quyết chuyện gì

Bếp của mỗi quán có một bảng hiển thị món đang chờ. Bản đầu tiên là một màn hình: nó giữ danh sách, vẽ danh sách, và đổi trạng thái khi đầu bếp chạm vào.

Rồi quán muốn thêm một ô đếm "còn mấy món". Sau đó là một màn hình treo tường cho nhân viên phục vụ, **chỉ xem, không chạm được**. Nếu dữ liệu nằm trong màn hình đầu tiên thì hai màn hình kia lấy ở đâu? Chép ra thì sẽ lệch.

MVC chia thành ba vai:

| Vai | Lo việc gì | Không được biết |
|---|---|---|
| Model | Dữ liệu và luật: một món đi từ chờ nấu, đang nấu tới xong | Có màn hình nào, vẽ ra sao |
| View | Vẽ những gì model đang có | Luật chuyển bước |
| Controller | Dịch thao tác thành việc cần làm trên model | Cách vẽ |

## Ba mẫu bên trong MVC

```class
title Model không có mũi tên nào đi về phía màn hình
ListScreen @1,1 { draw(); tap(code) }
Controller @2,1 <<interface>> { tapped(code) }
ChefController @2,2 { tapped(code) }
ReadOnlyController @3,2 { tapped(code) }
KitchenModel @1,2 { watch(watcher); advance(code) }
ListScreen o-> Controller : giữ một
ListScreen --> KitchenModel : đọc và nghe
ChefController ..|> Controller
ReadOnlyController ..|> Controller
ChefController --> KitchenModel : đổi
```

- **[[07|Observer]]** nằm giữa model và view. Model báo "có thay đổi", view nào quan tâm thì tự đọc lại và vẽ. Vì vậy thêm ô đếm không phải sửa model.
- **[[03|Strategy]]** nằm giữa view và controller. View không tự quyết định một lần chạm nghĩa là gì, nó hỏi controller. Màn hình của đầu bếp và màn hình treo tường là **cùng một lớp**, chỉ khác controller.
- **[[20|Composite]]** nằm trong view. Màn hình chứa khung, khung chứa nút và chữ. Gọi vẽ ở ngoài cùng là cả cây được vẽ. Ví dụ dưới đây dùng màn hình chữ nên không cần tới, nhưng thư viện giao diện nào cũng có.

## Viết thành code

Model giữ luật và danh sách người nghe. Tìm trong lớp này sẽ không thấy chữ nào nói về màn hình.

@code java/Main.java#model

Controller là một hợp đồng nhỏ. Bản chỉ xem không cần cả model.

@code java/Main.java#controller

View đọc model và chuyển thao tác đi.

@code java/Main.java#view

Ghép lại trong `main`: hai màn hình cùng lớp, khác controller.

@code java/Main.java#dung

@out expected.txt

Chạm vào màn hình treo tường, đơn M2 vẫn nguyên. Không có câu `if (laManHinhTreoTuong)` nào trong code.

## Sang ngôn ngữ khác

| Ngôn ngữ | Điểm đáng xem |
|---|---|
| C# | `event` là Observer có sẵn trong ngôn ngữ, chỉ cần `+=` để nghe |
| Python | Controller chỉ có một việc nên là một hàm. Controller của đầu bếp chính là `model.advance` |
| TypeScript | View là hàm thuần: nhận trạng thái, trả về chữ. Đây là cách nghĩ của React và Redux |
| Go | Hàm của một giá trị (`chefScreen.Draw`) truyền thẳng vào `Watch` được |
| Rust | Đi một đường khác hẳn, đáng đọc nhất trong sáu bản |

@code typescript/main.ts#ham TypeScript: luật và cách vẽ đều là hàm thuần

Ở Rust, view giữ model và model giữ danh sách view là hai bên trỏ vào nhau, và quy tắc sở hữu làm chuyện đó rất vướng. Cách tự nhiên hơn là để **một nơi sở hữu tất cả**, còn thao tác của người dùng thành tin nhắn gửi vào đó. Kiểu này gọi là kiến trúc Elm, và Redux đi theo cùng một hướng.

@code rust/main.rs#vong-lap Rust: dữ liệu chỉ đi một chiều

## MVC trên web và những người anh em

MVC ban đầu dành cho ứng dụng trên một máy, nơi model báo thẳng cho view. Trên web phía máy chủ thì khác: trình duyệt gửi request, controller xử lý, chọn view, trả về HTML rồi xong. Model không báo được cho trang đã gửi đi. Tên gọi vẫn giữ, phần Observer thì không còn.

| Tên | Khác ở đâu | Gặp ở |
|---|---|---|
| MVC phía máy chủ | Controller nhận request, chọn view | [Spring MVC](https://docs.spring.io/spring-framework/reference/web/webmvc.html), [ASP.NET Core MVC](https://learn.microsoft.com/en-us/aspnet/core/mvc/overview) |
| MVVM | View gắn dữ liệu hai chiều với một lớp trung gian tên là view model | [WPF và .NET MAUI](https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm) |
| Luồng một chiều | Thao tác thành tin nhắn, trạng thái mới được tính ra, view vẽ lại | [Redux](https://redux.js.org/tutorials/fundamentals/part-2-concepts-data-flow), [kiến trúc Elm](https://guide.elm-lang.org/architecture/) |

Điểm chung của tất cả: **dữ liệu và luật không biết gì về màn hình**. Giữ được điều này thì gọi tên nào cũng được.

## Cái giá và những lỗi hay gặp

- **Controller phình to.** Luật nghiệp vụ bị viết vào controller vì tiện tay. Dấu hiệu: muốn kiểm thử một luật mà phải dựng cả request giả. Hãy dời luật về model.
- **View lén sửa model.** Khi view gọi thẳng `advance`, màn hình treo tường sẽ không còn chỉ để xem nữa.
- **Quá nhiều file cho một màn hình đơn giản.** Trang giới thiệu không có dữ liệu thay đổi thì không cần ba vai.
- **Báo tin dây chuyền.** View nghe model rồi lại sửa model ngay trong lúc vẽ, thế là chạy vòng tròn. View chỉ nên đọc.

## Gấp sách lại vẫn phải nhớ

1. Mẫu xuất hiện vì có vấn đề, không phải vì có trong danh sách.
2. Mẫu kết hợp là một nhóm mẫu cùng giải quyết một vấn đề chung.
3. MVC gồm Observer giữa model và view, Strategy giữa view và controller, Composite trong view.
4. Model không biết có view.
5. MVC trên web phía máy chủ là một biến thể: model không báo ngược về trang đã gửi.

## Tự hỏi, tự trả lời

? Vì sao model chỉ báo "có thay đổi" mà không gửi kèm dữ liệu?
Vì mỗi view cần một phần khác nhau: danh sách cần mã và trạng thái, ô đếm chỉ cần một con số. Để view tự đọc thì model không phải đoán. Khi việc đọc lại tốn kém, có thể gửi kèm thông tin về phần vừa đổi. Chương [[07]] bàn kỹ hai cách này.

? Nếu không cần màn hình chỉ xem thì có cần controller không?
Có thể không. Nhiều thư viện giao diện gộp view và controller lại. Tách ra khi một màn hình cần phản ứng khác nhau, hoặc khi muốn kiểm thử phần xử lý thao tác mà không cần vẽ.

? `advance` với một mã không tồn tại thì sao?
Trong ví dụ này model bỏ qua nhưng vẫn báo có thay đổi, nên các màn hình vẽ lại một lần thừa. Bản thật nên trả về lỗi, hoặc chỉ báo khi có thứ thật sự đổi.
