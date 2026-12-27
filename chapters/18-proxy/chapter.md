---
part: 4
title: Proxy
vi: Người đại diện
gof: Cấu trúc
hf: 11
one: Đặt một đối tượng **cùng hợp đồng** đứng thay đối tượng thật, để quyết định có gọi tới nó không và gọi lúc nào.
search: The Proxy pattern explained in Vietnamese through lazy dish photos, a permission check and a cache on revenue figures, with code in six languages.
---

## Chuyện ở Món Tới

Tuần này Món Tới nhận hai lời phàn nàn, thoạt nghe không liên quan gì tới nhau.

Khách nói thực đơn mở quá chậm. Mỗi món có một tấm ảnh lớn, và ứng dụng tải hết ảnh trước khi hiện thực đơn, dù khách chỉ xem vài món đầu.

Một chủ quán thì gọi điện: vì sao tài xế biết quán bán được bao nhiêu trong tháng? Số liệu đó chỉ chủ quán được xem.

Ảnh thật vẫn tốt. Bảng doanh thu vẫn cộng đúng. Vấn đề nằm ở **đường đi tới chúng**: một bên được gọi quá sớm, một bên được gọi bởi người không nên gọi.

## Cách viết đầu tiên và chỗ nó gãy

Lớp ảnh tải ảnh ngay khi được tạo ra. Viết vậy rất tự nhiên: có đối tượng là có ảnh.

@code java/Before.java#anh

Còn quyền xem doanh thu thì được hỏi ở màn hình báo cáo, đúng chỗ người ta cần tới nó lần đầu. Sau đó có thêm nút xuất file.

@code java/Before.java#doanh-thu

@out before.txt

Khách xem một ảnh nhưng máy tải ba. Thực đơn thật có 200 món thì tải 200. Còn tài xế bị màn hình báo cáo từ chối, rồi lấy đúng con số đó qua nút xuất file: 84.000.000đ.

Cả hai lỗi có chung một gốc: **mỗi nơi gọi phải tự nhớ một luật**. Nhớ đừng tạo ảnh quá sớm. Nhớ hỏi quyền trước khi lấy doanh thu. Càng nhiều nơi gọi thì càng chắc có nơi quên.

## Ý tưởng

Muốn gặp giám đốc thì phải qua thư ký. Thư ký có thể nói "anh không có hẹn", có thể nói "việc này hôm qua giám đốc trả lời rồi, đây ạ", hoặc chỉ mời giám đốc ra khi thật sự có khách. Người ngoài vẫn hỏi đúng câu họ định hỏi giám đốc.

Trong code, ta viết một lớp **cùng hợp đồng** với đối tượng thật và giữ chìa khóa tới nó. Nơi gọi nhận lớp này, dùng y như đối tượng thật. Luật nằm trong lớp đại diện, nên không nơi gọi nào quên được.

> Người gọi vẫn hỏi câu cũ. Người đại diện quyết định câu hỏi có tới nơi không, và lúc nào.

## Hình dáng của mẫu

```class
title Hai người đại diện và bảng thật cùng một hợp đồng
Screen @1,1 { show() }
Revenue @2,1 <<interface>> { of(month): int }
GuardedRevenue @1,2 { real: Revenue; role }
CachedRevenue @2,2 { real: Revenue; known }
RevenueTable @3,2 { of(month) }
Screen --> Revenue : hỏi
GuardedRevenue ..|> Revenue
CachedRevenue ..|> Revenue
RevenueTable ..|> Revenue
```

`GuardedRevenue` và `CachedRevenue` đều giữ một `Revenue` tên là `real` ở bên trong.

