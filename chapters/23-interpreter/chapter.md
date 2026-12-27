---
part: 5
title: Interpreter
vi: Bộ thông dịch
gof: Hành vi
hf: 14
one: Biến một câu viết theo ngữ pháp nhỏ thành **cây đối tượng**, mỗi mẩu câu là một đối tượng biết tự tính ra kết quả.
search: The Interpreter pattern explained in Vietnamese through promotion rules written as short sentences, with a tiny parser, diagrams and code in six languages.
---

## Chuyện ở Món Tới

Nhân viên tiếp thị của Món Tới nghĩ ra chương trình khuyến mãi mỗi tuần. Tuần này: đơn từ 200.000đ ở Quận 1 thì được giảm. Tuần sau: khách hạng vàng, hoặc đơn từ 150.000đ. Tuần sau nữa thì chưa ai biết.

Các điều kiện luôn xoay quanh vài thứ quen thuộc: tổng tiền, số km, khu vực, hạng khách. Chỉ có cách **ghép** chúng là đổi liên tục.

Vậy mà lần nào họ cũng phải nhờ lập trình viên sửa code, chờ kiểm thử, chờ phát hành. Có lần, khuyến mãi bữa trưa lên được app thì đã ba giờ chiều.

## Cách viết đầu tiên và chỗ nó gãy

Trang quản trị có một ô để ghi điều kiện của từng chương trình. Nhưng ô đó chỉ để người đọc. Luật thật nằm trong code.

@code java/Before.java#luat Luật nằm trong code

Hôm qua, nhân viên tiếp thị hạ mức từ 200.000đ xuống 150.000đ. Họ sửa câu trên trang quản trị, bấm lưu, và tin rằng mọi thứ đã xong.

@out before.txt

Đơn 180.000đ ở Q1 thỏa đúng câu đang ghi trên màn hình, nhưng khách không được giảm. Hai nơi cùng nói về một luật, và chúng nói khác nhau.

| Chỗ yếu | Hậu quả |
|---|---|
| Luật bị viết hai lần, một cho người, một cho máy | Sửa một nơi thì nơi kia sai |
| Mỗi thay đổi là một lần phát hành | Việc của mười giây thành việc của vài ngày |
| Chương trình mới rơi vào `default` | Khách không được giảm mà không ai thấy lỗi |

Thêm vài ô nhập liệu như "tổng tối thiểu" và "khu vực" thì sao? Cách đó tốt, và với nhiều ứng dụng là **đủ**. Nó chỉ hết đường khi người ta cần ghép tự do: *hạng vàng, hoặc đơn lớn và ở Q1*.

## Ý tưởng

Câu trên màn hình đã rất rõ ràng rồi. Vậy hãy cho máy hiểu chính câu đó, để chỉ còn **một** nơi ghi luật.

Muốn vậy, ta coi mỗi mẩu câu là một đối tượng. `tổng >= 150000` là một đối tượng, `khu = Q1` là một đối tượng. Chữ `và` cũng là một đối tượng, nó giữ hai mẩu ở hai bên. Mọi đối tượng đều trả lời một câu hỏi: *đơn này có thỏa không?*

Ghép lại, cả câu thành một cái cây. Hỏi đối tượng trên cùng, nó hỏi xuống dưới, rồi gộp câu trả lời. Thêm một phần nữa là bộ đọc câu (parser), có nhiệm vụ đổi chữ thành cây.

> Đừng viết code cho từng luật. Hãy viết code cho từng **mẩu** của luật, rồi để người khác ghép.

## Hình dáng của mẫu

```class
title Mỗi mẩu câu là một lớp, và mẩu ghép lại chứa các mẩu khác
Rule @2,1 <<interface>> { matches(order) }
AtLeast @1,2 { read; min; matches(order) }
Is @2,2 { read; text; matches(order) }
And @3,2 { left; right; matches(order) }
Or @4,2 { left; right; matches(order) }
AtLeast ..|> Rule
Is ..|> Rule
And ..|> Rule
Or ..|> Rule
And o-> Rule : hai bên
```

`Or` cũng giữ hai `Rule` như `And`.

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Abstract expression (hợp đồng của mẩu câu) | `Rule` | Một câu hỏi: đơn này có thỏa không |
| Terminal expression (mẩu nhỏ nhất) | `AtLeast`, `Is` | Nhìn vào đơn và trả lời ngay |
| Nonterminal expression (mẩu ghép) | `And`, `Or` | Hỏi hai bên rồi gộp lại |
| Context (dữ liệu để tính) | `Order` | Cho biết tổng, km, khu, hạng |

Mẫu gốc chỉ nói về cái cây này. Nó **không** nói cách đổi chữ thành cây. Trong thực tế bạn luôn cần cả hai, nên chương này viết luôn một bộ đọc nhỏ.

