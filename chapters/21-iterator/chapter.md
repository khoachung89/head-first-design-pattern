---
part: 5
title: Iterator
vi: Bộ duyệt
gof: Hành vi
hf: 9
one: Đi qua từng phần tử của một tập hợp bằng **một cách duy nhất**, dù bên trong là mảng, bảng tra hay dữ liệu tải từng trang.
search: The Iterator pattern explained in Vietnamese by reading orders from an array, a map and a paged API with one loop, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Cuối ngày, Món Tới phải cộng xem hôm nay có bao nhiêu đơn, tổng bao nhiêu tiền. Đơn tới từ ba nơi.

Máy tính bảng ở quầy đưa ra một **mảng**. Đơn đặt trên app nằm trong một **bảng tra theo mã**. Còn đơn của một đối tác giao hàng thì phải hỏi qua mạng, và họ chỉ trả **từng trang**: trang 1 có hai đơn, muốn xem tiếp thì hỏi trang 2.

Người làm báo cáo chỉ cần một việc: *đưa tôi từng đơn một, cho tới khi hết*. Họ không quan tâm đơn được cất kiểu gì.

## Cách viết đầu tiên và chỗ nó gãy

Ba nơi cất khác nhau nên có ba vòng lặp khác nhau.

@code java/Before.java#ba-vong-lap Báo cáo cuối ngày

@out before.txt

Đối tác báo có 5 đơn, ta chỉ đếm được 4. Lỗi nằm ở vòng `while`. Trang cuối cùng có `next()` bằng 0, nên vòng lặp dừng **trước khi** đọc các đơn trong trang đó. Đơn D5 giá 70.000đ biến mất.

Loại lỗi này rất hay gặp và khó thấy, vì với đối tác nào cũng ra một con số trông hợp lý. Sửa một chỗ này thì dễ. Nhưng còn những chỗ khác cũng đọc đơn của đối tác:

| Chỗ yếu | Hậu quả |
|---|---|
| Nơi dùng phải biết dữ liệu được cất thế nào | Đổi từ mảng sang bảng tra là phải sửa mọi vòng lặp |
| Luật "còn trang nữa không" bị chép ở nhiều nơi | Mỗi bản chép là một cơ hội để quên trang cuối |
| Việc đi qua dữ liệu trộn với việc tính toán | Không thể viết một hàm `report` chung cho cả ba nguồn |

Hay là tải hết các trang vào một danh sách rồi mới tính? Với 5 đơn thì được. Với 200.000 đơn thì tốn bộ nhớ, và nếu chỉ cần tìm một đơn ở trang đầu thì ta đã gọi mạng hàng nghìn lần vô ích.

## Ý tưởng

Tách việc **đi qua** dữ liệu ra thành một đối tượng riêng, gọi là bộ duyệt. Bộ duyệt chỉ trả lời hai câu: *còn nữa không?* và *đưa tôi cái tiếp theo*.

Nó nhớ mình đang đứng ở đâu. Với mảng, đó là một con số. Với API từng trang, đó là trang hiện tại, vị trí trong trang, và số của trang kế tiếp. Những chuyện lắt nhắt ấy nằm gọn một chỗ, nơi dùng không phải biết.

Còn một điều đáng giá nữa: bộ duyệt chỉ làm việc **khi được hỏi**. Không ai hỏi tới đơn thứ ba thì trang 2 không bị tải.

> Người đọc nói "tiếp đi". Lật trang thế nào là việc của người giữ sách.

## Hình dáng của mẫu

