---
part: 6
title: Tra theo triệu chứng
vi: Tra theo triệu chứng
hf: 13
one: Đừng bắt đầu bằng "mình muốn dùng mẫu này". Bắt đầu bằng **chỗ đang khó chịu** trong code, rồi tìm mẫu gỡ được nó với giá rẻ nhất.
search: A Vietnamese lookup table from code symptoms to design patterns, with the cost of each, plus when not to use a pattern.
---

Đây là chương để mở lại nhiều lần. Tìm dòng giống với chuyện bạn đang gặp, đọc cái giá, rồi mới mở chương về mẫu.

## Triệu chứng, mẫu, và cái giá

### Khi hành vi thay đổi

| Gặp chuyện này | Nghĩ tới | Cái giá |
|---|---|---|
| Chuỗi `if` chọn cách làm, và cứ dài ra | [[03]] | Thêm lớp nhỏ, phải có nơi chọn |
| Cùng một `if (trạng thái == ...)` nằm trong nhiều hàm | [[05]] | Luật chuyển trạng thái rải ra nhiều lớp |
| Chép cả một quy trình chỉ để đổi hai bước | [[04]] | Lớp con bị buộc vào khung của lớp cha |
| Cần hoàn tác, xếp hàng, chạy lại hoặc ghi nhật ký thao tác | [[06]] | Mỗi thao tác thành một đối tượng |
| Bộ phận kinh doanh muốn tự viết luật | [[23]] | Bạn phải nuôi một ngôn ngữ nhỏ |

### Khi các đối tượng phải nói chuyện

| Gặp chuyện này | Nghĩ tới | Cái giá |
|---|---|---|
| Một thứ đổi, nhiều nơi phải biết | [[07]] | Khó lần theo, dễ quên hủy đăng ký |
| Mọi đối tượng đều giữ mọi đối tượng khác | [[08]] | Người điều phối dễ phình to |
| Nhiều bước kiểm tra, thứ tự hay thay đổi | [[09]] | Không nhìn ngay ra bước nào đã chặn |

### Khi tạo đối tượng

| Gặp chuyện này | Nghĩ tới | Cái giá |
|---|---|---|
| `new` một lớp cụ thể nằm giữa quy trình chung | [[10]] | Thêm một cây lớp song song |
| Các món phải cùng một bộ, trộn vào là hỏng | [[11]] | Thêm loại món mới phải sửa mọi bộ |
| Hàm khởi tạo có quá nhiều tham số | [[12]] | Thêm một lớp. Ngôn ngữ có tham số đặt tên thì thường không cần |
| Tạo từ đầu tốn kém, hoặc muốn sửa từ một bản có sẵn | [[13]] | Phải nghĩ kỹ chép nông hay chép sâu |
| Hai bản cùng tồn tại sẽ gây lỗi | [[14]] | Phụ thuộc ngầm, khó kiểm thử |

### Khi ghép và bọc

| Gặp chuyện này | Nghĩ tới | Cái giá |
|---|---|---|
| Thư viện bên ngoài có hình dạng không vừa | [[16]] | Thêm một lớp phải bảo trì theo thư viện |
| Muốn thêm việc quanh một đối tượng, bật tắt từng thứ | [[15]] | Nhiều lớp nhỏ chồng nhau, khó gỡ lỗi |
| Phải kiểm quyền, tải muộn hoặc nhớ kết quả | [[18]] | Lời gọi trông rẻ nhưng có thể chậm |
| Nơi nào cũng phải gọi năm hệ thống theo đúng thứ tự | [[17]] | Mặt tiền dễ thành nơi chứa mọi thứ |
| Số lớp bằng tích của hai danh sách | [[19]] | Khó hiểu hơn khi mới có một trục thay đổi |

### Khi dữ liệu có cấu trúc

| Gặp chuyện này | Nghĩ tới | Cái giá |
|---|---|---|
| Nhóm chứa nhóm, và ai cũng phải viết đệ quy | [[20]] | Vài hàm không có nghĩa với phần tử lẻ |
| Muốn duyệt mà không lộ cách lưu trữ | [[21]] | Rất nhỏ, ngôn ngữ thường có sẵn |
| Thường thêm việc mới trên một nhóm loại cố định | [[22]] | Thêm loại mới thì sửa mọi nơi |
| Hàng vạn đối tượng giống nhau gần hết, bộ nhớ căng | [[24]] | Phải tách phần chung, phần chung không được sửa |
| Cần quay về trạng thái cũ mà không lộ ruột | [[25]] | Tốn bộ nhớ cho mỗi bản chụp |

## Trước khi thêm một mẫu, hỏi năm câu

1. Vấn đề này **đã xảy ra** hay mình đang tưởng tượng?
2. Một hàm, một tham số, hoặc một bảng tra có đủ không?
3. Ngôn ngữ hoặc framework đã làm sẵn chưa?
4. Người mới vào nhóm đọc có hiểu vì sao có thêm mấy lớp này không?
5. Nếu sáu tháng nữa không có thay đổi nào ở đây, mình có tiếc không?

Trả lời được cả năm câu mà vẫn muốn dùng thì cứ dùng.

> Cách đơn giản nhất gỡ được khó khăn là cách đúng, kể cả khi nó không có tên trong sách.

## Đi tới mẫu từng bước

Hiếm ai viết đúng mẫu ngay lần đầu, và cũng không cần. Con đường thường gặp là:

1. **Viết thẳng.** Một hàm, vài nhánh `if`. Chạy được đã.
2. **Có lần sửa thứ hai cùng kiểu.** Tách hàm, đặt tên cho rõ.
3. **Có lần thứ ba.** Bây giờ mới thấy rõ phần nào đổi, phần nào đứng yên. Viết kiểm thử giữ hành vi hiện tại.
4. **Tách phần thay đổi ra** sau một hợp đồng. Lúc này bạn thường nhận ra mình vừa viết một mẫu.
5. **Đổi tên lớp** cho người sau nhận ra ý định, rồi thêm trường hợp mới.

Đi ngược lại cũng là việc tốt. Một Strategy chỉ còn một cách làm, một Factory chỉ tạo một loại: gỡ ra, code gọn hơn.

## Dấu hiệu đang dùng quá tay

| Dấu hiệu | Nên làm |
|---|---|
| Hợp đồng nào cũng chỉ có đúng một lớp làm theo, và không ai định viết lớp thứ hai | Bỏ hợp đồng, dùng thẳng lớp đó. Giữ lại nếu kiểm thử cần bản giả |
| Phải mở bảy file để hiểu một nút bấm | Gộp các lớp chỉ chuyển lời gọi |
| Tên lớp toàn là `Factory`, `Manager`, `Handler`, không thấy tên nghiệp vụ | Đặt tên theo việc: `ShippingFee` dễ hiểu hơn `FeeStrategy` |
| Singleton được gọi từ khắp nơi | Tạo một lần trong `main` rồi truyền vào |

## Lời giải dở cũng có tên

Mẫu tốt có tên để mọi người dùng lại. Lời giải dở hay lặp lại cũng được đặt tên, gọi là **anti-pattern**, để mọi người cùng tránh.

| Tên | Trông thế nào | Lối ra |
|---|---|---|
| God object (lớp biết tuốt) | Một lớp vài nghìn dòng, việc gì cũng đi qua nó | Tách theo lý do thay đổi, xem [[02]] |
| Golden hammer (búa vàng) | Vừa học một mẫu là thấy chỗ nào cũng dùng được | Quay lại năm câu hỏi ở trên |
| Copy and paste (chép rồi sửa) | Cùng một luật nằm ở nhiều nơi, sửa thiếu một nơi | [[03]] hoặc [[04]], hoặc chỉ là một hàm chung |
| Spaghetti code (code rối) | Không lần được luồng chạy | Chia bước rõ ràng, bắt đầu bằng [[17]] |

## Mẫu nào ngôn ngữ đã làm giúp

| Mẫu | Bây giờ thường là |
|---|---|
| [[21|Iterator]] | `for ... of`, `foreach`, generator |
| [[03|Strategy]], [[06|Command]] dạng đơn giản | Lambda, hàm truyền vào |
| [[07|Observer]] | `event` của C#, sự kiện DOM, thư viện phản ứng |
| [[12|Builder]] | Tham số đặt tên và giá trị mặc định trong Python, C# |
| [[22|Visitor]] | So khớp mẫu trên một nhóm kiểu đóng |
| [[14|Singleton]] | Module trong Python và TypeScript, vùng đời sống của thư viện tiêm phụ thuộc |

Biết mẫu vẫn có ích ở đây: bạn hiểu vì sao có tính năng đó, và biết phải làm gì khi nó không đủ.

## Đi tiếp từ đây

- Đọc *Head First Design Patterns* bản gốc. Sách kể chậm, nhiều hình, nhiều bài tập, và là nơi bộ chủ đề này bắt đầu.
- Đọc *Design Patterns* của nhóm GoF khi đã quen. Sách khô hơn nhưng bàn rất kỹ về hệ quả của từng mẫu.
- Mở mã nguồn một thư viện bạn dùng hằng ngày và tìm ba mẫu trong đó.
- Từ lớp và đối tượng lên tới máy chủ và hàng đợi: nhiều ý lặp lại ở quy mô lớn hơn. Observer thành pub/sub, Proxy thành reverse proxy, Command thành hàng đợi công việc. Cuốn sổ tay [thiết kế hệ thống](https://github.com/khoachung89/SystemDesignExploration) đi tiếp từ đó.

## Gấp sách lại vẫn phải nhớ

1. Bắt đầu từ chỗ khó chịu, không phải từ tên mẫu.
2. Đọc cột cái giá trước khi đọc lời giải.
3. Lần thứ ba mới tách là vừa.
4. Gỡ một mẫu thừa cũng là cải tiến.
5. Code đơn giản mà ai cũng hiểu thì thắng code nhiều mẫu.

## Tự hỏi, tự trả lời

? Khi phỏng vấn, được hỏi "bạn hay dùng mẫu nào", trả lời sao?
Kể một vấn đề thật: code cũ ra sao, yêu cầu nào làm nó gãy, vì sao chọn mẫu đó, và cái giá đã trả. Một câu chuyện có cái giá đáng tin hơn danh sách 23 cái tên.

? Đồng nghiệp gửi một thay đổi có thêm ba lớp mới cho một `if`. Góp ý thế nào?
Hỏi trường hợp thứ hai là gì và khi nào có. Nếu đã có trong kế hoạch tuần tới thì hợp lý. Nếu chưa ai biết thì đề nghị giữ `if`, và ghi lại rằng khi có trường hợp mới sẽ tách.

? Có mẫu nào nên tránh hẳn không?
Không, nhưng có mẫu cần lý do mạnh hơn. [[14|Singleton]] vì nó giấu phụ thuộc, [[23|Interpreter]] vì nuôi một ngôn ngữ rất tốn công, và [[22|Visitor]] vì các ngôn ngữ mới thường có cách gọn hơn.
