---
part: 5
title: Memento
vi: Bản ghi nhớ
gof: Hành vi
hf: 14
one: Đối tượng tự chụp lại trạng thái của mình thành một **chiếc hộp kín**. Người khác giữ hộp và trả lại khi cần, nhưng không xem được bên trong.
search: The Memento pattern explained in Vietnamese through saving and restoring cart drafts, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Đặt món cho cả nhóm là phải sửa giỏ hàng rất nhiều lần. Thêm lẩu, bỏ trà đào, thử không dùng mã giảm giá. Rồi có người nói: *thôi, quay lại như lúc nãy đi*.

Món Tới muốn có nút "Lưu nháp" và nút "Quay lại". Bấm lưu thì nhớ giỏ hàng lúc đó. Bấm quay lại thì giỏ hàng phải **y như cũ**: đúng món, đúng ghi chú, đúng mã giảm giá.

## Cách viết đầu tiên và chỗ nó gãy

Màn hình nháp tự làm lấy. Khi lưu, nó đọc từng thuộc tính của giỏ hàng và chép ra. Khi quay lại, nó gán ngược vào.

@code java/Before.java#man-hinh Màn hình nháp chép giỏ hàng

Hồi viết đoạn này, giỏ hàng chỉ có món và ghi chú, nên nó đúng. Sau đó giỏ hàng có thêm mã giảm giá. Người thêm chỉ sửa lớp `Cart`.

@code java/Before.java#gio Giỏ hàng, có thêm voucher

@out before.txt

Lúc lưu, khách phải trả 60.000đ. Quay lại nháp thì thành 80.000đ. Món và ghi chú đúng cả, chỉ có mã TRUA20 biến mất. Khách nhìn danh sách món thấy quen nên rất dễ bấm đặt mà không để ý.

| Chỗ yếu | Hậu quả |
|---|---|
| Người bên ngoài phải biết giỏ hàng gồm những gì | Thêm một thuộc tính là bản nháp thiếu một thứ |
| Muốn chép được thì mọi thuộc tính phải mở ra | Nơi nào cũng sửa thẳng `cart.items` được, không qua kiểm tra nào |
| Mỗi màn hình có nút quay lại sẽ tự chép một kiểu | Các bản chép sẽ lệch nhau |

Gốc của vấn đề: việc chép đang nằm **sai chỗ**. Người biết rõ giỏ hàng gồm những gì chính là giỏ hàng.

## Ý tưởng

Để giỏ hàng tự chụp lại mình. Nó gói mọi thứ cần nhớ vào một đối tượng nhỏ, gọi là bản ghi nhớ, rồi đưa cho màn hình cất.

Màn hình chỉ cầm chứ không mở ra xem. Khi khách bấm quay lại, nó đưa đúng chiếc hộp đó cho giỏ hàng. Giỏ hàng mở hộp và tự đặt lại mình.

Nhờ vậy, mai này giỏ hàng có thêm giờ hẹn giao hay lời chúc sinh nhật, chỉ `Cart` phải đổi. Màn hình nháp không biết gì về việc đó, và cũng không cần sửa.

> Giống gửi đồ ở quầy: người giữ biết có mấy túi và túi nào gửi sau cùng, nhưng không mở túi của bạn.

## Hình dáng của mẫu