```seq
title Hỏi câu: tổng >= 150000 và khu = Q1, với đơn A
actors Ứng dụng, Parser, And, AtLeast, Is
Ứng dụng -> Parser: parse(câu)
note Parser: đọc một lần, tạo ra cây
Parser --> Ứng dụng: And
Ứng dụng -> And: matches(đơn A)
And -> AtLeast: matches(đơn A)
AtLeast --> And: đúng, 180000 đủ mức
And -> Is: matches(đơn A)
Is --> And: đúng, khu là Q1
And --> Ứng dụng: đúng
```

## Viết thành code

**Bước 1.** Mỗi mẩu câu là một lớp nhỏ. Hai lá chỉ khác nhau ở chỗ so số hay so chữ.

@code java/Main.java#luat

**Bước 2.** Viết ngữ pháp ra giấy trước, rồi mới viết bộ đọc. Ngữ pháp ở đây có ba dòng, và mỗi dòng thành một hàm.

@code java/Main.java#doc-cau

Hãy để ý `rule()` gọi `group()`, và `group()` gọi `condition()`. Vì "và" được đọc ở tầng sâu hơn, nó dính chặt hơn "hoặc", giống như nhân được tính trước cộng. Dấu ngoặc cho phép quay lại tầng trên cùng.

Hai bảng `NUMBERS` và `TEXTS` là danh sách những gì người viết luật được chạm tới. Ngoài bốn trường đó ra, câu luật không thể nhìn thấy gì khác trong hệ thống.

**Bước 3.** Đọc câu một lần, rồi dùng cây cho mọi đơn. Đơn A là đơn 180.000đ ở Q1 của khách hạng thường. Đơn B là đơn 120.000đ ở Q3 của khách hạng vàng.

@code java/Main.java#dung

@out expected.txt

Câu đầu tiên giờ làm đúng điều nó ghi: đơn A được giảm. Câu thứ hai và thứ ba dùng cùng các mẩu, chỉ khác dấu ngoặc, và đơn B đổi kết quả. Không có dấu ngoặc thì hạng vàng là đủ. Có dấu ngoặc thì còn phải ở Q1.

Câu cuối có trường lạ, và nó bị từ chối **lúc đọc**. Trong ứng dụng thật, hãy đọc thử ngay khi nhân viên bấm lưu. Khi đó người gõ sai thấy lỗi, chứ không phải khách đang thanh toán.

## Sang ngôn ngữ khác

Phần đọc câu gần như giống nhau ở mọi nơi. Phần cây thì mỗi ngôn ngữ có cách biểu diễn hợp với mình.

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Gần giống Java. Với luật do lập trình viên viết, C# còn có sẵn `Expression<Func<...>>`: lambda được giữ lại thành cây |
| Python | Bốn dataclass. Giữ **tên trường** thay vì giữ hàm, nên in cây ra là đọc được |
| TypeScript | Cây là dữ liệu thuần, chuyển thành JSON được. Một hàm `matches` duy nhất đi trên cây |
| Go | Mỗi mẩu là một **hàm**. `and(left, right)` trả về một hàm mới, không cần lớp nào |
| Rust | `enum` với `Box` cho hai nhánh con. Bộ đọc trả về `Result`, và dấu `?` chuyển lỗi lên trên |

@code go/main.go#luat Go: cây luật là những hàm lồng nhau

Dùng hàm thì gọn nhất, nhưng hàm chỉ biết chạy. Bạn không hỏi được "luật này gồm những gì" để giải thích cho khách vì sao họ chưa được giảm. Cần đọc lại, in ra hay lưu cây thì hãy giữ cây dưới dạng dữ liệu, như bản TypeScript.

@code typescript/main.ts#luat TypeScript: cây luật là dữ liệu

## Khi nào dùng, khi nào đừng

Trong 23 mẫu, đây là một trong những mẫu ít khi phải tự viết nhất. Phần lớn dự án **không nên** viết. Hãy đi từ trên xuống và dừng ở bậc đầu tiên đáp ứng được:

1. Vài ô nhập liệu cố định, như "tổng tối thiểu" và "khu vực".
2. Một thư viện biểu thức có sẵn, như CEL. Nó đã có ngữ pháp, kiểm tra kiểu, giới hạn chi phí và thông báo lỗi tử tế.
3. Tự viết, khi ngữ pháp thật nhỏ và bạn muốn từ ngữ của riêng nghiệp vụ mình, như câu tiếng Việt ở đây.

Nên tự viết khi:

- Ngữ pháp chỉ có vài dòng, và bạn đủ kỷ luật để giữ nó nhỏ.
- Người viết luật không phải lập trình viên, và luật đổi nhanh hơn nhịp phát hành.

Đừng tự viết khi:

- Bắt đầu có người đòi biến, vòng lặp, hàm tự định nghĩa. Lúc đó bạn đang làm ra một ngôn ngữ lập trình, kèm cả việc gỡ lỗi và viết tài liệu cho nó.
- Luật do lập trình viên viết và đổi vài tháng một lần. Một hàm `if` có kiểm thử là tốt nhất.

### Không bao giờ dùng eval

