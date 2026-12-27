---
part: 4
title: Decorator
vi: Lớp bọc thêm việc
gof: Cấu trúc
hf: 3
one: Bọc một đối tượng bằng một lớp **cùng hợp đồng** để thêm việc cho nó. Bọc được nhiều lớp, và thứ tự bọc có ý nghĩa.
search: The Decorator pattern explained in Vietnamese through stacking discounts and fees on a price, with diagrams and code in six languages.
---

## Chuyện ở Món Tới

Một phần cơm gia đình giá 200.000đ. Hội viên được giảm 10%. Khách ở khu mới mở có phiếu trừ 20.000đ. Quán nào có phục vụ riêng thì cộng thêm phí dịch vụ.

Lúc đầu mỗi đơn chỉ dùng một ưu đãi. Rồi khách hỏi: tôi là hội viên, tôi cũng có phiếu, sao không được dùng cả hai? Bộ phận kinh doanh đồng ý. Từ hôm đó, các ưu đãi bắt đầu **chồng lên nhau**, và mỗi chiến dịch lại chồng theo một kiểu.

## Cách viết đầu tiên và chỗ nó gãy

Cách dễ nghĩ ra nhất: lớp giá có sẵn một ô cho mỗi loại ưu đãi. Ưu đãi nào không dùng thì để bằng 0.

@code java/Before.java#gia Mỗi ưu đãi một ô, công thức viết sẵn

Nhìn khá gọn. Rồi một khách có hai phiếu cùng lúc: phiếu 20.000đ mừng khu mới, và phiếu 10.000đ xin lỗi vì lần trước giao trễ.

@code java/Before.java#hai-phieu

@out before.txt

Dòng đầu đáng ra là 170.000đ. Chỉ có một ô `voucher`, nên phiếu sau ghi đè phiếu trước, và khách mất 20.000đ. Dòng thứ hai đáng ra là 162.000đ, vì chiến dịch ghi rõ là trừ phiếu trước. Nhưng công thức luôn giảm phần trăm trước.

Lỗi đầu còn vá được: đổi `=` thành `+=`. Lỗi thứ hai thì không vá gọn được, vì **thứ tự nằm chết trong công thức**. Thêm một cờ `voucherFirst` thì chiến dịch sau sẽ đòi thêm cờ nữa.

Còn tạo lớp con cho từng tổ hợp? `MemberPrice`, `VoucherPrice`, `MemberVoucherPrice`... Ba ưu đãi đã có 7 tổ hợp. Tính cả thứ tự thì là 15, mà vẫn chưa kể trường hợp hai phiếu.

## Ý tưởng

Hãy nhìn một ưu đãi theo cách khác. Nó nhận vào **một cái giá** và đưa ra **một cái giá khác**.

Nếu cả giá gốc lẫn giá đã giảm đều cùng một hợp đồng, thì ưu đãi thứ hai không cần biết mình đang nhận cái nào. Nó cứ hỏi thứ bên trong "bao nhiêu tiền?", rồi làm phần việc của mình trên câu trả lời.

Mỗi ưu đãi trở thành một lớp giấy gói. Gói xong một lớp, món quà vẫn là món quà, nên gói thêm lớp nữa được.

> Lớp bọc vừa **là** một cái giá, vừa **giữ** một cái giá.

## Hình dáng của mẫu

```class
title Lớp bọc làm theo hợp đồng Price và giữ một Price khác bên trong
Price @2,1 <<interface>> { amount(): int; note(): String }
MenuPrice @1,2 { amount }
PercentOff @2,2 { inner: Price; percent }
AmountOff @3,2 { inner: Price; off }
MenuPrice ..|> Price
PercentOff ..|> Price
AmountOff ..|> Price
AmountOff o-> Price : bọc một
```

`PercentOff` cũng giữ một `Price` như vậy. Hình chỉ vẽ một mũi tên cho đỡ rối.

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Component (hợp đồng) | `Price` | Nói rõ mọi cái giá đều trả lời được gì |
| Concrete component (lõi) | `MenuPrice` | Giá gốc, không bọc ai |
| Decorator (lớp bọc) | `PercentOff`, `AmountOff`, `ServiceFee` | Hỏi thứ bên trong, rồi thêm phần của mình |

```seq
title Câu hỏi đi từ ngoài vào trong, con số đi từ trong ra ngoài
actors Ứng dụng, PercentOff, AmountOff, MenuPrice
Ứng dụng -> PercentOff: amount()
PercentOff -> AmountOff: amount()
AmountOff -> MenuPrice: amount()
MenuPrice --> AmountOff: 200000
note AmountOff: trừ 20000
AmountOff --> PercentOff: 180000
note PercentOff: giảm 10%
PercentOff --> Ứng dụng: 162000
```

