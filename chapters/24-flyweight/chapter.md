---
part: 5
title: Flyweight
vi: Đối tượng dùng chung
gof: Cấu trúc
hf: 14
one: Hàng nghìn đối tượng giống nhau phần lớn thì tách **phần giống** ra, chỉ giữ một bản, và để tất cả dùng chung.
search: The Flyweight pattern explained in Vietnamese through ten thousand restaurant pins on a map, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Trên bản đồ của Món Tới, mỗi quán là một chiếc ghim. Quán cơm có biểu tượng bát cơm, quán phở có tô phở. Tất cả chỉ có bốn loại: cơm, phở, bánh mì, chay.

Ban đầu khách chỉ xem được một quận, chừng 50 quán. Rồi khách xin thu nhỏ bản đồ để thấy cả thành phố, và số ghim nhảy lên **mười nghìn**.

Mười nghìn cái tên, mười nghìn vị trí thì đành chịu, quán nào cũng khác. Nhưng hình tô phở của quán này giống hệt hình tô phở của quán kia.

## Cách viết đầu tiên và chỗ nó gãy

Khi viết cho 50 quán, để mỗi ghim tự tạo biểu tượng của mình là cách dễ hiểu nhất.

@code java/Before.java#ghim

Code này không sai. Nó chỉ chưa từng gặp mười nghìn quán.

@code java/Before.java#ban-do Cùng một code, hai cỡ bản đồ

@out before.txt

Mười nghìn biểu tượng cho bốn loại hình. Mỗi điểm màu là một `int` 4 byte, nên 10.240.000 điểm chiếm khoảng 41 MB, mà gần như toàn bộ là bản chép của nhau. Trên một chiếc điện thoại cũ, đó là lúc ứng dụng giật rồi bị hệ thống đóng lại.

| Chỗ yếu | Hậu quả |
|---|---|
| Thứ giống nhau được chép cho từng ghim | Bộ nhớ tăng theo số quán, không theo số loại |
| Mỗi ghim phải tạo hoặc tải hình của mình | Mở bản đồ chậm, dù hình đã tải trước đó |
| Hình và vị trí nằm lẫn trong cùng một đối tượng | Không ai nhận ra phần nào thật sự khác nhau |

Giảm bớt ghim cũng là một lời giải, và nhiều bản đồ có gom các ghim gần nhau thành một cụm. Nhưng ngay cả khi đã gom, giữ mười nghìn bản của bốn hình vẫn là phí.

## Ý tưởng

Chia dữ liệu của một ghim thành hai phần.

- **Phần chung**: tên loại, hình vẽ. Ghim cùng loại thì giống hệt nhau. GoF gọi là intrinsic state, trạng thái bên trong.
- **Phần riêng**: tên quán, vị trí, đang được chạm hay không. Mỗi ghim một khác. GoF gọi là extrinsic state, trạng thái bên ngoài.

Phần chung chỉ cần một bản cho mỗi loại, mọi ghim trỏ tới. Phần riêng ở lại với ghim. Khi cần vẽ, ghim đưa phần riêng của mình cho biểu tượng: "vẽ giúp tôi ở chỗ này".

Điều kiện đi kèm rất chặt: phần chung **không được đổi**. Mười nghìn quán, chia cho bốn loại, là 2.500 ghim cùng cầm một hình phở. Khách chạm vào một quán mà ta tô đậm hình đó thì 2.500 quán cùng đậm.

> Thứ gì khác nhau thì giữ riêng. Thứ gì giống nhau thì dùng chung, và khóa lại không cho sửa.

## Hình dáng của mẫu