Có một lối tắt trông rất hấp dẫn: đổi câu thành code Python hay JavaScript rồi gọi `eval()`. **Đừng làm vậy** với chữ do người dùng nhập, kể cả người dùng nội bộ. `eval` chạy mọi thứ nó nhận được, nên ô nhập luật trở thành ô chạy lệnh trên máy chủ của bạn. Lọc bớt từ khóa cũng không cứu được, vì luôn có cách viết lách qua.

Bộ đọc trong chương này an toàn vì một lý do đơn giản: nó chỉ biết tạo ra bốn loại đối tượng. Dù vậy, vẫn nên giới hạn độ dài của câu. Bộ đọc gọi đệ quy ở mỗi dấu ngoặc mở, nên một câu có hàng chục nghìn dấu ngoặc có thể làm tràn ngăn xếp.

## Gặp ngoài đời

| Ở đâu | Câu nhỏ dùng để làm gì |
|---|---|
| [CEL trong Kubernetes](https://kubernetes.io/docs/reference/using-api/cel/) | Viết luật kiểm tra dữ liệu và chính sách, được tính ngay trong API server |
| [Biểu thức của GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions) | Quyết định một bước có chạy hay không, ghép bằng `&&`, `\|\|` và dấu ngoặc |
| [Spring Expression Language](https://docs.spring.io/spring-framework/reference/core/expressions.html) | Đọc và thay đổi các đối tượng lúc chạy. Nó mạnh tới mức gọi được cả phương thức, nên đừng đưa chữ của người lạ vào |

Ba công cụ này đều đọc một câu rồi tính ra kết quả. Bên trong chúng phức tạp hơn nhiều so với bốn lớp của ta, và đó cũng là lý do nên dùng lại hơn là viết lại.

## Họ hàng và chỗ hay nhầm

- **[[20|Composite]]** có đúng hình dạng này. Interpreter **là** một Composite mà mỗi nút mang một ý nghĩa trong ngữ pháp, và câu hỏi chung là "tính ra kết quả gì".
- **[[22|Visitor]]** hợp khi cây có thêm nhiều việc: tính kết quả, dịch ra lời giải thích, đổi thành câu SQL. Khi đó mỗi việc là một khách, thay vì nhồi thêm hàm vào từng nút.
- **[[03|Strategy]]** cũng cho đổi cách quyết định lúc chạy. Nhưng mỗi chiến lược do lập trình viên viết sẵn. Interpreter để người khác **ghép ra** cách mới mà không cần code.
- **[[09|Chain of Responsibility]]** cho đơn đi qua lần lượt từng bước kiểm tra, bước nào cũng có thể dừng. Nó gần với một chuỗi toàn chữ "và", không có "hoặc" hay dấu ngoặc.

[[02|Nguyên lý]] thấy rõ nhất là tách phần thay đổi ra khỏi phần đứng yên. Cách ghép luật thay đổi nên đi ra ngoài thành dữ liệu. Các mẩu luật đứng yên nên ở lại trong code.

## Gấp sách lại vẫn phải nhớ

1. Mỗi mẩu câu là một đối tượng, cả câu là một cây.
2. Lá trả lời ngay, nút ghép hỏi hai bên rồi gộp.
3. Đọc câu một lần, dùng cây nhiều lần. Báo lỗi lúc lưu, không phải lúc khách trả tiền.
4. Thử ô nhập liệu và thư viện có sẵn trước khi tự viết.
5. Không bao giờ `eval()` chữ của người dùng.

## Tự hỏi, tự trả lời

? Muốn thêm chữ "không", như "không khu = Q1", thì sửa những đâu?
Thêm một lớp `Not` giữ một `Rule` và trả lời ngược lại. Rồi thêm một dòng vào ngữ pháp, tức là thêm một nhánh ở đầu hàm `condition()`. Các lớp cũ không đổi.

? Tên khu có dấu cách, như "Gò Vấp", thì bộ đọc này có hiểu không?
Không. Nó tách chữ theo khoảng trắng nên "Vấp" bị coi là thừa. Có thể dùng mã khu như Q1, hoặc dạy bộ đọc hiểu chữ nằm trong dấu ngoặc kép. Đây là ví dụ cho thấy một ngữ pháp nhỏ luôn có xu hướng lớn dần.

? Nên lưu câu chữ hay lưu cây vào cơ sở dữ liệu?
Lưu câu chữ thì người đọc hiểu ngay và sửa được, nhưng đổi ngữ pháp là phải lo cho các câu cũ. Lưu cây dạng JSON thì máy dễ dùng, và hợp khi luật được tạo bằng giao diện kéo thả. Nhiều nơi lưu câu chữ, rồi giữ cây trong bộ nhớ đệm.

? Đơn nào cũng đọc lại câu từ đầu thì có chậm không?
Đọc câu tốn hơn tính nhiều, vì phải tách chữ và tạo đối tượng. Với một câu ngắn thì vẫn rất nhanh, nhưng làm lại việc thừa cho từng đơn thì không có lý do gì. Cây ở đây không bao giờ thay đổi, nên cứ giữ lại và dùng chung.