| Vai trong mẫu | Ở Món Tới | Việc phải làm |
|---|---|---|
| Subject (hợp đồng chung) | `Photo`, `Revenue` | Để nơi gọi không phân biệt được thật hay đại diện |
| Real subject (đối tượng thật) | `RealPhoto`, `RevenueTable` | Làm việc thật, thường là tốn kém hoặc nhạy cảm |
| Proxy (người đại diện) | `LazyPhoto`, `CachedRevenue`, `GuardedRevenue` | Quyết định gọi hay không, gọi lúc nào |

Ba người đại diện là ba kiểu hay gặp nhất, và mỗi kiểu trả lời một câu hỏi:

| Kiểu | Câu hỏi | Tên thường gọi |
|---|---|---|
| Tải muộn | Đã cần tới chưa? | *virtual proxy* |
| Canh cửa | Người này có được phép không? | *protection proxy* |
| Nhớ kết quả | Đã có câu trả lời chưa? | *caching proxy* |

```seq
title Có ba kết cục, và chỉ một lần chạm tới bảng thật
actors Màn hình, GuardedRevenue, CachedRevenue, RevenueTable
Màn hình -> GuardedRevenue: chủ quán hỏi of(5)
GuardedRevenue -> CachedRevenue: of(5)
CachedRevenue -> RevenueTable: of(5)
RevenueTable --> CachedRevenue: 84000000
CachedRevenue --> GuardedRevenue: 84000000
GuardedRevenue --> Màn hình: 84000000
== chủ quán hỏi lại ==
Màn hình -> GuardedRevenue: chủ quán hỏi of(5)
GuardedRevenue -> CachedRevenue: of(5)
CachedRevenue --> GuardedRevenue: 84000000, đã nhớ sẵn
GuardedRevenue --> Màn hình: 84000000
== tài xế hỏi ==
Màn hình -> GuardedRevenue: tài xế hỏi of(5)
GuardedRevenue --> Màn hình: không có quyền
```

## Viết thành code

**Bước 1.** Ảnh món. Đối tượng thật tải ảnh khi được tạo. Người đại diện chỉ giữ tên món, và tới lần `show()` đầu tiên mới tạo ảnh thật.

@code java/Main.java#anh

**Bước 2.** Doanh thu. Tách ra hợp đồng `Revenue`, còn bảng thật giữ nguyên cách cộng sổ.

@code java/Main.java#doanh-thu

**Bước 3.** Hai người đại diện cho doanh thu. Một người nhớ kết quả, một người canh cửa. Cả hai đều nhận một `Revenue`, nên ghép được với nhau.

@code java/Main.java#dai-dien

**Bước 4.** Lắp lại. Người canh cửa đứng **ngoài** người nhớ kết quả.

@code java/Main.java#dung

@out expected.txt

Mở thực đơn không tải ảnh nào. Bấm hai lần chỉ tải một lần. Sổ tháng 5 chỉ cộng một lần dù chủ quán hỏi hai lần, và tài xế dừng lại ở cửa.

Thứ tự lắp ở đây là chuyện an toàn. Hãy tưởng tượng làm ngược lại: một bộ nhớ dùng chung nằm ngoài người canh cửa. Chủ quán hỏi trước, con số được nhớ lại. Tài xế hỏi sau và nhận luôn con số đã nhớ, không ai hỏi quyền. Lỗi kiểu này có thật ở nhiều hệ thống web, khi trang riêng tư bị lưu vào bộ nhớ đệm chung.

## Sang ngôn ngữ khác

| Ngôn ngữ | Khác Java ở đâu |
|---|---|
| C# | `Lazy<T>` lo việc tạo một lần, và mặc định an toàn khi nhiều luồng cùng hỏi |
| Python | `cached_property` làm phần tải muộn. `__getattr__` cho phép viết một lớp đại diện chuyển tiếp mọi hàm thường, trừ các hàm đặc biệt như `__len__` |
| TypeScript | JavaScript có sẵn đối tượng tên là `Proxy`, chặn được mọi lần đọc thuộc tính |
| Go | `sync.OnceValue` biến một hàm thành hàm chỉ chạy một lần. Từ chối là một `error` trong hợp đồng, không phải ngoại lệ |
| Rust | `OnceCell` điền được giá trị một lần dù chỉ có `&self`. Từ chối là một `Result` |

