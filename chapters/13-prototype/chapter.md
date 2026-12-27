---
part: 3
title: Prototype
vi: Nguyên mẫu
gof: Tạo dựng
hf: 14
one: Tạo đối tượng mới bằng cách **chép một đối tượng có sẵn** rồi sửa vài chỗ. Mỗi đối tượng tự biết cách chép chính mình.
search: The Prototype pattern explained in Vietnamese through reordering a past food order, with deep and shallow copies, diagrams and code in six languages.
---

## Chuyện ở Món Tới

Nhiều khách của Món Tới trưa nào cũng ăn như nhau: hai tô bún bò ít cay, một combo trưa. Họ xin một nút "Đặt lại" để khỏi chọn lại từ đầu. Bấm xong, họ vẫn sửa được: hôm nay thêm ba tô nữa, đổi trà đá thành nước cam.

Đơn cũ thì đã giao và đã xuất hóa đơn. Nó phải **đứng yên mãi mãi**.

Vậy ta cần một đơn mới giống đơn cũ, nhưng không dính gì tới đơn cũ.

## Cách viết đầu tiên và chỗ nó gãy

Java có sẵn hàm `clone()`. Khai báo `implements Cloneable`, gọi `super.clone()`, thế là xong.

@code java/Before.java#don Đơn hàng dùng clone() có sẵn

@code java/Before.java#dat-lai Khách bấm "Đặt lại" rồi tăng số lượng

@out before.txt

Khách chỉ sửa đơn mới, vậy mà hóa đơn của đơn cũ nhảy từ 110.000đ lên 275.000đ. Đơn mới lại mang số 101 và trạng thái "đã giao", nên bếp sẽ chẳng nấu gì cả. Hai lỗi này có hai nguyên nhân khác nhau.

**Chép quá ít.** `super.clone()` chép giá trị của từng thuộc tính. Với `lines`, giá trị đó chỉ là **địa chỉ** của danh sách. Hai đơn cầm hai mảnh giấy ghi cùng một địa chỉ, nên sửa qua đơn này thì đơn kia cũng thấy. Đó là chép nông (shallow copy).

**Chép quá nhiều.** Số đơn và trạng thái là chuyện riêng của đơn cũ. Máy không thể tự biết điều đó, người viết phải nói ra.

| Chỗ yếu | Hậu quả |
|---|---|
| Danh sách món dùng chung | Sửa đơn mới làm sai hóa đơn cũ |
| Số đơn, trạng thái bị chép theo | Đơn mới trông như đã giao xong |
| Nơi gọi tưởng `clone()` là đủ | Lỗi chỉ lộ ra khi có người mở lại đơn cũ |

Hay để nút "Đặt lại" tự tạo từng dòng mới? Khi đó nó phải hỏi từng dòng là món lẻ hay combo, rồi đọc hết các thuộc tính riêng. Thêm một loại dòng nữa là phải sửa nút này, và mọi nơi khác có chép đơn.

## Ý tưởng

Chỉ có chính đối tượng mới biết bên trong mình có gì, thứ nào chép được, thứ nào dùng chung được. Vậy hãy giao việc chép cho **chính nó**: mỗi loại dòng có một hàm `copy()`.

Đơn hàng muốn chép mình thì bảo từng dòng "hãy tự chép đi", không cần biết đó là món lẻ hay combo. Đối tượng được đem ra chép gọi là nguyên mẫu.

Khi viết `copy()`, với mỗi thuộc tính hãy hỏi một câu: *thứ này có sửa được không?*

- Sửa được, như danh sách ghi chú: phải có bản riêng.
- Không sửa được, như món trong thực đơn: dùng chung, vừa an toàn vừa đỡ tốn.
- Là danh tính của bản gốc, như số đơn: không chép, đòi giá trị mới.

> Chép đúng không phải là chép hết. Chép đúng là sửa bản này thì bản kia không đổi.

## Hình dáng của mẫu

