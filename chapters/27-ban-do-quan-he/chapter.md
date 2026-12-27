---
part: 6
title: Bản đồ quan hệ
vi: Bản đồ quan hệ giữa các mẫu
hf: 13
one: Nhiều mẫu có sơ đồ giống nhau. Muốn phân biệt, đừng nhìn hình dáng mà hãy hỏi **để làm gì**.
search: A Vietnamese map of how the 23 design patterns relate: which ones look alike, how to tell them apart, and which ones work well together.
---

Học tới mẫu thứ mười, ai cũng gặp cảm giác này: *cái này khác cái kia chỗ nào?* Cảm giác đó có lý. Phần lớn các mẫu đều dựng từ một viên gạch: một đối tượng giữ một hợp đồng. Khác nhau nằm ở ý định.

## Năm mẫu cùng đứng ở giữa

Cả năm mẫu dưới đây đều đặt một lớp nằm giữa người gọi và đối tượng thật.

| Mẫu | Hợp đồng nhìn từ ngoài | Để làm gì |
|---|---|---|
| [[16|Adapter]] | **Khác** với đối tượng bên trong | Làm cho thứ có sẵn vừa với chỗ cần |
| [[15|Decorator]] | **Giống** | Thêm việc, chồng được nhiều lớp |
| [[18|Proxy]] | **Giống** | Canh cửa: cho gọi hay không, gọi lúc nào |
| [[17|Facade]] | **Mới và đơn giản hơn**, che nhiều đối tượng | Đỡ phải biết nhiều thứ phía sau |
| [[19|Bridge]] | Hai bên có hợp đồng riêng, thiết kế từ đầu | Hai thứ cùng thay đổi mà không nhân số lớp lên |

Hỏi lần lượt ba câu:

1. Hợp đồng có đổi không? Đổi để cho **vừa** là Adapter, đổi để cho **gọn** là Facade.
2. Nếu giữ nguyên: lớp ở giữa **thêm việc** hay **quyết định có gọi hay không**? Thêm việc là Decorator, quyết định là Proxy.
3. Nếu bạn đang thiết kế từ đầu và thấy hai trục thay đổi thì đó là Bridge.

Decorator và Proxy khó tách nhất, vì code có thể giống hệt. Nhìn vào **ai lắp**: Decorator thường do người dùng xếp chồng theo ý muốn. Proxy thường tự lo đối tượng thật, và người dùng nhiều khi không biết có nó.

## Bốn mẫu cùng thay phần ruột

| Mẫu | Thứ được thay | Ai quyết định thay | Thay lúc nào |
|---|---|---|---|
| [[03|Strategy]] | Cách làm một việc | Bên ngoài | Bất cứ lúc nào |
| [[05|State]] | Cách phản ứng theo giai đoạn | Chính đối tượng, hoặc các trạng thái | Khi có sự kiện |
| [[04|Template Method]] | Vài bước trong một khung cố định | Lớp con | Lúc viết code |
| [[06|Command]] | Việc cần làm, gói lại thành đối tượng | Người gửi lệnh | Chạy sau, chạy lại, hoàn tác được |

```class
title Strategy và State có cùng một hình, khác ở mũi tên dưới cùng
Order @1,1 { state; deliver() }
OrderState @2,1 <<interface>> { deliver(order) }
Cooking @2,2 { deliver(order) }
Delivering @3,2 { deliver(order) }
Order o-> OrderState : giữ một
Cooking ..|> OrderState
Delivering ..|> OrderState
Cooking ..> Delivering : chuyển sang
```

Các chiến lược không biết tới nhau. Các trạng thái thì thường biết trạng thái kế tiếp. Nếu bạn vẽ được mũi tên đi từ lớp này sang lớp anh em của nó, đó là State.

## Ba cách chuyển lời

| Mẫu | Ai nhận | Ai biết ai |
|---|---|---|
| [[07|Observer]] | **Tất cả** những bên đã đăng ký | Bên phát không biết bên nghe là ai |
| [[09|Chain of Responsibility]] | Lần lượt từng bên, ai cũng có thể **dừng lại** | Mỗi bên chỉ biết có bên kế tiếp |
| [[08|Mediator]] | Bên mà người điều phối **chọn** | Mọi bên chỉ biết người điều phối |

Muốn báo cho nhiều bên mà không cần trả lời: Observer. Muốn hỏi lần lượt tới khi có người từ chối hoặc nhận việc: Chain. Muốn nhiều bên phối hợp theo luật chung: Mediator. Mediator thường dùng Observer bên trong để nghe các bên.

## Năm cách tạo đối tượng

| Câu hỏi đang gặp | Mẫu |
|---|---|
| Khung chung đã có, chỉ chưa biết tạo **loại nào** | [[10|Factory Method]] |
| Phải tạo **cả bộ** ăn khớp với nhau | [[11|Abstract Factory]] |
| Một đối tượng có **quá nhiều phần tùy chọn** | [[12|Builder]] |
| Đã có một bản gần giống, muốn **chép rồi sửa** | [[13|Prototype]] |
| Cả chương trình chỉ được có **một** | [[14|Singleton]], và nên cân nhắc truyền vào thay vì gọi từ mọi nơi |

Factory Method trả lời "loại nào", Builder trả lời "gồm những gì". Vì vậy chúng dùng chung được: một factory có thể trả về một builder đã điền sẵn vài phần.