@code typescript/main.ts#canh-cua TypeScript: một người canh cửa dùng cho nhiều loại đối tượng

Bản TypeScript không nhắc gì tới `Revenue`. Nó canh được nhiều loại đối tượng, kể cả những hàm sẽ thêm vào sau này. Có một ngoại lệ: hàm nào đọc trường riêng viết bằng dấu `#` sẽ lỗi khi được gọi qua `Proxy`. Đây gọi là *dynamic proxy*: lớp đại diện được sinh ra lúc chạy thay vì viết tay. Java có [`java.lang.reflect.Proxy`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html) cho các interface, C# có `DispatchProxy`. Đổi lại, lỗi khó lần hơn, nên chỉ dùng khi có nhiều hợp đồng cùng cần một luật.

Lưu ý với bản Java: `LazyPhoto` chưa an toàn khi nhiều luồng cùng gọi `show()`, vì hai luồng có thể cùng thấy `real` là `null` và tải hai lần. `HashMap` trong `CachedRevenue` cũng vậy. Chương [[14|Singleton]] nói kỹ về chuyện tạo một lần giữa nhiều luồng.

## Khi nào dùng, khi nào đừng

Nên dùng khi:

- Đối tượng thật tốn kém để tạo, mà nhiều khi không ai dùng tới.
- Luật ra vào phải đúng ở **mọi** nơi gọi, không chỉ ở nơi nhớ hỏi.
- Đối tượng thật nằm ở máy khác, và nơi gọi muốn dùng như một đối tượng bình thường.

Đừng dùng khi:

- Chỉ có một nơi gọi. Viết thẳng luật ở đó dễ thấy hơn.
- Người gọi **cần biết** chuyện gì đang xảy ra. Che đi một việc tốn 3 giây sau một hàm trông như trả về ngay là gài bẫy người khác.

Cái giá phải trả:

- **Lời gọi không còn thật thà.** `photo.show()` lúc thì tức thì, lúc thì chờ tải và có thể lỗi mạng.
- **Kết quả nhớ lại có thể đã cũ.** Ví dụ trong chương không bao giờ quên. Code thật phải trả lời được câu "khi nào con số này hết hạn?". Có đơn mới trong tháng 5 thì con số đã nhớ là sai.
- **Có đường vòng.** Người canh cửa chỉ có ích khi không ai cầm được `RevenueTable` trực tiếp. Hãy tạo đối tượng thật ở một nơi, và chỉ đưa ra ngoài bản đã bọc.

## Gặp ngoài đời

