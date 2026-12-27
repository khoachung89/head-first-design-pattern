---
part: 5
title: Visitor
vi: Khách ghé thăm
gof: Hành vi
hf: 14
one: Gom **một việc** làm trên nhiều loại đối tượng vào một lớp riêng. Thêm việc mới thì thêm lớp mới, các loại đối tượng đứng yên.
search: The Visitor pattern explained in Vietnamese through tax and kitchen labels for order lines, with double dispatch, pattern matching, diagrams and code in six languages.
---

## Chuyện ở Món Tới

Một đơn của Món Tới gồm nhiều dòng, và mỗi dòng thuộc một loại. Có món ăn, có đồ uống. Tháng này có thêm **combo**: vài món gộp lại bán chung.

Các loại dòng thì ít đổi. Còn việc phải làm với chúng thì cứ dài ra. Kế toán cần tính thuế. Bếp cần nhãn dán để biết ai nấu gì. Kho cần đếm số phần. Tuần sau thế nào cũng có người xin thêm bản dịch thực đơn hay bảng tính calo.

Mỗi việc lại cư xử khác nhau theo từng loại dòng. Trong chương này ta giả định món ăn chịu thuế 8%, đồ uống 10%, cho dễ tính. Đó không phải là lời khuyên về thuế.

## Cách viết đầu tiên và chỗ nó gãy

Nơi tính thuế nhận một dòng rồi hỏi: *bạn là loại gì?*

@code java/Before.java#thue Tính thuế bằng một chuỗi instanceof

Đoạn này chạy đúng suốt nhiều tháng. Rồi combo ra mắt.

@code java/Before.java#dong-don Các loại dòng, combo mới thêm ở cuối

@out before.txt

Combo 70.000đ mà thuế bằng 0. Người thêm combo không hề biết trong hệ thống có một lớp `Tax`. Trình biên dịch cũng không nhắc. Dòng `return 0` cuối hàm nuốt mất lỗi, và chỉ tới kỳ báo cáo thuế mới có người phát hiện.

| Chỗ yếu | Hậu quả |
|---|---|
| Chuỗi `instanceof` có nhánh "còn lại" | Loại mới rơi vào đó trong im lặng |
| Mỗi việc là một chuỗi `instanceof` riêng | Thêm một loại thì phải tự nhớ hết những nơi cần sửa |
| Không có danh sách nào ghi đủ các loại | Không ai chắc mình đã xử lý hết chưa |

Cách khác là đặt hàm `tax()` ngay trong `Dish`, `Drink` và `Combo`. Cách này ổn khi chỉ có vài việc. Nhưng rồi `Dish` sẽ chứa cả chuyện thuế, chuyện nhãn bếp, chuyện calo, chuyện dịch thuật. Đổi cách in nhãn mà phải mở lớp món ăn ra sửa thì có gì đó không đúng chỗ.

## Ý tưởng

Lật lại cách gom code. Thay vì mỗi **loại dòng** ôm mọi việc, ta để mỗi **việc** là một lớp, và lớp đó có đúng một hàm cho mỗi loại dòng.

Việc tính thuế là một vị khách. Khách ghé từng dòng của đơn. Gặp món ăn thì làm theo kiểu món ăn, gặp combo thì làm theo kiểu combo. Khách khác ghé vào thì làm việc khác, còn các dòng của đơn vẫn y nguyên.

Danh sách các loại dòng giờ nằm trong một hợp đồng. Thêm loại mới là thêm một hàm vào hợp đồng, và mọi vị khách chưa có hàm đó sẽ **không biên dịch được**. Cái lỗi im lặng ở trên biến thành một lỗi ồn ào, đúng lúc đang viết code.

> Các dòng của đơn chỉ mở cửa một lần. Sau đó ai muốn làm việc gì thì cử khách tới.

## Hình dáng của mẫu