```class
title Đơn hàng bảo từng dòng tự chép, không cần biết dòng thuộc loại nào
Order @1,1 { id; status; reorder(newId): Order }
Line @3,1 <<interface>> { total(): int; copy(): Line }
DishLine @2,2 { qty; notes; copy() }
ComboLine @4,2 { name; picks; copy() }
Dish @3,3 { name; price }
Order o-> Line : nhiều dòng
DishLine ..|> Line
ComboLine ..|> Line
DishLine o-> Dish : dùng chung
ComboLine o-> Dish : dùng chung
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Prototype (hợp đồng) | `Line` | Hứa rằng ai cũng có hàm `copy()` |
| Concrete prototype (nguyên mẫu cụ thể) | `DishLine`, `ComboLine` | Tự quyết định chép gì, dùng chung gì |
| Client (nơi cần bản chép) | `Order` | Gọi `copy()`, không hỏi loại |

```seq
title Đơn cũ tạo ra đơn mới mà không hề hỏi dòng nào thuộc loại gì
actors Ứng dụng, Đơn cũ, DishLine, ComboLine, Đơn mới
Ứng dụng -> Đơn cũ: reorder(205)
Đơn cũ -> DishLine: copy()
DishLine --> Đơn cũ: bản riêng
Đơn cũ -> ComboLine: copy()
ComboLine --> Đơn cũ: bản riêng
Đơn cũ -> Đơn mới: new Order(205, "mới", ...)
Đơn cũ --> Ứng dụng: đơn mới
== khách sửa đơn mới, đơn cũ không hay biết ==
Ứng dụng -> Đơn mới: đổi 2 tô thành 5 tô
```

## Viết thành code

**Bước 1.** Thêm `copy()` vào hợp đồng của dòng.

@code java/Main.java#hop-dong

**Bước 2.** Mỗi loại dòng viết một constructor nhận chính loại của mình, gọi là constructor sao chép (copy constructor). Hai dòng `dish` và `notes` trông gần giống nhau, nhưng lý do khác hẳn.

@code java/Main.java#dong Món lẻ tự chép mình

**Bước 3.** Đơn hàng không có hàm `copy()` chung chung. Nó có `reorder(newId)`: tên hàm nói rõ mục đích, và tham số buộc nơi gọi đưa số đơn mới.

@code java/Main.java#don

**Bước 4.** Bấm "Đặt lại" rồi sửa thoải mái.

@code java/Main.java#dung

@out expected.txt

Đơn cũ trước và sau giống hệt nhau, vẫn 175.000đ. Đơn mới có số riêng và tổng riêng, 340.000đ. Dòng cuối cho thấy hai đơn vẫn dùng chung đối tượng "Bún bò" trong thực đơn, và điều đó không gây hại gì, vì món ấy không ai sửa được.

### Sao không sửa clone() cho đúng?

Sửa được, nhưng `clone()` của Java khó dùng từ trong thiết kế. `Cloneable` không có hàm nào, nên cầm một `Cloneable` trong tay cũng không gọi được `clone()`. Bản chép ra đời mà không chạy constructor nào. Thuộc tính `final` thì không gán lại được, nên muốn chép riêng danh sách là phải bỏ `final`. Constructor sao chép không vướng điều nào trong số đó.

## Sang ngôn ngữ khác

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | `record` có sẵn `with` để chép rồi thay vài thuộc tính. Nó [chép nông](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/with-expression), nên danh sách phải tự chép |
| Python | `deepcopy` chép sâu mọi thứ, kể cả món trong thực đơn. Hàm `__deepcopy__` cho phép một lớp nói "tôi dùng chung được" |
| TypeScript | Dấu `...` chép nông. `structuredClone` chép sâu, nhưng bản chép của một lớp sẽ mất các hàm của lớp đó |
| Go | Gán một struct là chép mọi trường, nhưng slice và map bên trong vẫn chung dữ liệu. Dùng `slices.Clone` cho phần cần riêng |
| Rust | `#[derive(Clone)]` viết hộ hàm chép: `Vec` thành bản riêng, `Rc` thì dùng chung. Kiểu dữ liệu đã nói sẵn ý định |

@code python/main.py#don Python: chép sâu rồi thay hai trường

@code python/main.py#mon Python: món trong thực đơn từ chối bị chép

@code rust/main.rs#dong Rust: kiểu dữ liệu quyết định thứ nào chép, thứ nào chung

Nói thêm về chữ "prototype" trong JavaScript. Ở đó nó là tên của một thứ khác: mỗi đối tượng có một liên kết tới đối tượng cha, và khi không tìm thấy thuộc tính thì hỏi lên cha. Đó là **hỏi nhờ**, không phải chép. Tên giống nhau, nhưng chép một đơn hàng thì không dùng tới cơ chế ấy.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Đối tượng mới chỉ khác một đối tượng có sẵn vài chỗ.
- Bạn cầm một hợp đồng như `Line` và cần thêm một bản y như vậy, mà không biết lớp cụ thể.
- Dựng từ đầu rất tốn: phải đọc file, gọi mạng, tính toán lâu.

Đừng dùng khi:

- Đối tượng không đổi được. Cứ dùng chung, chép làm gì.
- Đối tượng đang giữ kết nối, file mở hay khóa. Chép những thứ đó không có nghĩa rõ ràng.
- Chép chỉ để lấy hai ba giá trị. Truyền thẳng chúng vào constructor cho dễ đọc.