Factory Method cũng là họ hàng gần của [[04|Template Method]]: khung chung gọi một bước do lớp con quyết định, và bước đó tình cờ là bước tạo đối tượng.

## Các mẫu xoay quanh cây

[[20|Composite]] là cái cây. Ba mẫu khác làm việc trên nó:

```class
title Composite dựng cây, ba mẫu kia đi trên cây
Composite @2,1 { con: danh sách }
Iterator @1,2 { đi qua từng nút }
Visitor @2,2 { thêm việc cho mỗi loại nút }
Interpreter @3,2 { mỗi nút là một luật }
Iterator --> Composite
Visitor --> Composite
Interpreter --> Composite
```

- [[21|Iterator]] đi qua từng nút mà người dùng không cần biết đó là cây.
- [[22|Visitor]] thêm một việc mới cho mọi loại nút mà không sửa các lớp nút.
- [[23|Interpreter]] **là** một Composite, trong đó mỗi nút là một mẩu câu và biết tự tính ra kết quả.

Composite cũng dễ lẫn với Decorator, vì cả hai đều chứa thứ có cùng hợp đồng với mình. Decorator bọc **đúng một** đối tượng và thêm việc. Composite giữ **nhiều** đối tượng và gộp kết quả.

## Ba cách quay lại

| Mẫu | Quay lại bằng cách | Hợp khi |
|---|---|---|
| [[06|Command]] | Làm việc ngược lại | Việc ngược dễ viết, trạng thái lớn |
| [[25|Memento]] | Trả lại bản chụp cũ | Việc ngược khó viết, trạng thái nhỏ |
| [[13|Prototype]] | Không quay lại, chỉ tạo một bản riêng để sửa | Muốn giữ cả bản cũ lẫn bản mới |

Trình soạn thảo thường dùng cả hai mẫu đầu: lệnh nào dễ đảo ngược thì đảo, lệnh nào khó thì chụp lại phần sắp bị đổi.

## Những cặp hay đi cùng nhau

| Cặp | Vì sao hợp |
|---|---|
| [[10|Factory Method]] và [[03|Strategy]] | Một bên chọn cách làm, một bên làm |
| [[20|Composite]] và [[21|Iterator]] | Cây cần có cách để đi qua |
| [[20|Composite]] và [[22|Visitor]] | Cây có nhiều loại nút và thường xuyên có việc mới |
| [[06|Command]] và [[25|Memento]] | Lệnh giữ bản chụp để hoàn tác |
| [[06|Command]] và [[20|Composite]] | Một lệnh lớn gồm nhiều lệnh nhỏ |
| [[05|State]] và [[24|Flyweight]] | Trạng thái không giữ dữ liệu riêng thì mọi đơn dùng chung một đối tượng |
| [[11|Abstract Factory]] và [[19|Bridge]] | Factory chọn đúng cặp để ráp vào hai đầu cầu |
| [[17|Facade]] và [[14|Singleton]] | Thường chỉ cần một mặt tiền, nhưng "chỉ cần một" chưa chắc là "cấm có hai" |

## Bốn cặp dễ nhầm nhất, mỗi cặp một câu

- **Strategy và State:** ai đổi? Bên ngoài đổi là Strategy, tự đổi là State.
- **Decorator và Proxy:** thêm việc là Decorator, canh việc gọi là Proxy.
- **Adapter và Facade:** đổi hình dạng của một thứ là Adapter, che nhiều thứ cho gọn là Facade.
- **Factory Method và Abstract Factory:** tạo một món bằng kế thừa là Factory Method, tạo cả bộ bằng một đối tượng là Abstract Factory.

## Gấp sách lại vẫn phải nhớ

1. Sơ đồ giống nhau không có nghĩa là cùng một mẫu.
2. Hỏi "để làm gì" trước, "trông thế nào" sau.
3. Lớp đứng giữa: vừa (Adapter), thêm (Decorator), canh (Proxy), gọn (Facade), hai trục (Bridge).
4. Chuyển lời: tất cả (Observer), lần lượt (Chain), qua điều phối (Mediator).
5. Nếu cả nhóm hiểu code thì gọi nhầm tên không phải chuyện lớn. Nói rõ ý định trong tên lớp có ích hơn.

## Tự hỏi, tự trả lời

? Một lớp bọc quanh kho dữ liệu, giữ lại kết quả đã đọc để lần sau khỏi đọc lại. Đó là Decorator hay Proxy?
Thường gọi là Proxy, vì nó quyết định **có cần gọi đối tượng thật hay không**. Nhưng nếu bạn xếp nó thành một trong nhiều lớp chồng lên nhau, như ghi log, thử lại, rồi cache, thì gọi là Decorator cũng hợp lý. Ranh giới ở đây thật sự mờ.

? Middleware của các framework web là Chain of Responsibility hay Decorator?
Có nét của cả hai. Request đi qua lần lượt từng lớp và lớp nào cũng dừng lại được, đó là Chain. Mỗi lớp cũng bọc quanh lớp sau và làm thêm việc trước và sau nó, đó là Decorator. Người ta thường xếp vào Chain vì khả năng dừng là phần quan trọng nhất.

? Dùng lambda thay cho lớp chiến lược thì còn là Strategy không?
Còn. Mẫu nằm ở chỗ tách cách làm ra và truyền nó vào, không nằm ở số lớp.