```class
title Giỏ hàng tạo và đọc bản nháp, người giữ chỉ cất
Cart @1,1 { items, note, voucher; save(): Draft; restore(draft) }
Draft @2,1 <<hộp kín>> { mọi thứ đều private }
Drafts @3,1 { max; push(draft); pop(): Draft }
Cart ..> Draft : tạo và đọc
Drafts o-> Draft : giữ nhiều
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Originator (chủ của trạng thái) | `Cart` | Tự chụp, và tự đặt lại từ bản chụp |
| Memento (bản ghi nhớ) | `Draft` | Giữ trạng thái cũ, không đổi, không cho người ngoài xem |
| Caretaker (người giữ) | `Drafts` | Cất, bỏ bớt, trả lại đúng thứ tự |

```seq
title Lưu, sửa, rồi quay lại: Drafts không hề biết trong hộp có gì
actors Ứng dụng, Cart, Drafts
Ứng dụng -> Cart: save()
Cart --> Ứng dụng: bản nháp, 60000đ
Ứng dụng -> Drafts: push(bản nháp)
== khách thêm lẩu bò, giỏ hàng thành 310000đ ==
Ứng dụng -> Cart: add(lẩu bò)
Ứng dụng -> Drafts: pop()
Drafts --> Ứng dụng: bản nháp
Ứng dụng -> Cart: restore(bản nháp)
note Cart: tự mở hộp, trở về 60000đ
```

## Viết thành code

**Bước 1.** Giỏ hàng tự chụp và tự đặt lại. Lớp `Draft` nằm **trong** `Cart`, mọi thuộc tính là `private`. Java cho lớp bên ngoài đọc phần `private` của lớp nằm trong nó, còn các lớp khác thì không.

@code java/Main.java#gio

Để ý `List.copyOf`. Nếu bản nháp chỉ giữ địa chỉ của danh sách, thì khi khách thêm món, bản nháp cũng có thêm món đó và không còn là bản cũ nữa. Từng món thì không cần chép, vì `Item` không sửa được nên dùng chung là an toàn.

**Bước 2.** Người giữ cất các bản nháp thành chồng, bản mới nằm trên cùng. Nó chỉ quyết định **giữ bao nhiêu bản**.

@code java/Main.java#nguoi-giu

**Bước 3.** Lưu trước mỗi lần sửa lớn, rồi quay lại từng bước.

@code java/Main.java#dung

@out expected.txt

Quay lại lần thứ nhất, trà đào và mã TRUA20 cùng trở về. Quay lại lần nữa thì lẩu bò biến mất, và khách lại trả đúng 60.000đ như ban đầu. Cả hai lần, giỏ hàng là một khối trọn vẹn, không thiếu mảnh nào.

Vẫn còn một chỗ có thể quên: chính hàm tạo của `Draft`. Nhưng giờ nó nằm ngay trong `Cart`, cách các thuộc tính vài dòng, thay vì ở một màn hình không ai nhớ tới. Vài ngôn ngữ dưới đây còn xóa được hẳn chỗ quên này.

## Sang ngôn ngữ khác

Câu hỏi thú vị nhất khi đổi ngôn ngữ là: ai được mở hộp, và ai canh chuyện đó?

| Ngôn ngữ | Hộp kín bằng cách nào |
|---|---|
| C# | Khác Java, lớp ngoài **không** đọc được phần `private` của lớp trong. Vì vậy cả lớp `Draft` để `private`, người ngoài chỉ thấy interface rỗng `IDraft` |
| Python | Không có `private` thật. Dấu `_` là lời hẹn giữa người với người. `frozen=True` ngăn việc lỡ tay gán lại |
| TypeScript | Bản nháp là một **hàm** nhớ sẵn trạng thái cũ. Gọi nó thì giỏ hàng quay lại, còn nhìn vào thì không thấy gì |
| Go | Trường viết thường chỉ đọc được trong cùng gói. Đặt `Cart` ở gói riêng thì hộp mới thật sự kín |
| Rust | Trường không `pub` chỉ đọc được trong `mod`. `restore` nhận hẳn bản nháp, nên mỗi bản chỉ dùng được một lần |

@code rust/main.rs#gio Rust: chụp cả giỏ hàng bằng clone

Bản Rust chụp bằng `self.clone()`, nên thuộc tính thêm sau này tự động được chép. Bản Go cũng gần như vậy, vì gom mọi thứ vào một struct `cartState`. Riêng Go phải chép slice bằng tay: phép gán struct không chép các phần tử của slice.

@code typescript/main.ts#gio TypeScript: bản nháp là một hàm

Lối viết bằng hàm rất gọn, nhưng hàm không lưu xuống đĩa được. Muốn bản nháp còn đó sau khi tắt app thì phải dùng dữ liệu, và lúc ấy hộp cũng không còn kín hoàn toàn.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Cần quay lại một thời điểm cũ, và việc làm ngược từng bước khó viết hoặc dễ sai.
- Muốn thử một việc có thể hỏng giữa chừng: chụp trước, hỏng thì trả lại.
- Trạng thái nhỏ, hoặc phần lớn dùng chung được giữa các bản.

Đừng dùng khi:

- Đối tượng vốn đã không thể thay đổi. Mỗi lần sửa tạo ra một bản mới thì bản cũ chính là bản ghi nhớ, chỉ cần giữ nó lại.
- Trạng thái nằm ở ngoài chương trình. Khách đã trả tiền thì quay lại giỏ hàng cũ không lấy lại được tiền. Cần một giao dịch hoàn tiền thật.

Cái giá phải trả là bộ nhớ. Mỗi lần lưu là một bản. Ba cách thường dùng để giảm bớt:

- **Giới hạn số bản**, như `Drafts(20)` ở trên.
- **Dùng chung phần không đổi.** Hai bản nháp của ta có hai danh sách, nhưng cùng trỏ tới một món cơm tấm.
- **Chỉ chụp phần sắp bị sửa**, khi trạng thái lớn như một tấm ảnh hay một văn bản dài.

Nếu lưu bản chụp xuống đĩa, hãy ghi kèm số phiên bản. Nháp lưu từ tháng trước sẽ thiếu những thuộc tính mà tháng này mới có, và giỏ hàng phải biết đọc cả bản cũ.

## Gặp ngoài đời

| Ở đâu | Bản ghi nhớ là gì |
|---|---|
| [`random.getstate()` của Python](https://docs.python.org/3/library/random.html#random.getstate) | Đối tượng chứa trạng thái của bộ sinh số ngẫu nhiên. Đưa lại cho `setstate()` là quay về đúng chỗ cũ |
| [`View` của Android](https://developer.android.com/reference/android/view/View) | `onSaveInstanceState()` để mỗi thành phần giao diện tự chụp mình, `onRestoreInstanceState()` để tự đặt lại |
| [`SAVEPOINT` của PostgreSQL](https://www.postgresql.org/docs/current/sql-savepoint.html) | Cùng một ý ở tầng dữ liệu: đánh dấu một điểm trong giao dịch, sau đó hủy mọi lệnh chạy sau điểm đó |

Ở hai dòng đầu, bạn thấy đủ ba vai: chủ tự chụp, người gọi chỉ cầm, rồi trả lại nguyên vẹn. Dòng cuối chỉ giống về ý định; bạn giữ một cái tên, còn cơ sở dữ liệu tự lo phần trạng thái.

## Họ hàng và chỗ hay nhầm

- **[[06|Command]]** cũng cho hoàn tác, nhưng bằng cách **làm ngược lại** từng việc. Memento thì **trả lại bản cũ**, không cần biết đã có những việc gì. Hai mẫu hay đi cùng nhau: lệnh nào khó làm ngược thì giữ một bản ghi nhớ.
- **[[13|Prototype]]** cũng chép một đối tượng. Nhưng bản sao của Prototype là một đối tượng **đầy đủ để dùng tiếp**. Bản ghi nhớ thì không dùng được vào việc gì, ngoài đưa lại cho chủ.
- **[[05|State]]** nghe giống vì cùng nói về trạng thái. State lo việc đối tượng **cư xử khác nhau** theo giai đoạn. Memento lo việc **nhớ lại** một thời điểm.

Hai [[02|nguyên lý]] nằm phía sau: giữ các đối tượng gắn lỏng với nhau, vì người giữ không biết ruột của giỏ hàng; và mỗi lớp một lý do để thay đổi, vì `Cart` lo chụp cái gì còn `Drafts` lo giữ bao nhiêu.

## Gấp sách lại vẫn phải nhớ

1. Chủ của trạng thái **tự chụp** và **tự đặt lại**.
2. Người giữ cất hộp mà không mở ra.
3. Bản ghi nhớ không được đổi theo bản đang sửa: chép danh sách, dùng chung thứ không sửa được.
4. Command làm ngược lại, Memento trả lại bản cũ.
5. Mỗi bản chụp tốn bộ nhớ, nên hãy đặt giới hạn.

## Tự hỏi, tự trả lời

? Muốn có thêm nút "Làm lại" sau khi đã quay lại thì sao?
Giữ hai chồng. Trước khi quay lại, chụp trạng thái hiện tại và đặt vào chồng "làm lại". Khi khách sửa một thứ mới, xóa sạch chồng đó, vì tương lai cũ không còn đúng nữa.

? Màn hình muốn hiện "bản nháp lúc 11:20, 3 món" thì có phải mở hộp không?
Không. Hãy cho `Draft` đưa ra vài thông tin chỉ để hiện, như giờ lưu và số món, còn phần dùng để khôi phục vẫn kín. Hộp có nhãn dán bên ngoài vẫn là hộp kín.

? Chép cả giỏ hàng thành chuỗi JSON rồi cất chuỗi đó, có tính là Memento không?
Về ý định thì có, miễn là chính `Cart` tạo ra và đọc lại chuỗi. Được cái lợi là lưu xuống đĩa dễ dàng. Mất cái kín: ai cũng đọc và sửa được chuỗi, nên lúc đọc lại phải kiểm tra như với dữ liệu nhập từ ngoài.

? Khôi phục một bản nháp cũ mà mã giảm giá đã hết hạn thì sao?
Memento chỉ hứa đưa giỏ hàng về đúng lúc đó, không hứa thế giới bên ngoài vẫn như cũ. Sau khi khôi phục, hãy kiểm tra lại mã, giá và món còn bán hay không, giống như với một giỏ hàng bất kỳ.