```class
title Bên trái là các loại dòng, bên phải là các việc
Line @1,1 <<interface>> { accept(visitor) }
Visitor @3,1 <<interface>> { visitDish(dish); visitDrink(drink); visitCombo(combo) }
Dish @1,2 { price; accept(visitor) }
Combo @2,2 { parts; accept(visitor) }
Tax @3,2 { một hàm mỗi loại }
KitchenLabel @4,2 { một hàm mỗi loại }
Line --> Visitor : mời vào
Dish ..|> Line
Combo ..|> Line
Tax ..|> Visitor
KitchenLabel ..|> Visitor
```

`Drink` giống hệt `Dish` nên không vẽ.

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Element (thứ được ghé) | `Line`, với `Dish`, `Drink`, `Combo` | Có một hàm `accept`, gọi đúng hàm dành cho mình |
| Visitor (hợp đồng của khách) | `Visitor<R>` | Liệt kê đủ mọi loại, mỗi loại một hàm |
| Concrete visitor (khách cụ thể) | `Tax`, `KitchenLabel` | Mỗi lớp lo đúng một việc, cho đủ mọi loại |

### Vì sao phải đi vòng qua accept?

Đây là chỗ khó nhất của mẫu, nên ta đi chậm. Tự nhiên nhất là đặt ba hàm trùng tên `visit(Dish)`, `visit(Drink)`, `visit(Combo)` rồi gọi `tax.visit(line)`. Java không cho.

Lý do: khi có nhiều hàm trùng tên, Java chọn hàm **lúc biên dịch**, dựa vào kiểu ghi trên biến. Biến `line` ghi kiểu `Line`, mà không có hàm nào nhận `Line`. Lúc chạy thì máy biết đó là `Dish`, nhưng việc chọn đã xong từ trước rồi.

Trong khi đó, gọi hàm **trên một đối tượng** thì được chọn lúc chạy, theo kiểu thật của đối tượng đó. Vậy ta dùng hai lần gọi như thế, mỗi lần trả lời một câu:

1. `line.accept(tax)`: dòng này thật ra là loại gì? Là `Dish`, nên máy chạy `accept` của `Dish`.
2. `v.visitDish(this)`: khách này thật ra làm việc gì? Là `Tax`, nên máy chạy `visitDish` của `Tax`.

Trong `Dish.accept`, từ `this` chắc chắn là một `Dish`, nên không cần hỏi kiểu nữa. Cách chọn hàm dựa vào kiểu thật của **hai** đối tượng như vậy gọi là double dispatch.

```seq
title Tính thuế cho combo: khách đi vào từng phần bên trong
actors Kế toán, Combo, Tax, Dish, Drink
Kế toán -> Combo: accept(tax)
Combo -> Tax: visitCombo(combo này)
Tax -> Dish: accept(tax)
Dish -> Tax: visitDish(phở bò)
Tax --> Dish: 4800
Dish --> Tax: 4800
Tax -> Drink: accept(tax)
Drink -> Tax: visitDrink(trà đá)
Tax --> Drink: 1000
Drink --> Tax: 1000
Tax --> Combo: 5800
Combo --> Kế toán: 5800
```

## Viết thành code

**Bước 1.** Viết hợp đồng của khách. Chữ `R` là kiểu kết quả: thuế trả về số, nhãn trả về chữ.

@code java/Main.java#hop-dong

**Bước 2.** Mỗi loại dòng mở cửa bằng một hàm `accept`. Ba hàm trông gần giống nhau, nhưng không gộp lại được, vì mỗi nơi gọi một hàm khác của khách.

@code java/Main.java#dong-don

**Bước 3.** Mỗi việc là một lớp. Gặp combo, khách tự ghé tiếp vào từng phần bên trong.

@code java/Main.java#viec

**Bước 4.** Cử khách đi.

@code java/Main.java#dung

@out expected.txt

Combo giờ chịu thuế 5.800đ: 4.800đ cho phở bò và 1.000đ cho trà đá. Tổng thuế là 12.800đ thay vì 7.000đ.