| Ở đâu | Đại diện cho cái gì |
|---|---|
| [gRPC](https://grpc.io/docs/what-is-grpc/introduction/) | Phía client có một *stub* mang cùng các hàm với máy chủ. Đây là *remote proxy*: đại diện cho đối tượng ở máy khác |
| [Spring AOP](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html) | Đối tượng của bạn được bọc bằng proxy để chèn thêm việc quanh lời gọi. Tài liệu cũng cảnh báo: gọi `this.foo()` từ bên trong thì không đi qua proxy |
| [`getReference` của Jakarta Persistence](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManager.html) | Trả về một đối tượng mà dữ liệu có thể chưa được đọc từ cơ sở dữ liệu |
| [Vue 3](https://vuejs.org/guide/extras/reactivity-in-depth.html) | Dùng `Proxy` của JavaScript để biết khi nào dữ liệu được đọc hoặc sửa, rồi vẽ lại giao diện |

## Họ hàng và chỗ hay nhầm

**[[15|Decorator]]** là chỗ hay nhầm nhất, vì hai mẫu có cùng sơ đồ: cùng hợp đồng, bên trong giữ một đối tượng. Hãy so ý định:

| | Decorator | Proxy |
|---|---|---|
| Để làm gì | **Thêm việc** vào kết quả | **Canh việc gọi**: có gọi không, gọi lúc nào |
| Có luôn gọi vào trong không | Thường là có | Nhiều khi không, và đó là mục đích |
| Ai lắp | Người dùng chọn và xếp chồng có chủ ý | Thường được lắp sẵn, người dùng có thể không biết |
| Đối tượng bên trong | Được đưa vào từ ngoài | Có khi proxy tự tạo, như `LazyPhoto` |

Hỏi một câu: *bỏ lớp này đi thì mất gì?* Mất một phần kết quả, như 10% giảm giá, thì đó là Decorator. Kết quả vẫn thế nhưng gọi sai lúc hoặc sai người thì đó là Proxy.

- **[[16|Adapter]]** **đổi** hợp đồng cho vừa chỗ cần. Proxy phải giữ nguyên, vì nó đóng vai đối tượng thật.
- **[[17|Facade]]** đứng trước nhiều đối tượng với một hợp đồng mới gọn hơn. Proxy đứng trước đúng một đối tượng với hợp đồng cũ.
- **[[19|Bridge]]** cũng có một đối tượng chuyển việc cho đối tượng khác, nhưng hai bên có hợp đồng khác nhau và cùng phát triển. Proxy chỉ là cái bóng của đối tượng thật.
- **[[09|Chain of Responsibility]]** cũng có quyền dừng lời gọi. Ở đó là một dãy bước ngang hàng, còn Proxy luôn đại diện cho một đối tượng cụ thể.

Hai [[02|nguyên lý]] nằm phía sau: viết theo hợp đồng, không theo lớp cụ thể, và mỗi lớp một lý do để thay đổi. Bảng doanh thu lo cộng sổ, người canh cửa lo quyền.

## Gấp sách lại vẫn phải nhớ

1. Cùng hợp đồng với đối tượng thật, nên nơi gọi không phải sửa.
2. Proxy quyết định có gọi không và gọi lúc nào.
3. Ba kiểu hay gặp: tải muộn, canh cửa, nhớ kết quả. Kiểu thứ tư là đại diện cho máy khác.
4. Người canh cửa đứng ngoài bộ nhớ đệm.
5. Nhớ kết quả thì phải biết khi nào nên quên.

## Tự hỏi, tự trả lời

? Bộ nhớ đệm là Proxy hay Decorator?
Ranh giới này mờ thật. Nó giữ nguyên câu trả lời và chỉ quyết định có cần hỏi đối tượng thật hay không, nên sách này xếp vào Proxy. Nhưng nếu bạn thấy nó nằm trong một chồng lớp gồm ghi log, thử lại và nhớ kết quả, gọi cả chồng là Decorator cũng không ai hiểu lầm.

? Vì sao không hỏi quyền ngay trong `RevenueTable`?
Được, nếu chỉ có một luật. Nhưng báo cáo tự động chạy ban đêm cũng cần bảng này mà không có người dùng nào để hỏi quyền. Tách ra thì chỗ nào cần canh mới lắp người canh cửa.

? Kiểm quyền ở ứng dụng trên điện thoại đã đủ chưa?
Chưa. Người dùng sửa được mọi thứ chạy trên máy của họ. Người canh cửa phải đứng ở máy chủ. Kiểm ở ứng dụng chỉ để giao diện dễ dùng hơn, ví dụ giấu đi cái nút không bấm được.

? Người đại diện cho máy khác có nguy hiểm gì?
Lời gọi trông như gọi hàm bình thường, nhưng nó đi qua mạng: chậm hơn rất nhiều, có thể mất phản hồi, có thể chạy hai lần khi thử lại. Vì vậy hãy luôn đặt hạn chờ và xử lý lỗi mạng ở nơi gọi, đừng giả vờ như không có mạng.
