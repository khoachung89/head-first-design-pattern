---
part: 3
title: Singleton
vi: Đối tượng duy nhất
gof: Tạo dựng
hf: 5
one: Bảo đảm một lớp chỉ có **một đối tượng** trong cả chương trình, và ai cũng lấy được nó. Dễ viết, dễ viết sai, và dễ bị lạm dụng.
search: The Singleton pattern explained in Vietnamese through an order number counter, with thread safety, volatile, better alternatives and code in six languages.
---

## Chuyện ở Món Tới

Mỗi đơn của Món Tới có một số: 1001, 1002, 1003. Bếp gọi số, tài xế đọc số, khách hỏi đơn cũng bằng số. Hai đơn trùng số là có người nhận nhầm đồ ăn.

Đơn đến từ bốn nơi: app, web, tổng đài và quầy. Nơi nào cũng phải lấy số từ **cùng một bộ đếm**. Nếu mỗi nơi tự tạo bộ đếm cho mình thì đơn đầu tiên của ai cũng là 1001.

## Cách viết đầu tiên và chỗ nó gãy

Ý nghĩ tự nhiên: khóa constructor lại để không ai `new` được, rồi mở một hàm `get()`. Lần gọi đầu thì tạo, các lần sau trả lại cái cũ. Lúc tạo phải đọc số cuối cùng từ cơ sở dữ liệu, nên chờ có người cần rồi mới làm là hợp lý.

@code java/Before.java#bo-dem Bộ đếm tạo ở lần gọi đầu tiên

Chạy một mình thì đúng hoàn toàn. Nhưng app và tổng đài chạy ở hai luồng khác nhau, và sáng nay hai đơn đầu tiên đến cùng lúc.

@code java/Before.java#hai-luong

@out before.txt

Constructor đã khóa kín mà vẫn có hai bộ đếm, và hai khách cùng cầm số 1001. Chỗ hở nằm giữa hai việc: **xem** đã có chưa, rồi **tạo**. Luồng thứ nhất thấy chưa có và đi tạo. Trong lúc nó còn đang đọc cơ sở dữ liệu, luồng thứ hai cũng nhìn vào, cũng thấy chưa có.

Ngoài đời, lỗi này có khi cả tháng mới hiện một lần. Để bạn thấy nó ở mọi lần chạy, chương trình trên cố ý bắt hai luồng chờ nhau ngay trong lúc tạo:

@code java/Before.java#cham Chỗ giả làm cơ sở dữ liệu chậm

| Chỗ yếu | Hậu quả |
|---|---|
| Xem rồi mới tạo, không ai canh giữa hai việc | Hai luồng có thể tạo hai bộ đếm |
| `++last` cũng là ba việc: đọc, cộng, ghi | Dù chỉ có một bộ đếm, hai luồng vẫn có thể nhận cùng một số |
| Lỗi tùy vào nhịp chạy của các luồng | Kiểm thử trên máy mình luôn đúng, lên thật mới sai |

## Ý tưởng

Mẫu này hứa hai điều: chỉ có **một** đối tượng, và có **một chỗ** để lấy nó. Chỗ gãy vừa rồi cho thấy lời hứa thứ nhất khó giữ hơn ta tưởng.

Muốn giữ được, phải để **đúng một luồng** được tạo, còn các luồng khác chờ tới khi tạo xong rồi dùng chung kết quả. Bạn có thể tự đặt khóa. Nhưng hầu hết ngôn ngữ đã có sẵn một chỗ chỉ chạy một lần, như lúc nạp lớp hay nạp module. Mượn chỗ đó thì ngắn hơn và khó sai hơn.

Còn lời hứa thứ hai, "ai cũng lấy được", nghe tiện nhưng là phần gây rắc rối nhất về sau. Ta sẽ chỉ dùng nó ở một nơi.

> Cần một đối tượng duy nhất là chuyện thường. Cho mọi nơi tự với tay lấy nó lại là chuyện khác.

## Hình dáng của mẫu

