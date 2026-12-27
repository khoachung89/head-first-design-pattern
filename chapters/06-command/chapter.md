---
part: 1
title: Command
vi: Mệnh lệnh
gof: Hành vi
hf: 6
one: Gói một việc cần làm thành một đối tượng. Nhờ vậy có thể cất nó đi, làm lại, **hoàn tác**, xếp hàng hoặc gộp nhiều việc thành một.
search: The Command pattern explained in Vietnamese through editing a food order with undo, redo and macros, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Nhiều khách vẫn thích gọi điện đặt món. Nhân viên tổng đài vừa nghe vừa sửa đơn: thêm hai phở, thêm ba trà đá, à không, năm trà đá, ghi chú ít cay. Khách đổi ý liên tục, và nhân viên bấm nhầm cũng không ít.

Họ xin một nút **Hoàn tác** như trong mọi phần mềm soạn thảo. Rồi xin thêm nút **Làm lại**. Rồi xin một nút "Suất gia đình", bấm một lần là thêm đủ các món hay gọi chung.

Cả ba nút đều cần một thứ mà code hiện giờ không có: khả năng nhìn lại **việc đã làm**, chứ không chỉ kết quả của nó.

## Cách viết đầu tiên và chỗ nó gãy

Muốn hoàn tác thì phải nhớ việc vừa làm. Vậy thêm ba biến: tên việc, món nào, số lượng bao nhiêu.

@code java/Before.java#sua-don Màn hình sửa đơn, nhớ một việc gần nhất

Thử bấm hoàn tác một lần thì đúng. Nhưng nhân viên hiếm khi chỉ bấm một lần. Ở đây khách gọi 2 phở, 3 trà đá, rồi thêm 2 trà đá nữa.

@out before.txt

Lần đầu bỏ đi 2 trà đá vừa thêm, đúng. Lần thứ hai đáng lẽ phải bỏ nốt 3 trà đá ban đầu, chỉ còn 2 phở. Nhưng code chỉ nhớ **một** việc, nên nó trừ 2 thêm lần nữa. Đơn còn 1 trà đá, một con số khách chưa bao giờ gọi.

Có thể vá bằng cách xóa trí nhớ sau khi hoàn tác. Khi đó nút Hoàn tác chỉ bấm được một lần, và những chỗ yếu khác vẫn còn:

| Chỗ yếu | Hậu quả |
|---|---|
| Chỉ nhớ một việc | Không lùi được hai bước, không có gì để làm lại |
| Hàm `undo` phải biết mọi loại việc | Thêm việc "ghi chú" là phải sửa cả `undo`, quên thì bấm không có tác dụng |
| Ba biến dùng chung cho mọi loại việc | Ghi chú cần nhớ một đoạn chữ, không nhét vào `lastQty` được |

## Ý tưởng

Một lời gọi hàm chạy xong là mất, không để lại gì để cầm. Hãy biến nó thành **một vật**: một đối tượng ghi đủ làm gì, trên đơn nào, với số liệu nào.

Đã là một vật thì cất được. Cất vào một chồng, ta có lịch sử. Mỗi vật còn biết cách tự làm và tự gỡ, nên nút Hoàn tác không cần hiểu gì cả: lấy vật trên cùng, bảo nó gỡ.

> Đừng nhớ "vừa có chuyện gì". Hãy giữ lại chính việc đó, kèm cách gỡ nó.

## Hình dáng của mẫu

