---
part: 5
title: Composite
vi: Cấu trúc cây
gof: Cấu trúc
hf: 9
one: Xếp đối tượng thành cây, rồi cho **một món** và **cả nhóm** trả lời cùng những câu hỏi. Người hỏi không cần biết mình đang hỏi ai.
search: The Composite pattern explained in Vietnamese through revenue by nested areas in a food ordering app, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Mỗi sáng, người quản lý vùng của Món Tới mở trang doanh thu. Họ xem cả thành phố, bấm vào một quận, rồi bấm tiếp vào từng quán. Ở chỗ nào cũng là một câu hỏi: *hôm qua bán được bao nhiêu?*

Lúc đầu chỉ có hai cấp: quận chứa quán. Rồi công ty ký hợp đồng với một khu chợ đêm ở Quận 1. Chợ có nhiều quán bên trong, và ban quản lý chợ cũng muốn xem con số của riêng mình.

Thế là có thêm một cấp nằm giữa quận và quán, nhưng chỉ Quận 1 có. Quận 3 thì không.

## Cách viết đầu tiên và chỗ nó gãy

Có quận và có quán thì viết hai vòng lặp lồng nhau. Khi có thêm chợ, người phụ trách bảng chi tiết thêm một vòng nữa.

@code java/Before.java#bang Bảng chi tiết, đã biết tới chợ

Con số lớn ở đầu trang nằm trong một lớp khác. Lớp đó cũng có hai vòng lặp của riêng nó, và chưa ai đụng tới.

@code java/Before.java#dau-trang Con số ở đầu trang

@out before.txt

Cùng một trang, đầu trang ghi 9.500.000đ còn cuối bảng ghi 13.500.000đ. Bốn triệu chênh lệch là tiền của hai quán trong chợ. Chương trình không báo lỗi gì, vì với nó mọi thứ đều hợp lệ.

| Chỗ yếu | Hậu quả |
|---|---|
| Số cấp bị viết cứng thành số vòng lặp | Thêm một cấp là phải tìm sửa mọi nơi từng đi qua cây |
| Mỗi câu hỏi mới lại chép bộ vòng lặp | Doanh thu, số quán, số đơn: nơi nào cũng có thể bỏ sót chợ |
| Mỗi cấp là một kiểu riêng | Hàm viết cho quận không dùng được cho chợ hay cho quán |

Chuyện đổi cấp không hiếm. Giữa năm 2025, Việt Nam bỏ hẳn cấp quận, huyện trong bộ máy hành chính; ở đây Món Tới vẫn giữ "quận" như một cách chia khu của riêng mình. Code nào viết cứng ba cấp tỉnh, huyện, xã đều phải mở ra sửa.

## Ý tưởng

Nhìn lại, quán, chợ, quận và thành phố khác nhau ở **kích thước**, nhưng đều trả lời được câu *bán được bao nhiêu*. Vậy hãy cho tất cả cùng một hợp đồng.

Khi đó chỉ cần hai loại đối tượng. **Quán** biết con số của mình nên trả lời ngay. **Nhóm** chứa một danh sách, và khi được hỏi thì hỏi lại từng phần tử rồi cộng vào.

Điểm mấu chốt nằm ở danh sách đó: nó chứa *bất cứ thứ gì theo hợp đồng*, kể cả nhóm khác. Nhờ vậy cây sâu bao nhiêu cấp cũng chỉ cần một vòng lặp. Mỗi nhóm lo con của mình, con lo cháu, và câu hỏi tự đi tới tận quán cuối cùng.

> Nhóm không cần biết bên trong mình có mấy tầng. Nó chỉ hỏi những người đứng ngay dưới nó.

## Hình dáng của mẫu

```class
title Nhóm vừa là một khu vực, vừa chứa nhiều khu vực
Area @2,1 <<interface>> { name(); revenue(); shopCount(); print(indent) }
Shop @1,2 { name; revenue; shopCount(): 1 }
Group @3,2 { children; add(child); revenue() }
Shop ..|> Area
Group ..|> Area
Group o-> Area : giữ nhiều
```

Có hai mũi tên cùng đi từ `Group` lên `Area`. Một mũi tên nói `Group` **là** một `Area`. Mũi tên kia nói `Group` **chứa** nhiều `Area`. Hai điều đó cùng đúng thì cây mới lồng được vô hạn.

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Component (hợp đồng chung) | `Area` | Liệt kê những câu mà cả lá lẫn nhóm đều trả lời được |
| Leaf (lá) | `Shop` | Trả lời bằng số liệu của chính mình |
| Composite (nhóm) | `Group` | Giữ các con, hỏi từng con, gộp kết quả |