```class
title Lớp tự giữ đối tượng của mình, còn Checkout chỉ biết hợp đồng
Checkout @1,1 { numbers; placeOrder() }
NumberSource @2,1 <<interface>> { next(): int }
Số_giả @1,2 { next() }
OrderNumbers @2,2 { static get(); next() }
Checkout o-> NumberSource : được đưa vào
Số_giả ..|> NumberSource
OrderNumbers ..|> NumberSource
OrderNumbers o-> OrderNumbers : giữ chính mình
```

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Singleton | `OrderNumbers` | Khóa constructor, giữ đối tượng duy nhất, mở `get()` |
| Nơi sử dụng | `Checkout` | Nhận bộ đếm qua constructor, không tự gọi `get()` |

`NumberSource` và số giả không thuộc mẫu gốc. Chúng có mặt để `Checkout` không dính chặt vào `OrderNumbers`, và ở phần code bạn sẽ thấy nhờ vậy mà viết được bài kiểm thử.

```seq
title Luồng tới sau phải chờ, thay vì tự tạo thêm một bộ đếm
actors Luồng app, Luồng tổng đài, OrderNumbers
Luồng app -> OrderNumbers: get()
OrderNumbers -> OrderNumbers: bắt đầu tạo
Luồng tổng đài -> OrderNumbers: get()
note Luồng tổng đài: chờ cho tới khi tạo xong
OrderNumbers --> Luồng app: bộ đếm
OrderNumbers --> Luồng tổng đài: cùng bộ đếm đó
Luồng app -> OrderNumbers: next()
OrderNumbers --> Luồng app: 1001
Luồng tổng đài -> OrderNumbers: next()
OrderNumbers --> Luồng tổng đài: 1002
```

## Viết thành code

**Bước 1.** Cách nên dùng trong Java là một lớp con giữ hộ, hay gọi là holder. Java chỉ khởi tạo một lớp khi có người dùng tới nó lần đầu, và bảo đảm chỉ một luồng được làm việc đó, các luồng khác chờ. `Holder` chỉ được nhắc tới trong `get()`, nên bộ đếm vừa được tạo đúng lúc cần, vừa chỉ có một. Ta không phải viết dòng khóa nào.

@code java/Main.java#holder

Để ý `next()`. Chỉ có một đối tượng nghĩa là **mọi luồng cùng gọi vào nó**, nên bản thân nó phải chịu được điều đó. `AtomicInteger` gộp đọc, cộng, ghi thành một việc không ai chen vào được.

**Bước 2.** Bạn sẽ còn gặp một cách khác trong code cũ, tên là double-checked locking: xem, khóa, rồi xem lại. Khóa chỉ tốn ở lần đầu, về sau `get()` không khóa nữa. Ở đây nó giữ cấu hình của ứng dụng.

@code java/Main.java#kiem-tra-hai-lan Xem hai lần, khóa một lần

Phải xem lần thứ hai vì trong lúc ta chờ khóa, luồng khác có thể vừa tạo xong. Còn `volatile` thì khó thấy hơn, nên nói riêng một chút.

### Vì sao cần volatile

Dòng `seen = new AppConfig()` ghi vào `openHour`, dòng sau ghi địa chỉ vào `instance`. Bạn đọc code thấy có thứ tự trước sau. Nhưng một luồng khác không giữ khóa thì **không được hứa** là sẽ thấy đúng thứ tự ấy: trình biên dịch và bộ xử lý được phép sắp xếp lại, miễn là luồng đang chạy không nhận ra.

Vậy luồng kia có thể thấy `instance` đã khác `null`, bỏ qua khóa, cầm đối tượng đi dùng, và đọc được `openHour` bằng 0. Cửa hàng mở lúc 0 giờ.

`volatile` thêm lời hứa còn thiếu: ai đọc thấy địa chỉ mới thì cũng thấy mọi thứ đã được ghi trước đó. Lời hứa này có từ Java 5. Cách holder không cần `volatile`, vì việc khởi tạo lớp đã kèm sẵn lời hứa tương tự.

**Bước 3.** Cho bốn nơi cùng lấy số, mỗi nơi 250 lần.

@code java/Main.java#bon-luong

**Bước 4.** `Checkout` cần số đơn, nhưng nó không gọi `OrderNumbers.get()`. Nó nhận một `NumberSource` từ ngoài. Chỉ nơi khởi động chương trình biết tới `get()`.

@code java/Main.java#checkout

@code java/Main.java#truyen-vao

@out expected.txt

