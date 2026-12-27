---
part: 0
title: Chín nguyên lý thiết kế
vi: Chín nguyên lý thiết kế
hf: 1 tới 9
one: 23 mẫu đều mọc lên từ vài ý giống nhau. Nắm được **chín nguyên lý** này thì quên sơ đồ vẫn dựng lại được mẫu.
search: The nine object-oriented design principles behind the classic design patterns, explained in Vietnamese with small Java examples.
---

Mẫu là lời giải cho một vấn đề cụ thể. Nguyên lý thì rộng hơn: nó giúp bạn nhìn một thiết kế và đoán được chỗ nào sẽ đau khi có yêu cầu mới. Đọc lượt đầu để quen tên. Các chương sau sẽ nhắc lại từng nguyên lý đúng lúc cần.

Các nguyên lý này là kiến thức chung của nghề, do nhiều người đúc kết qua nhiều năm. Cách gom thành chín ý là theo cuốn *Head First Design Patterns*; lời giải thích và ví dụ dưới đây là của sách này.

## 1. Tách phần thay đổi ra khỏi phần đứng yên

Đây là ý gốc, tám ý còn lại đều phục vụ nó. Nhìn vào một đoạn code và hỏi: *phần nào tháng nào cũng bị sửa, phần nào cả năm không ai đụng?* Nếu hai phần nằm chung một chỗ thì mỗi lần sửa phần này là một lần có thể làm hỏng phần kia.

Ở Món Tới, đơn hàng đứng yên còn cách tính phí giao thay đổi liên tục. Tách cách tính phí ra là có [[03|Strategy]]. Khung của báo cáo đứng yên còn định dạng thay đổi, tách ra là có [[04|Template Method]].

Phần khó là **đoán đúng** chỗ sẽ thay đổi. Cách chắc nhất là đừng đoán: xem lịch sử sửa đổi. Chỗ nào đã bị sửa hai ba lần vì cùng một loại lý do thì đó là chỗ cần tách.

## 2. Ưu tiên ghép đối tượng hơn kế thừa

Kế thừa nghe rất tự nhiên: phở thêm thịt *là một* loại phở. Nhưng thử đếm. Có thêm thịt, thêm trứng, thêm hành thì cần `PhoThemThit`, `PhoThemTrung`, `PhoThemThitThemTrung`... Ba tùy chọn là 8 lớp, mười tùy chọn là 1.024 lớp.

Ghép đối tượng thì khác: một món **có** các tùy chọn.

@code java/Main.java#ghep Một lớp món, bao nhiêu tùy chọn cũng được

Kế thừa còn hai điểm yếu nữa. Quan hệ cha con cố định từ lúc viết code, không đổi được khi đang chạy. Và lớp con phụ thuộc vào ruột của lớp cha, nên sửa lớp cha có thể làm hỏng lớp con ở nơi không ai ngờ.

"Ưu tiên" không có nghĩa là cấm. Kế thừa vẫn hợp khi lớp con thật sự là một dạng của lớp cha và dùng được ở mọi nơi cần lớp cha. Go và Rust thậm chí không có kế thừa lớp, và vẫn viết được cả 23 mẫu.

## 3. Viết theo hợp đồng, không theo lớp cụ thể

Khi khai báo một biến, hãy hỏi: *mình cần đúng lớp này, hay chỉ cần thứ làm được việc này?* Báo cáo doanh thu cần danh sách tổng tiền trong ngày. Nó không cần biết danh sách đó đến từ PostgreSQL hay từ một file.

@code java/Main.java#hop-dong Báo cáo chỉ biết hợp đồng OrderStore

Nhờ vậy, lúc kiểm thử có thể đưa vào một kho dữ liệu trong bộ nhớ. Lúc chạy thật thì đưa vào kho đọc từ cơ sở dữ liệu. `DailyReport` không đổi một chữ.

"Hợp đồng" ở đây là ý tưởng, không nhất thiết là từ khóa `interface`. Lớp trừu tượng, `trait` trong Rust, hay một kiểu hàm trong TypeScript đều là hợp đồng.

## 4. Giữ các đối tượng gắn lỏng với nhau

Hai đối tượng gắn lỏng khi chúng làm việc được với nhau mà biết rất ít về nhau. Khi đơn hàng đổi trạng thái, nó chỉ cần biết có một danh sách những bên muốn nghe. Nó không cần biết bên nào gửi SMS, bên nào cộng điểm thưởng. Đó chính là [[07|Observer]].