```class
title Tập hợp đưa ra bộ duyệt, bộ duyệt nhớ vị trí
Iterable @1,1 <<interface>> { iterator() }
Iterator @3,1 <<interface>> { hasNext(); next() }
PartnerOrders @1,2 { iterator() }
PartnerIterator @3,2 { orders; index; nextPage }
Iterable ..> Iterator : tạo ra
PartnerOrders ..|> Iterable
PartnerIterator ..|> Iterator
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Aggregate (tập hợp) | `PartnerOrders`, `List`, `Map.values()` | Mỗi lần được hỏi thì đưa ra một bộ duyệt **mới** |
| Iterator (hợp đồng duyệt) | `Iterator<Order>` có sẵn của Java | Hai câu: còn không, cái tiếp theo đâu |
| Concrete iterator (bộ duyệt cụ thể) | `PartnerIterator` | Nhớ vị trí, tải trang mới khi cần |

Vì sao phải tách làm hai? Vì vị trí là chuyện của **từng lần đọc**, không phải của dữ liệu. Hai người cùng đọc một danh sách thì cần hai cái đánh dấu trang. Nếu chính `PartnerOrders` nhớ vị trí, hai vòng lặp lồng nhau sẽ giành nhau một cái đánh dấu.

```seq
title Tìm đơn từ 200.000đ: trang 3 không bao giờ bị tải
actors Vòng lặp, PartnerIterator, PartnerApi
Vòng lặp -> PartnerIterator: hasNext()
PartnerIterator -> PartnerApi: fetch(1)
PartnerApi --> PartnerIterator: D1, D2
Vòng lặp -> PartnerIterator: next() hai lần
PartnerIterator --> Vòng lặp: D1 rồi D2, đều chưa đủ
Vòng lặp -> PartnerIterator: hasNext()
PartnerIterator -> PartnerApi: fetch(2)
PartnerApi --> PartnerIterator: D3, D4
Vòng lặp -> PartnerIterator: next()
PartnerIterator --> Vòng lặp: D3, 210000đ
note Vòng lặp: đủ rồi, dừng
```

## Viết thành code

**Bước 1.** Java đã có sẵn hai hợp đồng `Iterable` và `Iterator`, ta không phải viết. Việc của ta là cho dữ liệu của đối tác theo hai hợp đồng đó. Trước hết là tập hợp:

@code java/Main.java#tap

**Bước 2.** Viết bộ duyệt. Mọi chuyện lật trang nằm trong `hasNext()`.

@code java/Main.java#bo-duyet

Hai chi tiết nhỏ đáng để ý. Chỗ lật trang dùng `while` chứ không dùng `if`, vì đối tác có thể trả về một trang rỗng ở giữa. Và gọi `hasNext()` hai lần liền không làm mất đơn nào, vì hàm đó chỉ tải thêm khi trang cũ đã đọc hết.

**Bước 3.** Nơi dùng chỉ còn một vòng lặp. Vòng `for` của Java tự gọi `iterator()`, `hasNext()` và `next()` giúp ta.

@code java/Main.java#dung

@out expected.txt

Đủ 5 đơn, 510.000đ, khớp với đối tác. Nhìn các dòng "tải trang": khi cộng tiền, cả ba trang được tải. Khi tìm đơn từ 200.000đ, chương trình dừng ở trang 2 vì đã thấy D3.

Hàm `report` không biết và cũng không cần biết đơn tới từ đâu. Mai có nguồn thứ tư, chỉ cần viết thêm một bộ duyệt.

## Sang ngôn ngữ khác

Mẫu này đã đi vào hầu hết ngôn ngữ. Bạn dùng nó mỗi khi viết `for`, và hiếm khi phải tự viết lớp bộ duyệt như trên. Nhiều ngôn ngữ có `yield`: bạn viết vòng lặp như bình thường, còn máy tự nhớ đang dừng ở đâu.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | `IEnumerable<T>` và `yield return`. Trình biên dịch sinh ra lớp bộ duyệt thay bạn |
| Python | Generator: hàm có `yield` trả về một bộ duyệt. Viết `__iter__` bằng generator là cách gọn nhất |
| TypeScript | Generator `function*` và `Symbol.iterator`. Gọi mạng thật thì dùng `async function*` với `for await` |
| Go | Từ bản 1.23, `for range` nhận một hàm có dạng `func(yield func(T) bool)`. Khi vòng lặp dừng sớm, `yield` trả về `false` |
| Rust | Trait `Iterator` chỉ bắt viết một hàm `next()` trả về `Option`: có thì `Some`, hết thì `None` |

@code python/main.py#bo-duyet Python: yield giữ chỗ giúp, không cần biến index

@code go/main.go#bo-duyet Go: bộ duyệt là một hàm, đẩy từng đơn cho yield

Bản Go đi ngược chiều với bản Java. Ở Java, vòng lặp **kéo** từng đơn ra khỏi bộ duyệt. Ở Go, bộ duyệt **đẩy** từng đơn vào thân vòng lặp. Quên kiểm tra kết quả của `yield` thì chương trình bị panic, vì vòng lặp đã dừng mà hàm vẫn đẩy tiếp.

## Khi nào dùng, khi nào đừng

Nên tự viết bộ duyệt khi:

- Dữ liệu tới từng phần: API từng trang, file lớn đọc từng dòng, kết quả truy vấn.
- Cấu trúc bên trong phức tạp, như cây hay đồ thị, và bạn không muốn nơi dùng phải biết.
- Có nhiều cách đi qua cùng một dữ liệu: từ mới tới cũ, chỉ đơn chưa giao.

Đừng viết khi:

- Dữ liệu đã nằm gọn trong một danh sách. Hãy đưa thẳng danh sách, hoặc một bản chỉ đọc của nó.
- Chỉ cần lọc hay biến đổi. `Stream` của Java, LINQ của C#, `filter` và `map` ở các ngôn ngữ khác đã làm sẵn.

Có ba cái bẫy khi dùng.

**Sửa tập hợp trong lúc đang duyệt.** Bộ duyệt đang nhớ một vị trí, mà bạn lại xê dịch mọi thứ dưới chân nó. Mỗi nơi phản ứng một kiểu:

| Ngôn ngữ | Chuyện gì xảy ra |
|---|---|
| Java | `ArrayList` và `HashMap` cố phát hiện và ném `ConcurrentModificationException`, nhưng không hứa lần nào cũng bắt được. Muốn xóa thì dùng `removeIf` hoặc `Iterator.remove()` |
| C# | Thêm vào `List` hay `Dictionary` khi đang `foreach` thì bị `InvalidOperationException` |
| Python | `dict` đổi kích thước thì báo `RuntimeError`. Còn `list` thì **im lặng** bỏ sót phần tử khi bạn xóa |
| TypeScript | Không báo lỗi. Mảng bị xóa bớt lúc đang `for...of` sẽ bỏ sót phần tử |
| Go | Xóa khỏi `map` khi đang `range` là hợp lệ. Phần tử thêm vào giữa chừng thì có thể gặp hoặc không |
| Rust | Không biên dịch được, vì vòng lặp đang mượn tập hợp đó |

Cách chắc ăn ở mọi ngôn ngữ: gom những thứ cần xóa vào một danh sách riêng, duyệt xong rồi mới xóa.

**Dùng lại một bộ duyệt đã cạn.** Một generator của Python hay một `Stream` của Java chỉ đi được một lượt. Duyệt generator lần hai thì nhận về rỗng, không có lỗi nào. Cần duyệt nhiều lần thì giữ **tập hợp**, đừng giữ bộ duyệt.

**Quên rằng một bước có thể là một lần gọi mạng.** Vòng `for` trông vô hại, nhưng lỗi mạng giờ có thể nổ ra ở giữa vòng lặp, khi bạn đã xử lý xong nửa số đơn.

## Gặp ngoài đời

| Ở đâu | Bộ duyệt làm gì |
|---|---|
| [`Iterable` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html) | Lớp nào theo hợp đồng này thì dùng được trong vòng `for` rút gọn |
| [AWS SDK for Java 2.x](https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/pagination.html) | Đúng câu chuyện của chương này: bạn viết một vòng `for`, thư viện tự gọi thêm để lấy các trang sau |
| [Con trỏ trong PostgreSQL](https://www.postgresql.org/docs/current/plpgsql-cursors.html) | Đọc kết quả truy vấn vài dòng một lần, thay vì đưa hết vào bộ nhớ |
| [Gói `iter` của Go](https://pkg.go.dev/iter) | Định nghĩa `Seq` và nói rõ khi nào bộ duyệt phải dừng sớm |

## Họ hàng và chỗ hay nhầm

- **[[20|Composite]]** là thứ được đi qua, Iterator là cách đi. Duyệt một cây thì bộ duyệt phải nhớ đường quay lại, và generator đệ quy viết việc này gọn nhất.
- **[[22|Visitor]]** cũng đi qua nhiều phần tử, nhưng để làm việc **khác nhau theo từng loại**. Iterator đưa ra từng phần tử và không quan tâm bạn làm gì với nó.
- **[[10|Factory Method]]** nằm ngay trong mẫu này: `iterator()` là một hàm tạo, và mỗi tập hợp tự quyết định tạo ra bộ duyệt nào.
- **[[07|Observer]]** ngược chiều. Với Iterator, người dùng **kéo** dữ liệu khi muốn. Với Observer, nguồn **đẩy** dữ liệu khi có.

[[02|Nguyên lý]] rõ nhất ở đây là mỗi lớp một lý do để thay đổi. Tập hợp lo cất, bộ duyệt lo đi qua. Đổi cách cất thì nơi dùng không hay biết.

## Gấp sách lại vẫn phải nhớ

1. Bộ duyệt trả lời hai câu: còn nữa không, và cái tiếp theo đâu.
2. Vị trí thuộc về **lần đọc**, nên mỗi vòng lặp cần một bộ duyệt riêng.
3. Bộ duyệt có thể lười: chỉ tải khi được hỏi, và dừng sớm thì khỏi tải tiếp.
4. Ngôn ngữ của bạn gần như chắc chắn đã có sẵn. Tìm `yield` trước khi viết lớp.
5. Đừng sửa tập hợp trong lúc đang duyệt nó.

## Tự hỏi, tự trả lời

? Đang đọc tới trang 2 thì đối tác có đơn mới, chuyện gì xảy ra?
Nếu trang được đánh theo số thứ tự và đơn mới chen lên đầu, mọi đơn bị đẩy lùi một chỗ. Đơn cuối trang 1 sẽ hiện lại ở đầu trang 2, và bạn đếm nó hai lần. Vì vậy nhiều API trả về một dấu vị trí, kiểu "các đơn sau đơn D2", thay cho số trang. Bộ duyệt che được chuyện này: đổi cách phân trang thì chỉ sửa một lớp.

? Vì sao Java cần cả `hasNext()` lẫn `next()`, còn Rust chỉ cần `next()`?
Vì `next()` của Java trả về phần tử, không có chỗ để nói "hết rồi". Rust trả về `Option`, nên một câu trả lời nói được cả hai ý. Cách của Rust khó dùng sai hơn, vì không ai quên hỏi "còn không" được.

? `report` nhận `Iterable` hay `Iterator` thì tốt hơn?
Nhận `Iterable`. Người gọi đưa được danh sách, tập hợp hay `PartnerOrders`, và hàm có thể duyệt lại nếu cần. Nhận `Iterator` thì chỉ đi được một lượt, và vòng `for` của Java cũng không nhận nó.

? Muốn vừa đọc trang này vừa tải trước trang sau cho nhanh thì sửa ở đâu?
Chỉ trong `PartnerIterator`. Đó là phần thưởng của việc gom chuyện lật trang về một chỗ: nơi dùng không đổi một dòng nào. Đổi lại, khi dừng sớm bạn có thể đã tải thừa một trang.