Một nghìn số lấy ra đều khác nhau, từ 1001 tới 2000, nên khách tiếp theo nhận số 2001. Bài kiểm thử dùng số 7 mà không đụng tới bộ đếm thật.

### Cách ngắn nhất: enum

Trong Java, một `enum` có đúng một phần tử `INSTANCE` cũng là Singleton, và cũng an toàn khi nhiều luồng cùng gọi. Nó chặn luôn hai lối đi vòng mà constructor `private` không chặn hết: dùng reflection để gọi constructor, và đọc lại đối tượng từ dữ liệu đã serialize. Đổi lại, `enum` không kế thừa được lớp khác, và nhiều người thấy lạ khi một "danh sách giá trị" lại đi làm việc.

## Sang ngôn ngữ khác

| Ngôn ngữ | Cách quen tay |
|---|---|
| C# | Thuộc tính `static` được .NET khởi tạo đúng một lần. Muốn chắc chắn chỉ tạo khi cần thì dùng `Lazy<T>`, mặc định đã an toàn với nhiều luồng |
| Python | Đặt đối tượng ở cấp module. Module chỉ chạy ở lần import đầu, nên ai import cũng nhận cùng một thứ |
| TypeScript | Cũng là module. Code JavaScript chạy trên một luồng, nên tạo ở cấp module là đủ |
| Go | `sync.Once` hoặc `sync.OnceValue`: hàm bên trong chỉ chạy một lần, ai tới sau thì chờ |
| Rust | `LazyLock` và `OnceLock`. Biến `static` bắt buộc phải dùng chung được giữa các luồng, sai là không biên dịch |

@code csharp/main.cs#hai-cach C#: hai cách, không dòng khóa nào

@code python/main.py#module Python: module đã là chỗ chỉ chạy một lần

TypeScript tuy một luồng nhưng vẫn có bẫy riêng. Khi việc tạo phải `await`, nhiều nơi có thể cùng bắt đầu đọc trước khi lần đọc đầu xong. Cách chữa là giữ lại **promise** thay vì giữ kết quả.

@code typescript/main.ts#tao-tre TypeScript: người đến sau chờ chung một promise

"Duy nhất" ở đây chỉ đúng trong một phạm vi. Hai worker thread của Node.js, mỗi bên nạp module riêng. Trong Java, hai class loader nạp cùng một lớp cũng cho ra hai đối tượng.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Có hai bản thì **sai**, chứ không chỉ là thừa: hai bộ đếm phát ra số trùng nhau.
- Đối tượng không có trạng thái thay đổi, hoặc chỉ đọc, như cấu hình đã nạp xong.
- Bạn đang viết một công cụ nhỏ và không muốn dựng cả bộ khung truyền đối tượng.

Đừng dùng khi:

- Lý do thật là "để khỏi phải truyền tham số". Đó là biến toàn cục đổi tên.
- Hôm nay chỉ có một, nhưng ngày mai có thể có hai. Món Tới mở thêm thương hiệu thứ hai với dãy số riêng thì sao?

Cái giá phải trả nằm ở chữ "ai cũng lấy được":

- **Phụ thuộc bị giấu.** Nhìn constructor của một lớp không biết bên trong nó gọi `OrderNumbers.get()`.
- **Kiểm thử ảnh hưởng nhau.** Bài này lấy số 1001 thì bài sau nhận 1002, đổi thứ tự chạy là hỏng.
- **Khó thay.** Mọi nơi đã gọi thẳng tên lớp cụ thể, muốn đưa số giả vào phải sửa từng nơi.

Vì vậy, lời khuyên của chương này là: **tạo một đối tượng ở nơi khởi động, rồi truyền nó cho ai cần**. Vẫn chỉ có một, nhưng nhờ cách sắp xếp chứ không nhờ lớp tự canh. Các framework quản lý phụ thuộc làm sẵn đúng việc này.

Và một giới hạn phải nhớ: Singleton chỉ duy nhất trong **một tiến trình**. Món Tới chạy hai máy chủ là có hai bộ đếm. Khi đó số đơn phải do một nơi chung phát ra, thường là sequence của cơ sở dữ liệu.

## Gặp ngoài đời