```class
title Mười nghìn Pin cùng trỏ tới bốn Icon, và chỉ IconShelf được tạo Icon
Pin @1,1 { name; x; y; draw(selected) }
Icon @2,1 { kind; dots; drawAt(x, y, selected) }
IconShelf @3,1 { icons; get(kind): Icon }
Pin o-> Icon : dùng chung
IconShelf o-> Icon : mỗi loại một
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Flyweight (phần dùng chung) | `Icon` | Giữ thứ giống nhau, không cho sửa, nhận phần riêng qua tham số |
| Flyweight factory (nơi cấp phát) | `IconShelf` | Có rồi thì đưa lại cái cũ, chưa có mới tạo |
| Context (phần riêng) | `Pin` | Giữ tên, vị trí, và một địa chỉ trỏ tới phần chung |

```seq
title Ghim thứ hai cùng loại không tạo thêm hình nào
actors Ứng dụng, IconShelf, Icon, Pin
Ứng dụng -> IconShelf: get("Phở") cho quán 1
IconShelf -> Icon: chưa có, tạo mới
IconShelf --> Ứng dụng: hình phở
Ứng dụng -> IconShelf: get("Phở") cho quán 5
IconShelf --> Ứng dụng: vẫn hình phở đó
== lúc vẽ, phần riêng mới được đưa vào ==
Ứng dụng -> Pin: draw(đang chạm)
Pin -> Icon: drawAt(5, 10, đang chạm)
Icon --> Pin: phở tại (5, 10), viền đậm
```

## Viết thành code

**Bước 1.** Tách `Icon` ra. Mọi thuộc tính đều `private final`, và không có hàm nào đưa mảng `dots` ra ngoài. `final` chỉ giữ cho biến không trỏ sang mảng khác, còn các ô trong mảng thì ai cầm được mảng cũng sửa được.

@code java/Main.java#bieu-tuong

Viền đậm không nằm trong `Icon`. Nó là tham số của `drawAt`, vì "đang được chạm" là chuyện của một ghim.

**Bước 2.** Một nơi duy nhất tạo biểu tượng. Nếu ai cũng `new Icon` được thì không còn gì bảo đảm là dùng chung.

@code java/Main.java#ke

**Bước 3.** Ghim chỉ còn phần riêng và một địa chỉ.

@code java/Main.java#ghim

**Bước 4.** Tạo đủ mười nghìn ghim, rồi vẽ thử ba quán phở, trong đó quán 5 đang được chạm.

@code java/Main.java#dung

@out expected.txt

Vẫn 10.000 ghim, nhưng chỉ còn 4 biểu tượng. Số điểm màu từ 10.240.000 xuống 4.096. Quán 5 có viền đậm mà quán 1 và quán 9 không bị lây, dù cả ba cầm cùng một hình.

Thêm mười nghìn quán nữa thì số điểm màu vẫn là 4.096. Từ giờ nó tăng theo số **loại**, không theo số quán.

## Sang ngôn ngữ khác

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | `Pin` là `struct`, nên mười nghìn ghim nằm liền nhau trong một mảng, đỡ thêm phần chi phí của từng đối tượng |
| Python | `@cache` biến một hàm thường thành nơi cấp phát. `slots=True` giúp mỗi ghim khỏi mang theo một `dict` |
| TypeScript | Một `Map` ở cấp module là đủ. Thuộc tính có dấu `#` giấu hẳn mảng điểm màu |
| Go | Phải giữ **con trỏ** `*Icon`. Gán một struct là chép cả struct, kể cả mảng bên trong |
| Rust | `Rc<Icon>` nói thẳng là có nhiều chủ sở hữu, và mặc định chỉ cho đọc. Nhiều luồng thì đổi sang `Arc` |

@code python/main.py#chung Python: nơi cấp phát chỉ là một hàm có @cache

@code go/main.go#ghim Go: thiếu một dấu sao là mất hết tác dụng

## Khi nào dùng, khi nào đừng

Nên dùng khi có **đủ cả ba** điều:

- Số đối tượng rất lớn, và bạn đã **đo** thấy chúng chiếm nhiều bộ nhớ.
- Phần nặng nhất trong mỗi đối tượng lại giống nhau, và chỉ có ít loại.
- Phần giống nhau đó không cần thay đổi sau khi tạo.

Đừng dùng khi:

- Chỉ có vài trăm đối tượng nhỏ. Tiết kiệm được vài chục KB mà code khó đọc hơn.
- Gần như mỗi đối tượng một kiểu. Kho dùng chung sẽ phình to bằng chính số đối tượng.

Hãy đo trước. Mở công cụ xem bộ nhớ của ngôn ngữ bạn dùng, tìm xem loại đối tượng nào chiếm nhiều nhất. Rất hay gặp cảnh thứ ta nghĩ là nặng thì không nặng.

Cái giá phải trả: dữ liệu của một ghim giờ nằm ở hai nơi, và người vẽ phải nhớ đưa phần riêng vào. Kho dùng chung cũng giữ mọi thứ nó từng tạo. Bốn loại thì không sao, nhưng nếu tên loại đến từ người dùng thì kho sẽ lớn mãi, và bạn vừa đổi một vấn đề bộ nhớ lấy một vấn đề khác.

## Gặp ngoài đời