### Lối viết mới: sealed và switch

Số phần phải làm được tính bởi lớp `Portions`, và lớp này không phải là khách. Nó dùng cách có trong Java 21.

@code java/Main.java#khop-mau

`Line` khai báo là `sealed`, nghĩa là chỉ `Dish`, `Drink`, `Combo` được phép theo nó. Trình biên dịch biết danh sách đã đủ, nên `switch` không cần `default`. Thêm loại thứ tư mà quên ở đây thì code không biên dịch.

Ta được đúng cái lợi lớn nhất của Visitor, mà không cần `accept`, không cần hợp đồng của khách, không cần double dispatch. Với Java từ bản 21, nếu toàn bộ các loại nằm trong code của bạn, hãy **bắt đầu bằng cách này**.

Lưu ý: đừng thêm `default` cho yên tâm. Có `default` là trình biên dịch hết nhắc, và ta quay về đúng lỗi ban đầu.

## Sang ngôn ngữ khác

Ngôn ngữ nào cho phép khai báo "chỉ có đúng ngần này loại" và kiểm tra giúp là đã đủ, thì thường không cần Visitor.

| Ngôn ngữ | Cách làm ở đây | Thiếu một loại thì ai nhắc |
|---|---|---|
| C# | Visitor cho hai việc đầu, `switch` cho việc thứ ba | Visitor: trình biên dịch. `switch`: không ai, nên nhánh cuối phải ném lỗi |
| Python | `match` với các dataclass | mypy hoặc pyright, nhờ `assert_never`. Nếu không chạy chúng thì lúc chạy mới nổ |
| TypeScript | Union có trường `kind` | `tsc`, nhờ kiểu `never`. Node chỉ gỡ bỏ kiểu, không kiểm tra |
| Go | Type switch | Không ai, nên `default` phải `panic` |
| Rust | `enum` và `match` | Trình biên dịch, và đó là lỗi chứ không chỉ là cảnh báo |

@code rust/main.rs#viec Rust: match thay trọn vai trò của Visitor

@code go/main.go#viec Go: type switch, và tự lo phần báo lỗi

Từ C# 15, đi cùng .NET 11, C# có thêm [kiểu `union`](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/union) để trình biên dịch kiểm tra `switch` đã đủ loại chưa. Code trong sách chạy với .NET 10 nên chưa dùng tới.

## Khi nào dùng, khi nào đừng

Điều cần nhớ nhất về mẫu này là sự đánh đổi sau đây:

| | Thêm một **việc** mới | Thêm một **loại** mới |
|---|---|---|
| Hàm nằm trong từng loại | Khó: sửa mọi loại | Dễ: viết một lớp |
| Visitor, hoặc `switch` trên kiểu khép kín | Dễ: viết một lớp hay một hàm | Khó: sửa mọi việc |

Không cách nào dễ cả hai chiều. Hãy hỏi: trong dự án của bạn, thứ gì thêm thường xuyên hơn?

Nên dùng khi:

- Các loại đã ổn định, còn việc thì tăng đều. Cây cú pháp của trình biên dịch là ví dụ kinh điển.
- Bạn viết thư viện và muốn người khác thêm việc cho các lớp mà họ không sửa được.
- Ngôn ngữ chưa có kiểu khép kín kèm kiểm tra đủ nhánh.

Đừng dùng khi:

- Cứ vài tuần lại có loại mới. Mỗi lần như vậy phải sửa mọi vị khách.
- Chỉ có một hai việc. Hàm nằm ngay trong lớp dễ đọc hơn nhiều.
- Ngôn ngữ đã có `sealed`, `enum` hay union và bạn nắm toàn bộ code.

Cái giá phải trả: người mới đọc rất dễ lạc giữa `accept` và `visit`. Ngoài ra, khách chỉ làm việc được khi các loại chịu để lộ dữ liệu, như `price()` và `parts()` ở đây.

## Gặp ngoài đời