```class
title Lịch sử chỉ biết Command, còn từng mệnh lệnh mới biết đơn hàng
History @1,1 { done; undone; run(cmd); undo(); redo() }
Command @2,1 <<interface>> { run(); undo(); name() }
Macro @3,1 { steps; run(); undo() }
AddDish @1,2 { order; dish; qty }
SetQuantity @2,2 { order; dish; qty; old }
SetNote @3,2 { order; note; old }
Order @2,3 { quantity(dish); set(dish, qty) }
History o-> Command : giữ nhiều
Macro ..|> Command
Macro o-> Command : gồm nhiều
AddDish ..|> Command
SetQuantity ..|> Command
SetNote ..|> Command
AddDish --> Order
SetQuantity --> Order
SetNote --> Order
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Command (hợp đồng) | `Command` | Hứa có `run` và `undo` |
| Concrete command (mệnh lệnh cụ thể) | `AddDish`, `SetQuantity`, `SetNote` | Giữ đủ số liệu để làm và để gỡ |
| Receiver (nơi làm thật) | `Order` | Có các thao tác cơ bản, không biết gì về mệnh lệnh |
| Invoker (nơi bấm nút) | `History` | Chạy, cất vào lịch sử, gỡ ra. Không biết bên trong là việc gì |
| Client (nơi tạo) | `main` | Chọn mệnh lệnh, đưa số liệu vào |

```seq
title Cùng một đối tượng vừa làm, vừa biết đường gỡ
actors Nhân viên, History, SetQuantity, Order
Nhân viên -> History: run(đổi Trà đá thành 5)
History -> SetQuantity: run()
SetQuantity -> Order: quantity(Trà đá)
Order --> SetQuantity: 3, nhớ lại số này
SetQuantity -> Order: set(Trà đá, 5)
== bấm Hoàn tác ==
Nhân viên -> History: undo()
History -> SetQuantity: undo()
SetQuantity -> Order: set(Trà đá, 3)
note History: chuyển mệnh lệnh sang chồng làm lại
```

## Viết thành code

**Bước 1.** Viết hợp đồng. Có `name` để in được nhật ký cho người đọc.

@code java/Main.java#hop-dong

**Bước 2.** Mỗi loại việc một lớp. Hai lớp dưới đây gỡ theo hai cách khác nhau. "Thêm 3" có phép ngược là "bớt 3", nên không cần nhớ gì thêm. "Đổi thành 5" thì không có phép ngược, nên phải nhớ số cũ, và số đó chỉ biết được **lúc chạy**, không phải lúc tạo.

@code java/Main.java#menh-lenh

**Bước 3.** Lịch sử là hai chồng. Hoàn tác chuyển một mệnh lệnh từ chồng này sang chồng kia, làm lại thì chuyển ngược về.

@code java/Main.java#lich-su

Dòng `undone.clear()` hay bị quên. Lùi hai bước rồi gõ một việc mới là đã rẽ sang hướng khác. Những việc trong chồng làm lại được tính trên một đơn không còn tồn tại nữa, nên phải bỏ.

**Bước 4.** Nút "Suất gia đình" là một mệnh lệnh chứa nhiều mệnh lệnh. Lúc gỡ phải đi **ngược** từ việc cuối, vì việc sau có thể dựa trên kết quả của việc trước.

@code java/Main.java#gop

**Bước 5.** Dùng thử.

@code java/Main.java#dung

@out expected.txt

Hoàn tác hai lần giờ về đúng 2 phở. Suất gia đình thêm hai món và một ghi chú, và một lần bấm Hoàn tác gỡ hết cả ba. `History` không hề biết có thứ gọi là macro.

## Sang ngôn ngữ khác

Một mệnh lệnh gồm một việc và cách gỡ nó. Ngôn ngữ nào có hàm lồng nhau nhớ được biến bên ngoài (closure) thì viết được rất gọn: hàm `run` làm việc, rồi **trả về luôn hàm để gỡ**.

@code typescript/main.ts#menh-lenh TypeScript: chạy xong thì nhận lại đường lùi

Cách này có thêm một điểm lợi: chưa chạy thì chưa có hàm gỡ, nên không thể gỡ nhầm một việc chưa làm.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Vẫn dùng lớp, nhưng tham số của constructor dùng thẳng được trong hàm nên bớt nhiều dòng gán |
| Python | Hàm `run` trả về hàm `undo` nằm bên trong nó. Số cũ được hàm trong nhớ giúp |
| TypeScript | Như Python. Mệnh lệnh là một object nhỏ gồm `name` và `run` |
| Go | Một struct có trường `Run` kiểu hàm. Map của Go không giữ thứ tự, nên đơn hàng dùng slice |
| Rust | Nhiều mệnh lệnh không thể cùng giữ quyền sửa một đơn. Vì vậy mệnh lệnh chỉ giữ số liệu, còn đơn được cho mượn lúc gọi `run` và `undo` |

Cách của Rust đáng học theo ở mọi ngôn ngữ, nếu mệnh lệnh phải đi xa. Chỉ chứa số liệu thì nó ghi được xuống đĩa hoặc gửi qua mạng. Ôm theo cả đối tượng đơn hàng như bản Java, hoặc là một closure, thì nó chỉ sống được trong bộ nhớ.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Cần hoàn tác, làm lại, hoặc nhật ký ai đã làm gì.
- Việc được tạo ra ở một nơi, một lúc, nhưng chạy ở nơi khác, lúc khác: hàng đợi, lịch hẹn, thử lại khi lỗi.
- Một việc có nhiều đường vào, như nút bấm, phím tắt và menu.
- Muốn cho người dùng tự ghép nhiều việc thành một.

Đừng dùng khi:

- Chỉ cần gọi một hàm ngay bây giờ và quên nó đi. Hãy gọi hàm.
- Chỉ cần truyền việc đi, không cần gỡ hay ghi lại. Một lambda là đủ.

Cái giá phải trả: mỗi việc là một lớp, và mỗi lớp phải viết đúng **hai** chiều. Chiều gỡ ít được chạy nên hay sai mà không ai biết. Hãy kiểm thử nó bằng một luật chung: chạy rồi gỡ thì đơn phải y như trước.

### Việc không gỡ được

Tin nhắn đã gửi thì không rút về được, tiền đã thu thì không thể coi như chưa thu. Với những việc này, "gỡ" có nghĩa là làm thêm một việc bù lại: gửi tin đính chính, hoàn tiền. Lịch sử khi đó có hai dòng, không phải không dòng nào. Đừng để giao diện hứa một nút Hoàn tác mà code không làm được.

### Hàng đợi và chuyện chạy hai lần

Khi mệnh lệnh nằm trong hàng đợi, sớm muộn sẽ có cái bị chạy lại. Máy xử lý làm xong nhưng tắt trước khi kịp báo, thế là hàng đợi giao việc đó cho máy khác. "Đổi trà đá thành 5" chạy hai lần vẫn là 5. "Thêm 3 trà đá" chạy hai lần thành 6. Vì vậy hoặc chọn kiểu mệnh lệnh chạy lại không sao, hoặc gắn cho mỗi mệnh lệnh một mã, và bỏ qua mã đã làm.

## Gặp ngoài đời

| Ở đâu | Mệnh lệnh là gì |
|---|---|
| [`QUndoStack` của Qt](https://doc.qt.io/qt-6/qundostack.html) | Chồng hoàn tác có sẵn: đẩy mệnh lệnh vào là chạy, có làm lại, có macro, còn gộp được các việc nhỏ liền nhau |
| [`UndoManager` của Java Swing](https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/javax/swing/undo/UndoManager.html) | Giữ một danh sách các lần sửa, mỗi lần sửa tự biết hoàn tác và làm lại |
| [`Executor` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executor.html) | Mỗi `Runnable` là một việc được gói lại. Nơi giao việc không cần biết luồng nào sẽ chạy và chạy lúc nào |
| [AOF của Redis](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/) | Ghi lại từng lệnh ghi đã nhận. Khi khởi động, Redis chạy lại các lệnh đó để dựng lại dữ liệu |
| [Lệnh trong VS Code](https://code.visualstudio.com/api/extension-guides/command) | Mỗi việc có một mã. Phím tắt, nút trên giao diện và phần mở rộng đều gọi qua mã đó |

## Họ hàng và chỗ hay nhầm

- **[[03|Strategy]]** cũng gói code vào đối tượng. Strategy trả lời "làm **cách nào**", các chiến lược thay thế nhau cho cùng một việc. Command trả lời "làm **việc gì**", mỗi mệnh lệnh là một việc khác. Nếu bạn muốn cất nó vào danh sách để dùng sau thì đó là Command.
- **[[25|Memento]]** hoàn tác bằng cách chụp lại **cả trạng thái** cũ. Command chỉ nhớ **phần thay đổi**. Memento dễ viết đúng hơn, Command tốn ít bộ nhớ hơn. Có thể dùng chung: mệnh lệnh nào khó gỡ thì cho nó giữ một bản chụp.
- **[[20|Composite]]** là hình dáng của `Macro`: một nhóm mệnh lệnh cũng là một mệnh lệnh.
- **[[07|Observer]]** báo rằng một chuyện **đã xảy ra**, và không quan tâm ai nghe. Command yêu cầu một việc **hãy xảy ra**, và có đúng một nơi làm.

[[02|Nguyên lý]] thấy rõ nhất ở đây là "giữ các đối tượng gắn lỏng với nhau": nơi bấm nút và nơi làm việc không biết nhau, chỉ gặp nhau qua mệnh lệnh.

## Gấp sách lại vẫn phải nhớ

1. Biến lời gọi hàm thành một đối tượng thì cất, xếp hàng và gỡ được.
2. Mỗi mệnh lệnh tự biết cách gỡ chính nó.
3. Việc không có phép ngược thì phải nhớ giá trị cũ, và nhớ lúc chạy.
4. Có việc mới thì xóa chồng làm lại. Gỡ một nhóm thì đi ngược từ cuối.
5. Muốn lưu hoặc gửi mệnh lệnh đi thì để nó chỉ chứa số liệu.

## Tự hỏi, tự trả lời

? Lịch sử dài mãi thì có tốn bộ nhớ không?
Có, nên phần mềm thường đặt giới hạn, ví dụ 100 bước, và bỏ bước cũ nhất. Mệnh lệnh ở đây chỉ giữ vài con số nên chưa đáng lo. Mệnh lệnh sửa ảnh mà giữ cả tấm ảnh cũ thì khác.

? Macro chạy tới bước thứ ba thì lỗi, hai bước đầu tính sao?
Bản trong chương này bỏ ngỏ chuyện đó. Cách thường làm là bắt lỗi trong `run` của macro, gỡ ngược các bước đã xong, rồi ném lỗi ra tiếp. Như vậy nhóm việc hoặc xong hết, hoặc coi như chưa làm.

? Hai nhân viên cùng sửa một đơn thì hoàn tác của ai?
Đây là chỗ khó. Gỡ "đổi thành 5" về số 3 có thể xóa mất thay đổi của người kia. Cách đơn giản là khóa đơn cho một người sửa. Muốn nhiều người cùng sửa thì mệnh lệnh phải kiểm tra giá trị hiện tại trước khi gỡ, và biết từ chối.

? Mệnh lệnh có nên tự chứa luật kinh doanh, như "quán đóng cửa thì không thêm món"?
Nên để luật ở `Order`. Mệnh lệnh chỉ gọi đúng thao tác với đúng số liệu. Để luật trong mệnh lệnh thì đường nào không đi qua mệnh lệnh sẽ lọt luật.