| Ở đâu | Cái gì được dùng chung |
|---|---|
| [`Integer.valueOf` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#valueOf(int)) | Các số từ -128 tới 127 luôn được lấy từ kho có sẵn thay vì tạo mới |
| [`String.intern` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#intern()) | Trả về một bản duy nhất cho mỗi nội dung chuỗi, lấy từ một kho chung |
| [`sys.intern` của Python](https://docs.python.org/3/library/sys.html#sys.intern) | Cũng là kho chuỗi. Tên biến, tên hàm trong chương trình thường được đưa vào đó tự động |
| [Gói `unique` của Go](https://pkg.go.dev/unique) | Gom các giá trị bằng nhau về một bản, rồi trả về một handle để so sánh |
| [`sharedMaterial` của Unity](https://docs.unity3d.com/ScriptReference/Renderer-sharedMaterial.html) | Nhiều vật thể dùng chung một chất liệu. Tài liệu cảnh báo: sửa nó là mọi vật thể đang dùng đều đổi theo |

Vì kho số nguyên ấy mà trong Java, so hai `Integer` bằng `==` có thể đúng với 127 nhưng lại sai với 128. `==` hỏi "có phải cùng một đối tượng không", nên hãy dùng `equals` để so giá trị.

## Họ hàng và chỗ hay nhầm

- **[[14|Singleton]]** giữ một đối tượng cho cả lớp, vì có hai là sai. Flyweight giữ mỗi loại một đối tượng, vì có nhiều là phí.
- **[[13|Prototype]]** trả lời "chép ra cho riêng", Flyweight trả lời "đừng chép". Cả hai cùng dựa vào câu hỏi thứ đó có đổi được không.
- **[[10|Factory Method]]** luôn có thể trả về đối tượng mới. Nơi cấp phát của Flyweight thì cố trả lại đối tượng cũ.
- **[[20|Composite]]** hay đi cùng: một cây rất lớn có thể dùng chung các lá giống nhau. Khi đó lá không giữ được địa chỉ của nút cha, vì nó có nhiều cha.
- **[[05|State]]** và **[[03|Strategy]]**: những đối tượng trạng thái hay cách tính không giữ dữ liệu riêng cũng dùng chung được, theo đúng ý này.

Hai thứ nữa trông giống mà không phải. **Cache** giữ kết quả để khỏi làm lại, và xóa bớt lúc nào cũng được. **Object pool** cho mượn từng đối tượng một: mỗi lúc chỉ một người dùng, dùng xong thì trả. Đối tượng của Flyweight được nhiều nơi dùng **cùng một lúc**.

[[02|Nguyên lý]] nằm phía sau: tách phần thay đổi ra khỏi phần đứng yên. Ở các chương trước ta tách để dễ sửa code, ở đây ta tách để đỡ tốn bộ nhớ.

## Gấp sách lại vẫn phải nhớ

1. Chia đối tượng thành phần chung và phần riêng.
2. Phần chung mỗi loại một bản, và không ai sửa được.
3. Phần riêng đưa vào qua tham số lúc cần.
4. Chỉ một nơi được tạo phần chung.
5. Đo trước, vì mẫu này chỉ đáng dùng khi số lượng thật sự lớn.

## Tự hỏi, tự trả lời

? Quán trả tiền quảng cáo muốn có biểu tượng màu vàng thì làm sao?
Nếu chỉ có hai màu thì màu là một phần của loại: kho sẽ có "Phở thường" và "Phở vàng", tối đa tám biểu tượng. Nếu mỗi quán một màu tùy chọn thì màu là phần riêng, và phải đưa vào lúc vẽ như viền đậm.

? Nhiều luồng cùng gọi IconShelf.get thì có an toàn không?
Bản ở đây thì không, vì `HashMap` không chịu được nhiều luồng cùng ghi. Trong Java, đổi sang `ConcurrentHashMap` là đủ, `computeIfAbsent` của nó chỉ tạo một lần cho mỗi khóa. Bản thân `Icon` thì an toàn sẵn, vì không ai sửa được nó.

? Cả mười nghìn ghim vẫn còn đó, có bỏ bớt được không?
Được, nếu đo thấy cần. Có thể chỉ tạo ghim cho phần bản đồ đang hiện, hoặc giữ vị trí trong một mảng số thay vì mười nghìn đối tượng. Đó là những cách khác, dùng kèm được, không phải Flyweight.

? Làm sao biết một thuộc tính là phần chung hay phần riêng?
Hãy thử đổi nó ở một ghim và hỏi: các ghim cùng loại có phải đổi theo không? Tên quán thì không, vậy là phần riêng. Hình tô phở thì có, vậy là phần chung.