| Ở đâu | Khách làm gì |
|---|---|
| [`ast.NodeVisitor` của Python](https://docs.python.org/3/library/ast.html#ast.NodeVisitor) | Đi qua cây cú pháp. Hàm được chọn **theo tên lớp của nút**, như `visit_Call`, nên các nút không cần `accept` |
| [`ExpressionVisitor` của .NET](https://learn.microsoft.com/en-us/dotnet/api/system.linq.expressions.expressionvisitor) | Đi qua, đọc hoặc viết lại một cây biểu thức |
| [`FileVisitor` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/FileVisitor.html) | `Files.walkFileTree` đi qua cây thư mục, còn bạn quyết định làm gì ở mỗi file |
| [`ast.Walk` của Go](https://pkg.go.dev/go/ast#Walk) | Gọi `Visit` ở từng nút. Chỉ có một hàm, bên trong bạn tự dùng type switch |

## Họ hàng và chỗ hay nhầm

- **[[20|Composite]]** hay đi cùng Visitor. Composite dựng cây, Visitor thêm việc trên cây. `Combo` trong chương này là một Composite nhỏ.
- **[[21|Iterator]]** cũng đi qua nhiều phần tử, nhưng xử lý chúng **như nhau**. Visitor dành cho lúc mỗi loại phải xử lý một kiểu.
- **[[03|Strategy]]** cũng là đối tượng mang việc từ ngoài vào. Strategy có một hàm cho một câu hỏi. Visitor có cả một bộ hàm, mỗi hàm dành cho một loại.
- **[[23|Interpreter]]** đặt việc tính ngay trong từng nút của cây. Khi có thêm nhiều việc khác trên cùng cây đó, người ta chuyển sang Visitor.

Về [[02|nguyên lý]], mẫu này cho thấy "mở để mở rộng, đóng với sửa đổi" luôn có hướng. Visitor mở cho việc mới, và đóng với loại mới.

## Gấp sách lại vẫn phải nhớ

1. Mỗi **việc** một lớp, trong đó mỗi **loại** một hàm.
2. `accept` trả lời "tôi là loại gì", `visit` trả lời "khách làm việc gì".
3. Dễ thêm việc, khó thêm loại.
4. Lợi lớn nhất là trình biên dịch nhắc khi bỏ sót một loại.
5. Có `sealed` với `switch`, hay `enum` với `match`, thì thường không cần mẫu này nữa.

## Tự hỏi, tự trả lời

? Thêm loại "phí hộp" vào đơn thì phải sửa những đâu?
Viết lớp mới, thêm `visitBoxFee` vào `Visitor`, rồi bổ sung hàm đó cho `Tax` và `KitchenLabel`. Trình biên dịch chỉ ra từng chỗ một. So với bản đầu tiên, số chỗ phải sửa không ít đi, nhưng bạn không thể quên chỗ nào.

? Có nên viết sẵn một lớp khách làm mặc định là "không làm gì" để khỏi khai báo đủ hàm?
Tiện khi có hàng chục loại nút mà bạn chỉ quan tâm vài loại, và nhiều thư viện làm vậy. Nhưng nó đưa cái lỗi im lặng quay lại: thêm loại mới thì mọi khách kế thừa lớp mặc định đều lờ đi. Với những việc như thuế, đừng dùng.

? Ai nên quyết định việc đi vào các phần của combo, combo hay khách?
Ở đây là khách, vì mỗi việc có thể đi một kiểu: thuế cộng các phần, còn một việc khác có thể chỉ cần giá cả combo. Nếu mọi việc đều đi như nhau, đặt vòng lặp trong `accept` của combo sẽ đỡ phải viết lại.

? Khách có được giữ dữ liệu riêng không?
Được, và đó là một điểm hay so với một hàm rời. Khách có thể vừa đi vừa gom danh sách món cho bếp. Nhớ tạo khách mới cho mỗi lần đi, nếu không số liệu của đơn trước sẽ lẫn vào đơn sau.