Cái giá phải trả: hàm `copy()` phải đi theo lớp suốt đời. Ai đó thêm một danh sách mới vào `DishLine` mà quên sửa constructor sao chép thì lỗi ở đầu chương quay lại, và trình biên dịch có thể im lặng. Nên viết sẵn một bài kiểm thử: chép, sửa bản chép, rồi so bản gốc với lúc đầu.

## Gặp ngoài đời

| Ở đâu | Cái gì được chép |
|---|---|
| [`Object.Instantiate` của Unity](https://docs.unity3d.com/ScriptReference/Object.Instantiate.html) | Chép một đối tượng có sẵn, thường là một prefab, để tạo hàng loạt vật thể trong game |
| [`fork()` trên Linux](https://man7.org/linux/man-pages/man2/fork.2.html) | Tạo tiến trình mới bằng cách nhân đôi tiến trình đang gọi. Trang nhớ chỉ thật sự được chép khi có bên ghi vào |
| [`structuredClone` trong trình duyệt](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone) | Chép sâu một giá trị, kể cả khi nó có tham chiếu vòng. Gặp thứ không chép được thì báo lỗi |
| [`ArrayList.clone()` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#clone()) | Tài liệu ghi rõ là chép nông: danh sách mới, nhưng phần tử vẫn là của chung |

## Họ hàng và chỗ hay nhầm

- **[[12|Builder]]** dựng từ con số không, từng phần một. Prototype bắt đầu từ một đối tượng đã đủ phần.
- **[[10|Factory Method]]** cũng tạo đối tượng mà nơi gọi không biết lớp cụ thể, nhưng qua lớp con của bên tạo. Prototype chỉ cần cầm một đối tượng mẫu trong tay.
- **[[25|Memento]]** cũng chép trạng thái, nhưng để **quay về** quá khứ của cùng một đối tượng. Prototype chép để có một đối tượng **khác** sống song song.
- **[[24|Flyweight]]** đi hướng ngược lại: cố dùng chung thay vì chép. Hai mẫu gặp nhau ở câu hỏi "thứ này có sửa được không".

Câu giúp phân biệt: bản chép sinh ra để sống cuộc đời riêng hay để cất đi phòng khi cần? Sống riêng là Prototype, cất đi là Memento.

[[02|Nguyên lý]] nằm phía sau: viết theo hợp đồng, không theo lớp cụ thể. `Order` chỉ biết `Line` có hàm `copy()`, nên thêm loại dòng mới thì `reorder` không phải sửa.

## Gấp sách lại vẫn phải nhớ

1. Chép nông là chép địa chỉ. Hai bên vẫn sửa chung một thứ.
2. Sửa được thì chép riêng, không sửa được thì dùng chung.
3. Số đơn, trạng thái là danh tính của bản gốc, đừng chép theo.
4. Để đối tượng tự chép mình, nơi gọi khỏi phải hỏi loại.
5. Trong Java, dùng constructor sao chép thay cho `clone()`.

## Tự hỏi, tự trả lời

? Nếu mọi thứ đều không đổi được thì có cần chép sâu không?
Không. Nếu `DishLine` không sửa được, "tăng lên 5 phần" sẽ tạo ra một dòng mới, còn dòng cũ vẫn nguyên trong đơn cũ. Hai đơn cùng trỏ tới những dòng không đổi thì vô hại. Đó là lý do nhiều người chọn kiểu dữ liệu không đổi ngay từ đầu.

? Khách đặt lại một đơn từ năm ngoái, giá bún bò đã tăng thì sao?
Chương trình ở đây giữ nguyên giá cũ, vì đơn mới trỏ tới đúng đối tượng món cũ. Ứng dụng thật nên tra lại thực đơn hiện tại khi đặt lại, và báo cho khách biết món nào đổi giá hoặc đã hết. Giá thuộc về thời điểm đặt, nên cũng nằm trong nhóm "đừng chép theo".

? Chép bằng cách đổi ra JSON rồi đọc lại có được không?
Được với dữ liệu đơn giản, nhưng JSON không giữ được mọi thứ. Trong JavaScript, `Date` biến thành chuỗi, thuộc tính `undefined` biến mất, và đối tượng có tham chiếu vòng thì báo lỗi. `structuredClone` xử lý được cả ba trường hợp này.

? Có thể có một kho nguyên mẫu không?
Có. Món Tới có thể giữ sẵn vài đơn mẫu như "tiệc 10 người", đặt trong một bảng tra theo tên, ai chọn thì chép ra một bản. Thêm mẫu mới chỉ là thêm một dòng dữ liệu, không phải viết lớp mới.