Để ý thứ tự: lớp **trong cùng** được tính trước, dù lớp ngoài cùng nhận câu hỏi trước.

## Viết thành code

**Bước 1.** Hợp đồng gồm hai câu hỏi: bao nhiêu tiền, và vì sao. Câu thứ hai để khách xem được cách tính.

@code java/Main.java#hop-dong

**Bước 2.** Cái lõi. Nó trả lời thẳng, không hỏi ai.

@code java/Main.java#loi

**Bước 3.** Các lớp bọc. Lớp nào cũng cùng một dáng: giữ `inner`, hỏi `inner`, rồi cộng trừ thêm. `record` của Java hợp với việc này vì lớp bọc không cần thay đổi sau khi tạo.

@code java/Main.java#lop-boc

**Bước 4.** Nơi gọi xếp các lớp. Danh sách phiếu của khách chỉ biết được lúc chạy, nên dùng vòng lặp để bọc.

@code java/Main.java#dung

@out expected.txt

Cùng hai ưu đãi mà ra 160.000đ hay 162.000đ là do thứ tự bọc. Hai phiếu thì bọc hai lần, không cái nào đè cái nào. Thêm một loại ưu đãi mới là thêm một lớp, các lớp cũ không bị đụng tới.

## Sang ngôn ngữ khác

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | Phương thức mở rộng gọi `new` giúp, nên chuỗi bọc đọc từ trái sang phải, đúng thứ tự tính |
| Python | `Protocol` khớp theo tên hàm, lớp bọc không cần kế thừa gì |
| TypeScript | Mỗi lớp bọc là một hàm nhận `Price` và trả về `Price`. Bọc một danh sách phiếu chỉ cần `reduce` |
| Go | Struct giữ một interface. Nếu hợp đồng có nhiều hàm, nhúng interface đó vào struct thì chỉ phải viết lại hàm muốn đổi |
| Rust | Lớp bọc sở hữu thứ bên trong qua `Box<dyn Price>`. Nếu các lớp bọc cố định thì dùng kiểu tổng quát, như `BufReader<File>` |

@code csharp/main.cs#dung C#: đọc theo đúng thứ tự tính

@code typescript/main.ts#lop-boc TypeScript: lớp bọc là một hàm

### `@decorator` của Python có phải là mẫu này không?

Có họ hàng, nhưng không phải một. Viết `@log` ngay trên `def pay()` nghĩa là `pay = log(pay)`: hàm bị bọc **một lần, lúc được định nghĩa**, và mọi nơi gọi `pay` đều nhận bản đã bọc. Mẫu Decorator bọc **từng đối tượng, lúc chương trình đang chạy**: đơn này có ba lớp, đơn kia không có lớp nào.

Cũng đừng nhầm với `@Override` của Java hay `[Obsolete]` của C#. Chúng chỉ là nhãn ghi thêm vào code, tự chúng không bọc gì cả.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Có nhiều việc phụ, bật tắt và phối hợp tùy ý, và tổ hợp chỉ biết lúc chạy.
- Thứ tự thực hiện là một quyết định mà nơi gọi cần nắm.
- Muốn thêm việc cho một lớp không sửa được, miễn là lớp đó làm theo một hợp đồng.

Đừng dùng khi:

- Các bước luôn đủ mặt và luôn cùng thứ tự. Một hàm tính lần lượt dễ đọc hơn nhiều.
- Cần gỡ hoặc chèn một lớp ở giữa sau khi đã bọc xong. Hãy giữ một **danh sách** ưu đãi và tính bằng vòng lặp.

Cái giá phải trả có bốn phần:

- **Nhiều lớp nhỏ.** Người mới vào dễ hỏi: rốt cuộc giá được tính ở đâu?
- **Dễ xếp sai thứ tự.** Trình biên dịch chấp nhận cả hai cách xếp. Hãy gom việc xếp vào một chỗ, và viết kiểm thử cho con số cuối.
- **Đối tượng đã bọc không còn là đối tượng cũ.** `price instanceof MenuPrice` trả về `false` khi giá đã được bọc. Code nào hỏi lớp cụ thể sẽ hỏng.
- **Hợp đồng to thì lớp bọc mệt.** Hợp đồng 20 hàm thì mỗi lớp bọc phải chuyển tiếp cả 20. Khi đó nên viết một lớp cha chỉ làm việc chuyển tiếp, các lớp bọc kế thừa nó và sửa đúng hàm mình cần.

