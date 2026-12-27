---
part: 0
title: Vì sao cần mẫu thiết kế
vi: Vì sao cần mẫu thiết kế
hf: 1 và 13
one: Mẫu thiết kế là lời giải đã được nhiều người dùng lại cho một vấn đề hay gặp, kèm **một cái tên** để nói với nhau và **một cái giá** phải trả.
search: Why design patterns exist, what a pattern is made of, and how to read class and sequence diagrams, explained in Vietnamese.
---

## Code không hỏng vì cũ, mà vì thay đổi

Một chương trình viết xong và không ai yêu cầu gì thêm thì viết kiểu nào cũng được. Nhưng phần mềm có người dùng thì luôn có yêu cầu mới. Lần đầu bạn thêm một dòng `if`. Lần thứ năm, bạn mở một hàm dài ba trăm dòng và không dám sửa.

Trong sách này, mọi chuyện xảy ra ở **Món Tới**, một ứng dụng đặt món tưởng tượng. Ngày đầu nó chỉ có một quán và một cách tính phí giao. Rồi nó có hội viên, khuyến mãi, ba kênh thông báo, cổng thanh toán của bên thứ ba, và mở sang nước thứ hai. Mỗi chương bắt đầu bằng một yêu cầu mới làm code cũ gãy.

Các chỗ gãy lặp lại nhiều hơn ta tưởng. Phí giao có nhiều cách tính. Báo cáo có nhiều định dạng. Đăng nhập có nhiều kiểu. Ba chuyện khác nhau, nhưng câu hỏi là một: *làm sao để thêm cách mới mà không sửa code đang chạy?* Người đi trước đã trả lời câu đó nhiều lần, và câu trả lời tốt được đặt tên.

## Một mẫu gồm những gì

| Phần | Trả lời câu hỏi | Ví dụ với [[03|Strategy]] |
|---|---|---|
| Tên | Gọi nó là gì để cả nhóm cùng hiểu | Strategy |
| Bối cảnh và vấn đề | Khi nào thì nghĩ tới nó | Nhiều cách làm cùng một việc, cần đổi lúc đang chạy |
| Lời giải | Có những vai nào, ai giữ ai, ai gọi ai | Nơi sử dụng giữ một hợp đồng, mỗi cách làm là một lớp |
| Hệ quả | Được gì và mất gì | Thêm cách mới dễ hơn, đổi lại nhiều lớp nhỏ hơn |

Phần cuối hay bị quên nhất. Một mẫu luôn làm code **nhiều mảnh hơn**. Nếu vấn đề chưa có thật thì bạn trả giá mà không nhận lại gì.

Mẫu cũng không phải thư viện. Bạn không cài Strategy từ đâu về. Bạn đọc ý tưởng rồi viết lại cho vừa bài toán của mình, nên hai dự án cùng dùng một mẫu có thể có code khác hẳn nhau.

> Mẫu thiết kế không nằm trong code. Nó nằm trong lý do bạn chia code ra như vậy.

## Được lợi nhất là cái tên

Thử nghe hai câu này trong một buổi họp:

- "Mình làm một lớp chứa danh sách các đối tượng có cùng một hàm, khi đơn đổi trạng thái thì chạy vòng lặp gọi từng đối tượng, ai muốn nghe thì tự thêm vào danh sách."
- "Chỗ này dùng Observer."

Câu thứ hai nói được cả cấu trúc, lý do, và những rắc rối đi kèm, như quên hủy đăng ký. Cái tên giúp cả nhóm bàn về thiết kế mà chưa cần mở code. Nó cũng giúp bạn đọc tài liệu: khi thư viện ghi "middleware" hay "strategy", bạn biết ngay nên tìm gì.

## Các mẫu từ đâu ra

Ý tưởng bắt đầu từ ngành xây dựng. Kiến trúc sư Christopher Alexander ghi lại những lời giải lặp đi lặp lại trong nhà cửa và phố xá. Năm 1994, bốn tác giả Erich Gamma, Richard Helm, Ralph Johnson và John Vlissides làm điều tương tự cho phần mềm hướng đối tượng, trong cuốn *Design Patterns: Elements of Reusable Object-Oriented Software*. Người ta quen gọi họ là Gang of Four, viết tắt là **GoF**. Cuốn đó có 23 mẫu, và sách này đi qua đủ 23.

GoF chia theo mục đích thành ba nhóm:

| Nhóm GoF | Lo việc gì | Số mẫu |
|---|---|---|
| Tạo dựng (creational) | Đối tượng được tạo ra thế nào | 5 |
| Cấu trúc (structural) | Các đối tượng được ghép lại thế nào | 7 |
| Hành vi (behavioral) | Các đối tượng chia việc và nói chuyện thế nào | 11 |

Ba nhóm này gọn để tra cứu, nhưng nhóm Hành vi quá đông để học một lượt. Vì vậy sách này xếp theo **câu hỏi bạn đang gặp**: đổi hành vi, báo tin, tạo đối tượng, bọc và nối, cấu trúc dữ liệu. Những mẫu dễ nhầm với nhau nằm cạnh nhau. Nhóm GoF vẫn ghi ở đầu mỗi chương.