```seq
title Một câu hỏi đi từ quận xuống tới từng quán
actors Trang báo cáo, Quận 1, Quán lẻ, Chợ đêm, Quán trong chợ
Trang báo cáo -> Quận 1: revenue()
Quận 1 -> Quán lẻ: revenue()
Quán lẻ --> Quận 1: 6500000
Quận 1 -> Chợ đêm: revenue()
note Chợ đêm: quận không biết đây là một nhóm
Chợ đêm -> Quán trong chợ: revenue()
Quán trong chợ --> Chợ đêm: 4000000
Chợ đêm --> Quận 1: 4000000
Quận 1 --> Trang báo cáo: 10500000
```

Hình gộp các quán cùng chỗ thành một cột cho gọn. Khi chạy thật, mỗi quán được hỏi một lần.

## Viết thành code

**Bước 1.** Viết hợp đồng. Chỉ đưa vào những câu mà một quán lẻ cũng trả lời được một cách tự nhiên.

@code java/Main.java#hop-dong

**Bước 2.** Viết lá. Lá không có vòng lặp nào, và đây cũng là nơi việc hỏi dừng lại.

@code java/Main.java#la

**Bước 3.** Viết nhóm. Cả `revenue()` lẫn `shopCount()` đều không kiểm tra con thuộc loại nào.

@code java/Main.java#nhom

**Bước 4.** Dựng cây rồi hỏi ở bất cứ đâu. `report` nhận quán, nhận chợ, và nhận luôn một cấp "Cả nước" mà lúc viết hàm chưa hề có.

@code java/Main.java#dung

@out expected.txt

Quận 1 giờ ra 10.500.000đ, đã gồm tiền của chợ. Thêm cấp "Cả nước" chỉ là tạo thêm một `Group`, không lớp nào phải sửa.

### Hàm thêm con nên đặt ở đâu?

Trong code trên, `add` chỉ có ở `Group`. Cũng có người đặt `add` ngay trong hợp đồng để mọi thứ trông hoàn toàn giống nhau. Mỗi cách được một thứ và mất một thứ:

| Đặt `add` ở | Được | Mất |
|---|---|---|
| Nhóm (**an toàn**) | Viết `shop.add(...)` là trình biên dịch chặn ngay | Khi chỉ cầm `Area` thì phải biết chắc nó là nhóm mới thêm được |
| Hợp đồng chung (**đồng nhất**) | Nơi gọi không phải phân biệt lá và nhóm | Lá phải ném lỗi hoặc lặng lẽ bỏ qua, và lỗi chỉ lộ ra lúc chạy |

Nên chọn cách an toàn nếu không có lý do đặc biệt. Nơi **dựng** cây thường biết rõ mình đang cầm nhóm. Nơi **hỏi** cây mới là nơi cần sự đồng nhất.

## Sang ngôn ngữ khác

Có hai lối viết. Lối thứ nhất giống Java: một hợp đồng, hai lớp. Lối thứ hai coi cây là một **kiểu dữ liệu gọi lại chính nó**, còn mỗi câu hỏi là một hàm.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | `Group` có `Add` và `IEnumerable` nên dựng cây bằng cặp ngoặc `{ }` lồng nhau, đọc code thấy luôn hình cây |
| Python | `Protocol` mô tả hợp đồng, `Shop` và `Group` không cần khai báo là đang theo. `sum(...)` thay cho vòng lặp |
| TypeScript | Union `Shop \| Group`. Mỗi câu hỏi là một hàm, trong đó `kind` cho biết đang ở lá hay ở nhóm |
| Go | Interface khớp ngầm. `Group` chứa `[]Area` nên lồng bao nhiêu cấp cũng được |
| Rust | `enum` có nhánh `Group` chứa `Vec<Area>`. Nhóm **sở hữu** các con, nên với kiểu này một quán không thể nằm ở hai nhóm |

@code rust/main.rs#kieu Rust: cây là một kiểu gọi lại chính nó

Lối thứ hai dễ thêm câu hỏi mới: viết thêm một hàm. Lối thứ nhất dễ thêm loại mới: viết thêm một lớp. Sự đánh đổi này là chủ đề chính của [[22|Visitor]].

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Dữ liệu vốn là quan hệ "chứa nhau" với số cấp không cố định: thư mục, khu vực, bình luận trả lời nhau, thành phần giao diện.
- Người dùng muốn làm cùng một việc trên một phần tử hoặc trên cả nhóm.
- Trong code đang có những vòng lặp lồng nhau, mỗi vòng ứng với một cấp.

Đừng dùng khi:

- Số cấp cố định và mỗi cấp có việc riêng. Hóa đơn có các dòng, và dòng hóa đơn không phải là hóa đơn. Hai lớp bình thường là đủ.
- Lá và nhóm chẳng có câu hỏi chung nào. Ép chúng vào một hợp đồng thì lá sẽ đầy những hàm rỗng.

Cái giá phải trả là vài điều cần để ý:

- **Hỏi là đi hết cả cây.** Bản này tính lại từ đầu mỗi lần gọi, và `print` còn hỏi lại ở từng cấp. Cây vài trăm nút thì không sao. Cây lớn thì phải nhớ sẵn kết quả ở mỗi nhóm, và khi một quán đổi số thì phải báo ngược lên trên để tính lại.
- **Vòng tròn.** Nếu lỡ thêm thành phố vào trong chợ đêm thì `revenue()` gọi mãi tới khi tràn ngăn xếp. Khi cây do người dùng sắp xếp, `add` phải kiểm tra con mới không phải là chính nó hoặc tổ tiên của nó.
- **Một con có hai cha.** Một quán vừa ở Quận 1 vừa ở nhóm "Chuỗi Dì Sáu" thì sẽ bị cộng hai lần khi hai nhóm chung một gốc. Lúc đó dữ liệu không còn là cây nữa.
- **Cây rất sâu.** Mỗi cấp tốn một lần gọi hàm lồng nhau. Khu vực địa lý thì chỉ dăm cấp. Nhưng dữ liệu do người lạ gửi tới, như JSON lồng hàng chục nghìn lớp, có thể làm sập chương trình, nên hãy giới hạn độ sâu.

## Gặp ngoài đời

| Ở đâu | Cây ở chỗ nào |
|---|---|
| [`textContent` của DOM](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent) | Hỏi một nút chữ thì nhận chữ của nó. Hỏi một thẻ thì nhận chữ của mọi nút con ghép lại |
| [`Container` của Java AWT](https://docs.oracle.com/en/java/javase/21/docs/api/java.desktop/java/awt/Container.html) | Là một `Component`, và chứa được các `Component` khác |
| [`TestSuite` của Python](https://docs.python.org/3/library/unittest.html#unittest.TestSuite) | Chứa test lẻ hoặc bộ test khác, và được chạy như thể nó là một test |

## Họ hàng và chỗ hay nhầm

- **[[15|Decorator]]** cũng chứa một thứ có cùng hợp đồng với mình. Nhưng nó bọc **đúng một** đối tượng để **thêm việc**. Composite chứa **nhiều** đối tượng để **gộp kết quả**.
- **[[21|Iterator]]** đi qua từng phần tử mà người dùng không cần biết chúng xếp thành cây. Dùng nó khi muốn lấy ra danh sách quán phẳng, thay vì một con số gộp.
- **[[22|Visitor]]** thêm việc mới cho cây mà không phải mở `Shop` và `Group` ra sửa. Hai mẫu này hay đi cùng nhau.
- **[[23|Interpreter]]** dựng một cây có hình dạng y hệt, nhưng mỗi nút là một mẩu của câu luật.

Đứng sau mẫu này là hai [[02|nguyên lý]]: viết theo hợp đồng, không theo lớp cụ thể; và mở để mở rộng, đóng với sửa đổi. Nguyên lý "mỗi lớp một lý do để thay đổi" thì chịu thiệt một chút, vì `Group` vừa quản lý con vừa trả lời câu hỏi. Đa số trường hợp, đó là cái giá đáng trả.

## Gấp sách lại vẫn phải nhớ

1. Lá và nhóm theo **cùng một hợp đồng**.
2. Nhóm chứa hợp đồng đó, nên nhóm lồng được trong nhóm.
3. Lá trả lời, nhóm hỏi con rồi gộp. Không ai kiểm tra kiểu của ai.
4. Đặt `add` ở nhóm thì an toàn hơn, đặt ở hợp đồng thì đồng nhất hơn.
5. Coi chừng vòng tròn, con có hai cha và cây quá sâu.

## Tự hỏi, tự trả lời

? Muốn biết quán nào bán chạy nhất trong một khu vực thì làm sao?
Thêm một câu hỏi vào hợp đồng, ví dụ `best()`. Quán trả về chính mình, nhóm hỏi từng con rồi giữ quán có số lớn nhất. Nhớ quyết định trước một nhóm rỗng thì trả lời thế nào: doanh thu là 0, còn "quán bán chạy nhất" thì không có.

? Con có nên biết cha của mình không?
Chỉ khi thật sự cần đi ngược lên, như hiện đường dẫn "TP.HCM / Quận 1 / Chợ đêm" hoặc báo cho cha tính lại tổng. Khi đó hãy để `add` tự đặt cha cho con, để hai đầu không bao giờ lệch nhau.

? Cây nằm trong cơ sở dữ liệu thì có phải nạp hết lên không?
Không nhất thiết. Nếu chỉ cần một con số, để cơ sở dữ liệu cộng thường nhanh hơn nhiều, ví dụ bằng truy vấn đệ quy `WITH RECURSIVE`. Composite hợp khi cây đã ở trong bộ nhớ và cần trả lời nhiều câu khác nhau.

? Xóa một quán khỏi cây thì gọi ai?
Gọi nhóm đang chứa nó. Vì vậy hàm xóa thường nằm cạnh `add` ở `Group`, và cũng chịu đúng sự đánh đổi giữa an toàn và đồng nhất đã nói ở trên.