Cách thử: tưởng tượng xóa một lớp. Bao nhiêu file phải sửa theo? Càng ít thì càng lỏng.

Cái giá là khó lần theo hơn. Đọc code của đơn hàng, bạn sẽ không thấy ngay ai được báo tin. Vì vậy chỉ nới lỏng ở những chỗ thật sự cần thay đổi độc lập.

## 5. Mở để mở rộng, đóng với sửa đổi

Tên tiếng Anh là *open-closed principle*. Ý là: thêm tính năng bằng cách **thêm** code mới, hạn chế **sửa** code đang chạy tốt. Code không bị sửa thì không tự nhiên sinh lỗi.

[[15|Decorator]] là ví dụ rõ nhất: muốn thêm một loại ưu đãi, viết một lớp bọc mới, lớp giá gốc và các ưu đãi cũ giữ nguyên.

Không thể đóng mọi thứ. Mỗi chỗ mở rộng được đều tốn thêm một lớp trung gian, và làm khắp nơi thì code thành khó đọc. Hãy mở ở chỗ đã thấy thay đổi, còn lại cứ viết thẳng.

## 6. Phụ thuộc vào thứ trừu tượng

Tên tiếng Anh là *dependency inversion*. Nghe giống nguyên lý 3, nhưng nói về **hướng phụ thuộc của cả một phần hệ thống**.

Thói quen thường thấy là phần quan trọng gọi thẳng xuống phần chi tiết: báo cáo phụ thuộc vào `PostgresStore`. Đổi cơ sở dữ liệu là phải sửa báo cáo. Nguyên lý này lật ngược lại: phần quan trọng đặt ra hợp đồng `OrderStore` theo nhu cầu của mình, và phần chi tiết phải làm theo.

```class
title Cả phần quan trọng lẫn phần chi tiết đều hướng về hợp đồng
DailyReport @1,1 { revenue() }
OrderStore @2,1 <<interface>> { totalsToday() }
PostgresStore @2,2 { totalsToday() }
MemoryStore @3,2 { totalsToday() }
DailyReport o-> OrderStore : cần
PostgresStore ..|> OrderStore
MemoryStore ..|> OrderStore
```

Vẫn phải có ai đó viết `new PostgresStore()`. Đó là việc của các mẫu ở phần 3, như [[10|Factory Method]] và [[11|Abstract Factory]], hoặc đơn giản là của hàm `main`.

## 7. Chỉ nói chuyện với người quen

Tên tiếng Anh là *principle of least knowledge*, còn gọi là luật Demeter. Một đối tượng chỉ nên gọi: chính nó, thứ nó đang giữ, thứ được truyền vào, và thứ nó vừa tạo ra. Đừng gọi xuyên qua một đối tượng để tới đối tượng nằm sâu bên trong.

@code java/Main.java#xa Hóa đơn biết đơn có khách, khách có địa chỉ, địa chỉ có số km

@code java/Main.java#gan Hóa đơn chỉ hỏi đơn hàng

Hai cách cho cùng kết quả. Nhưng ngày Món Tới cho phép giao tới địa chỉ khác địa chỉ của khách, cách đầu sai ở **mọi nơi** đã viết như vậy. Cách sau chỉ cần sửa một hàm trong `Order`.

Chuỗi gọi dài không phải lúc nào cũng xấu. `list.stream().filter(...).map(...)` vẫn ổn, vì mỗi bước trả về một thứ cùng loại chứ không đào vào ruột ai. [[17|Facade]] là mẫu dựa nhiều nhất vào nguyên lý này.

## 8. Đừng gọi chúng tôi, chúng tôi sẽ gọi bạn

Tên tiếng Anh là *Hollywood principle*, mượn câu trả lời quen thuộc sau các buổi thử vai. Phần khung giữ quyền điều khiển, phần chi tiết chỉ khai báo mình làm được gì rồi chờ được gọi.

@code java/Main.java#goi-lai Màn hình quyết định lúc nào chạy, bạn chỉ quyết định chạy cái gì

Ai từng viết trình xử lý sự kiện, component của React hay controller của Spring đều đang sống trong nguyên lý này. [[04|Template Method]] và [[07|Observer]] dựa hẳn vào nó.

Nhờ nó, phần chi tiết không gọi ngược lên phần khung, nên tránh được cảnh hai bên phụ thuộc vòng tròn vào nhau.

## 9. Mỗi lớp một lý do để thay đổi