## Gặp ngoài đời

| Ở đâu | Lớp bọc làm gì |
|---|---|
| [`BufferedInputStream` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/BufferedInputStream.html) | Nhận một `InputStream`, thêm bộ đệm, và vẫn là một `InputStream` |
| [`FilterInputStream` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/FilterInputStream.html) | Chính là lớp cha chỉ biết chuyển tiếp vừa nói ở trên |
| [Ghép stream trong .NET](https://learn.microsoft.com/en-us/dotnet/standard/io/composing-streams) | Gắn thêm các stream trung gian lên một stream gốc, mỗi cái một chức năng |
| [`http.TimeoutHandler` của Go](https://pkg.go.dev/net/http#TimeoutHandler) | Nhận một `Handler`, trả về một `Handler` có giới hạn thời gian |
| [`BufReader` của Rust](https://doc.rust-lang.org/std/io/struct.BufReader.html) | Thêm bộ đệm cho bất kỳ thứ gì đọc được |

## Họ hàng và chỗ hay nhầm

- **[[18|Proxy]]** cũng giữ nguyên hợp đồng, và code có thể giống hệt. Decorator **thêm việc**, Proxy **canh việc gọi**: có cho gọi không, gọi lúc nào. Decorator thường được người dùng xếp chồng một cách có chủ ý, còn người dùng Proxy nhiều khi không biết có nó.
- **[[16|Adapter]]** cũng bọc một đối tượng, nhưng để **đổi** hợp đồng cho vừa chỗ cần. Bọc xong mà hợp đồng vẫn như cũ thì không phải Adapter.
- **[[17|Facade]]** đứng trước **nhiều** đối tượng và đặt ra một hợp đồng mới gọn hơn. Decorator bọc đúng một đối tượng.
- **[[19|Bridge]]** nối hai hợp đồng khác nhau, một bên dùng bên kia. Ở Decorator, bên trong và bên ngoài cùng một hợp đồng.
- **[[03|Strategy]]** thay phần ruột, mỗi lúc một cái. Decorator thêm lớp vỏ, nhiều cái cùng lúc.
- **[[20|Composite]]** cũng chứa thứ có cùng hợp đồng với mình, nhưng chứa nhiều và gộp kết quả. Decorator chứa đúng một.

Hai [[02|nguyên lý]] nằm phía sau: mở để mở rộng, đóng với sửa đổi, và ưu tiên ghép đối tượng hơn kế thừa.

## Gấp sách lại vẫn phải nhớ

1. Lớp bọc cùng hợp đồng với thứ nó bọc. Nhờ vậy mới chồng được.
2. Nó hỏi thứ bên trong trước, rồi thêm phần của mình.
3. Lớp trong cùng được tính trước. Đổi thứ tự bọc có thể đổi kết quả.
4. Các bước cố định thì chỉ cần một hàm.
5. Gom việc xếp lớp vào một chỗ.

## Tự hỏi, tự trả lời

? Khách xin gỡ một phiếu sau khi đã bọc ba lớp thì làm sao?
Đừng cố lột lớp ở giữa. Giữ danh sách ưu đãi của đơn, bỏ phiếu đó khỏi danh sách rồi bọc lại từ giá gốc. Mỗi lớp bọc rất nhẹ nên làm lại không tốn kém.

? Ai chịu trách nhiệm về thứ tự đúng?
Một nơi duy nhất, ví dụ một hàm nhận đơn hàng và trả về `Price` đã bọc đủ. Luật "phiếu trừ trước phần trăm" nằm ở đó và có kiểm thử riêng. Nếu mỗi màn hình tự bọc thì sớm muộn sẽ có hai màn hình ra hai giá.

? Lớp bọc có được không gọi thứ bên trong không?
Về mặt code thì được. Nhưng khi một lớp quyết định *có gọi hay không*, chẳng hạn vì khách không có quyền, thì nó đang làm việc của [[18|Proxy]]. Gọi đúng tên giúp người đọc biết phải để ý điều gì.

? Vì sao không để `note()` ở một lớp khác?
Hợp đồng càng nhỏ càng tốt, nên câu hỏi này đúng. Ở đây số tiền và lời giải thích luôn đổi cùng nhau: thêm một ưu đãi là thêm cả hai. Để chung thì không thể có một ưu đãi được trừ tiền mà quên ghi lý do.