## Cách đọc sơ đồ lớp

Mỗi hộp là một lớp hoặc một hợp đồng. Hộp viền màu là hợp đồng (interface) hoặc lớp trừu tượng: nó nói *phải làm được gì*, không nói *làm thế nào*.

```class
title Bốn loại mũi tên bạn sẽ gặp
Kênh_gửi @2,1 <<interface>> { gửi(nội dung) }
Đơn_hàng @1,1 { kênh; đổiTrạngThái() }
SMS @2,2 { gửi(nội dung) }
SMS_dự_phòng @2,3 { gửi(nội dung) }
Xưởng @1,2 { tạo() }
Đơn_hàng o-> Kênh_gửi : giữ
SMS ..|> Kênh_gửi
SMS_dự_phòng --|> SMS
Xưởng ..> SMS : tạo ra
```

| Mũi tên | Đọc là | Trong Java |
|---|---|---|
| Nét đứt, đầu tam giác rỗng | `SMS` **làm theo** hợp đồng `Kênh gửi` | `implements` |
| Nét liền, đầu tam giác rỗng | `SMS dự phòng` **kế thừa** `SMS` | `extends` |
| Đuôi hình thoi | `Đơn hàng` **giữ** một `Kênh gửi` trong thuộc tính | `private Channel channel;` |
| Nét đứt, đầu mở | `Xưởng` **tạo ra** `SMS` | `new Sms()` |

Mẹo đọc nhanh: tìm hộp viền màu trước. Gần như mẫu nào cũng xoay quanh một hợp đồng. Sau đó xem **ai giữ nó**, rồi mới xem ai làm theo nó.

## Cách đọc sơ đồ tuần tự

Sơ đồ lớp cho biết ai quen ai. Sơ đồ tuần tự cho biết **chuyện gì xảy ra trước, chuyện gì sau**. Đọc từ trên xuống. Mũi tên liền là một lời gọi, mũi tên đứt là kết quả trả về.

```seq
title Đơn hàng đổi trạng thái và nhờ kênh gửi báo cho khách
actors Quán, Đơn hàng, Kênh gửi
Quán -> Đơn hàng: đổiTrạngThái("đang giao")
Đơn hàng -> Đơn hàng: ghi trạng thái mới
Đơn hàng -> Kênh gửi: gửi("Món đang tới")
Kênh gửi --> Đơn hàng: đã gửi
Đơn hàng --> Quán: xong
```

Hai mẫu có thể trùng sơ đồ lớp mà khác hẳn sơ đồ tuần tự. Vì vậy chương nào về mẫu cũng có cả hai.

## Cách dùng sách này

1. Đọc phần đầu mỗi chương và **tự nghĩ cách sửa** trước khi xem lời giải. Thấy được chỗ gãy quan trọng hơn thuộc sơ đồ.
2. Đọc code Java trong chương, vì sách gốc cũng dùng Java. Sau đó mở trang của ngôn ngữ bạn dùng hằng ngày.
3. Chạy thử. Mỗi chương trình chỉ có một file, không cần thư viện ngoài, và cả sáu ngôn ngữ in ra cùng một kết quả.
4. Gấp sách lại, trả lời các câu hỏi cuối chương.
5. Khi gặp một vấn đề thật, bắt đầu từ [[28|bảng tra theo triệu chứng]], đừng bắt đầu từ danh sách mẫu.

Nếu mới học, hãy đọc [[02|chín nguyên lý]] rồi đi theo thứ tự. Nếu đã biết vài mẫu và hay lẫn, đọc [[27|bản đồ quan hệ]] trước cũng được.

## Gấp sách lại vẫn phải nhớ

1. Thiết kế tốt là thiết kế **dễ thay đổi** ở đúng chỗ hay thay đổi.
2. Một mẫu gồm tên, vấn đề, lời giải và cái giá.
3. Mẫu là ý tưởng để viết lại, không phải code để chép.
4. Cái tên giúp cả nhóm nói chuyện nhanh hơn.
5. Chưa có vấn đề thì chưa cần mẫu.

## Tự hỏi, tự trả lời

? Nếu mẫu chỉ là ý tưởng, sao không gọi luôn là thuật toán?
Thuật toán nói các bước để tính ra một kết quả. Mẫu thiết kế nói cách **chia việc giữa các đối tượng** để sau này dễ sửa. Bên trong một mẫu có thể có thuật toán, nhưng mẫu không quy định thuật toán đó.

? Ngôn ngữ hiện đại có lambda, record, generator... Học mẫu còn ích gì?
Nhiều mẫu ngắn đi hẳn, có mẫu chỉ còn một từ khóa. Nhưng vấn đề thì vẫn còn, và nhận ra vấn đề mới là phần khó. Mục "Sang ngôn ngữ khác" ở mỗi chương nói rõ mẫu nào đã được ngôn ngữ làm giúp.

? Dự án càng dùng nhiều mẫu thì càng tốt?
Không. Mỗi mẫu thêm lớp và thêm một chặng phải lần theo khi đọc. Dự án tốt là dự án mà người mới vào đọc hiểu được, và thay đổi nhỏ chỉ cần sửa ít chỗ.