Tên tiếng Anh là *single responsibility*. Hãy đếm xem **những ai** có thể yêu cầu sửa một lớp. Nếu `Order` vừa tính tiền, vừa vẽ hóa đơn, vừa ghi cơ sở dữ liệu thì kế toán, thiết kế và quản trị dữ liệu đều có thể bắt nó thay đổi. Đó là ba lý do, nên là ba lớp.

[[21|Iterator]] tách việc duyệt khỏi việc lưu trữ cũng vì lý do này.

Nguyên lý này hay bị hiểu thành "mỗi lớp chỉ có một hàm". Không phải. Một lớp có thể có mười hàm, miễn là chúng cùng thay đổi vì cùng một lý do.

## Nguyên lý nào đứng sau mẫu nào

| Nguyên lý | Thấy rõ nhất ở |
|---|---|
| Tách phần thay đổi ra khỏi phần đứng yên | Gần như mọi mẫu, bắt đầu từ [[03]] |
| Ưu tiên ghép đối tượng hơn kế thừa | [[03]], [[15]], [[19]] |
| Viết theo hợp đồng, không theo lớp cụ thể | [[03]], [[16]], [[18]] |
| Giữ các đối tượng gắn lỏng với nhau | [[07]], [[08]], [[06]] |
| Mở để mở rộng, đóng với sửa đổi | [[15]], [[09]], [[22]] |
| Phụ thuộc vào thứ trừu tượng | [[10]], [[11]] |
| Chỉ nói chuyện với người quen | [[17]], [[08]] |
| Đừng gọi chúng tôi, chúng tôi sẽ gọi bạn | [[04]], [[07]], [[10]] |
| Mỗi lớp một lý do để thay đổi | [[21]], [[05]], [[06]] |

## Khi các nguyên lý kéo về hai phía

Nguyên lý không phải luật. Chúng thường kéo ngược nhau, và việc của bạn là chọn.

| Tình huống | Bên này kéo | Bên kia kéo |
|---|---|---|
| [[20|Composite]] để nhóm và phần tử có chung một hợp đồng | Người dùng không cần phân biệt hai loại | Một lớp phải lo cả việc quản lý con lẫn việc của mình |
| Thêm hàm vào `Order` để hóa đơn khỏi hỏi xuyên lớp | Chỉ nói chuyện với người quen | `Order` phình ra, có thêm lý do để thay đổi |
| Tạo hợp đồng cho mọi lớp | Dễ thay, dễ kiểm thử | Mỗi lần đọc code phải nhảy thêm một file |

Khi phân vân, chọn cách làm cho **thay đổi sắp tới** dễ hơn, chứ không phải thay đổi tưởng tượng của ba năm sau.

## Gấp sách lại vẫn phải nhớ

1. Tìm phần hay đổi và tách nó ra. Tám nguyên lý còn lại phục vụ việc này.
2. "Có một" thường linh hoạt hơn "là một".
3. Giữ hợp đồng trong tay, để lớp cụ thể ở ngoài rìa.
4. Thêm code mới an toàn hơn sửa code cũ.
5. Đừng hỏi xuyên qua người khác, hãy hỏi thẳng người bên cạnh.
6. Nguyên lý là câu hỏi để suy nghĩ, không phải luật để bắt lỗi.

## Tự hỏi, tự trả lời

? Nguyên lý 3 và nguyên lý 6 khác nhau chỗ nào?
Nguyên lý 3 nói về một biến: khai báo theo hợp đồng. Nguyên lý 6 nói về hướng phụ thuộc giữa các phần: phần quan trọng không được phụ thuộc vào phần chi tiết, cả hai cùng hướng về hợp đồng, và hợp đồng đó do phần quan trọng đặt ra.

? Chỉ có một cách lưu dữ liệu thì có cần `OrderStore` không?
Nếu muốn kiểm thử báo cáo mà không cần cơ sở dữ liệu thì bạn đã có hai cách rồi: thật và giả. Nếu không cần cả điều đó thì chưa cần tách.

? SOLID nằm ở đâu trong chín nguyên lý này?
S là nguyên lý 9, O là nguyên lý 5, D là nguyên lý 6. Hai chữ còn lại là L (lớp con phải dùng được ở mọi nơi dùng lớp cha) và I (hợp đồng nên nhỏ, đừng bắt ai làm những hàm họ không cần). Sách gốc không tách hai ý đó thành nguyên lý riêng, nhưng bạn sẽ gặp chúng trong nhiều chương.