| Ở đâu | Cái gì chỉ có một |
|---|---|
| [`Runtime` của Java](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Runtime.html) | Mỗi ứng dụng có đúng một đối tượng `Runtime`, lấy qua `getRuntime()` và không tự tạo được |
| [Spring](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html) | Bean mặc định có scope singleton. Tài liệu nói rõ nó khác mẫu GoF: chỉ một trong mỗi container, và lớp không tự canh |
| [Dependency injection của .NET](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/service-lifetimes) | `AddSingleton` để container giữ một đối tượng. Tài liệu khuyên đừng tự viết mẫu Singleton |
| [`http.DefaultClient` của Go](https://pkg.go.dev/net/http#DefaultClient) | Một client chung cho `http.Get`, `http.Post`. Khác mẫu gốc ở chỗ bạn vẫn tạo được `http.Client` riêng |

## Họ hàng và chỗ hay nhầm

- **Lớp toàn hàm `static`** không phải Singleton. Nó không có đối tượng nào để truyền đi, nên không đưa bản giả vào chỗ của nó được.
- **[[24|Flyweight]]** cũng hạn chế số đối tượng, nhưng theo từng loại: bốn loại biểu tượng thì bốn đối tượng. Mục đích là đỡ tốn bộ nhớ, và đối tượng dùng chung phải không đổi được.
- **[[17|Facade]]** và **[[11|Abstract Factory]]** thường chỉ cần một bản, nên hay bị viết thành Singleton. Đó là hai quyết định riêng, đừng gộp làm một.
- **[[13|Prototype]]** đi ngược hẳn: nó sinh ra để có thêm bản nữa.

Câu giúp phân biệt: nếu lỡ có hai bản thì chương trình **sai** hay chỉ **tốn**? Sai thì nghĩ tới Singleton, tốn thì nghĩ tới Flyweight.

Mẫu này hay kéo ta đi ngược một [[02|nguyên lý]]: phụ thuộc vào thứ trừu tượng. Mỗi lời gọi `OrderNumbers.get()` là một sợi dây buộc vào lớp cụ thể. Nhận `NumberSource` qua constructor là cách gỡ sợi dây đó ra.

## Gấp sách lại vẫn phải nhớ

1. Xem rồi mới tạo mà không canh giữa hai việc thì có ngày ra hai đối tượng.
2. Mượn chỗ ngôn ngữ đã bảo đảm chạy một lần: holder, `Lazy<T>`, module, `sync.Once`, `LazyLock`.
3. Double-checked locking thiếu `volatile` là sai, dù chạy thử vẫn đúng.
4. Chỉ có một đối tượng thì các hàm của nó càng phải an toàn với nhiều luồng.
5. Tốt hơn hết: tạo một lần ở nơi khởi động rồi truyền vào.

## Tự hỏi, tự trả lời

? Thêm synchronized vào get() là xong, sao phải bày ra nhiều cách?
Đúng là xong, và với đa số ứng dụng thì cái giá của khóa không đáng kể. Bản Python của chương này làm đúng như vậy. Trong Java, holder được ưa hơn vì vừa ngắn hơn vừa không phải khóa ở mỗi lần gọi.

? Có cần Holder không, hay viết static final ngay trong OrderNumbers cũng được?
Thường là được. `private static final OrderNumbers INSTANCE = new OrderNumbers()` cũng chỉ chạy khi lớp được dùng lần đầu. `Holder` có ích khi lớp còn những hàm hoặc biến `static` khác, vì đụng tới chúng cũng làm bộ đếm bị tạo sớm.

? Đang tạo mà bị lỗi, chẳng hạn mất kết nối, thì sao?
Mỗi cách một khác, nên phải biết trước. Với holder, Java đánh dấu lớp đó là hỏng, các lần gọi sau đều lỗi cho tới khi khởi động lại. Với double-checked locking, `instance` vẫn là `null` nên lần gọi sau được thử lại. `sync.Once` của Go thì coi như đã chạy xong dù hàm bên trong bị panic.

? Nếu mọi thuộc tính đều final thì còn cần volatile không?
Java có bảo đảm riêng cho thuộc tính `final`: miễn là constructor không để lộ `this` ra ngoài, luồng nào thấy đối tượng cũng thấy đúng giá trị của chúng. Nhưng lập luận này mong manh, chỉ cần sau này có người thêm một thuộc tính thường là hỏng. Cứ giữ `volatile`, nó rẻ.
