# Tra cứu: cách viết một cảnh

```js
const SCENE = {
  search: "Một hai câu tiếng Anh cho máy tìm kiếm, từ 60 ký tự.",
  boards: { run: { cols: 3, phone: [["1,1", "2,1"], ["3,1"]], links: [["order", "fee", "has"]], items: { order: { n: "Order", at: [2, 1] } } } },
  steps: [{ p: 0, b: "run", h: "Tiêu đề", t: "Một hai câu." }],
};
```

Kiểm tra bằng `tools/anim/scene.js`: sai khóa, quá dài, trùng ô, dòng code không có thật đều bị báo kèm số bước.

## Bảng cảnh `boards.<tên>`

| Khóa | Nghĩa |
|---|---|
| `cols` | 1 đến 4 cột. Có code bên cạnh thì tối đa 3 |
| `items` | Các thẻ, theo tên tự đặt |
| `links` | Liên kết đứng yên `[từ, tới, "has"]` hoặc `"is"` (nét đứt, tam giác rỗng, từ lớp cụ thể tới hợp đồng) |
| `phone` | Các hàng ở điện thoại, ghi theo **ô** `"cột,hàng"`, mỗi hàng 1 đến 3 ô. Không ghi thì mỗi cột thành một hàng, hai thẻ một hàng. Bảng chỉ có widget rộng thì tự xếp dọc. Hàng chỉ có một ô trống, như `["1,9"]`, là khoảng cách |

Mọi thẻ có `at: [cột, hàng, số cột, số hàng]` (hai số sau mặc định 1) và có thể có `hide: true`.

Đặt hai thẻ gọi nhau ở **hai ô cạnh nhau**. Một thẻ gọi ba thẻ: để nó ở cột 1 trải ba hàng `[1, 1, 1, 3]`, ba thẻ kia ở cột 3. Đường đi tự uốn quanh thẻ chắn giữa, nhưng sắp cho khỏi phải uốn thì đẹp hơn.

## Thẻ đối tượng (không có `w`)

`{ n: "Order", t: "một đơn hàng", f: [["tiền món", "120000"]], v: "một câu ngắn", s: "good", k: "i", i: "bill" }`

- `n` tên, tối đa 24 ký tự. `t` chữ nhỏ phía trên, 26. `v` câu phía dưới, 40. `f` tối đa 5 trường, tên và giá trị cộng lại 32.
- `s`: `on` đang dùng, `new` vừa thêm cho yêu cầu mới (tím), `good`, `warn`, `bad`, `off` (mờ, chưa dùng hoặc đã rút ra). Chữ `v` theo màu của `s`.
- `k`: `app` nơi gọi từ ngoài (nền đậm), `i` hợp đồng (viền đứt).
- `i` biểu tượng: user phone screen cook bike shop cart bill money gift bell mail lock clock db file photo pin box gear. Chỉ dùng cho người và vật thật; lớp thuần kỹ thuật thì bỏ trống.

## Widget (`w`)

| `w` | Dữ liệu | Hợp với |
|---|---|---|
| `nest` | `title, layers: [{ n, v, c }], on` | Lớp vỏ lồng nhau, ngoài cùng đứng trước. `on` là lớp đang chạy (đếm từ 0). Decorator, Proxy |
| `stack` | `title, rows: ["chữ", ["chữ", "warn"]], empty` | Ngăn xếp, hàng đầu là đỉnh; danh sách. Command, Memento, danh sách người nghe |
| `tree` | `title, nodes: [{ id, p, t, v, c }]` | Cây, `p` là nút cha, `v` là giá trị. Rộng quá 5 lá thì chữ nhỏ ở điện thoại. Composite, Interpreter, Visitor |
| `cells` | `title, rows: [{ l, c: ["D1", ["D2", "ok"]] }]` | Dãy ô. Iterator, trang, bản sao |
| `table` | `title, cols, rows: [["chữ", ["chữ", "ok"]]], hl: { 1: "bad" }` | So sánh trước và sau, bảng đăng ký. `hl` tô cả hàng |
| `bars` | `title, rows: [["tên", 0..100, "số", "bad"]]` | So độ lớn. Flyweight |
| `time` | `title, from, to, lanes: ["Luồng 1"], spans: [{ lane, a, b, t, c }]` | Hai việc chen nhau. Singleton |
| `note` | `t, c` | Một ý phải nhớ, tối đa 150 ký tự. Dùng ít |

Màu `c`: `go ok bad warn alt ink off`. `nest`, `tree` và các widget rộng nên trải từ 2 cột. Lời gọi cũng nối được tới widget; `title` là tên của nó trong danh sách lời gọi nên đặt ngắn.

## Bước `steps[]`

| Khóa | Nghĩa |
|---|---|
| `p`, `b` | Phần 0 đến 4, tên bảng cảnh |
| `h`, `t` | Tiêu đề tối đa 74 ký tự, chữ tối đa 270. Dùng được `` `code` ``, `**đậm**`, `*nghiêng*` |
| `set` | `{ thẻ: { trường đổi } }`, đổi ngay khi mở bước. Đổi `at` thì thẻ trượt sang ô mới. `f` và `rows` thay nguyên cả mảng. Muốn bỏ một chữ thì ghi `""`, không ghi `undefined` |
| `flows` | Các lời gọi, chạy lần lượt |
| `links` | Thay toàn bộ liên kết, giữ tới khi đổi bảng cảnh |
| `code` | `"java/Main.java#vung"` hoặc `{ src: "java/Main.java#vung", from: "chữ có trong dòng đầu", to: "chữ có trong dòng cuối" }`. Bỏ chú thích sẵn, tối đa 24 dòng, càng ngắn càng tốt |
| `on` | Chuỗi, hoặc mảng chuỗi, có trong dòng cần sáng. Màu theo `c` của bước |
| `out` | `["before.txt", 2]` hiện 2 dòng đầu của file; sau đó ghi số không cũng được. Các dòng mới được tô, màu theo `outc` hoặc `c`. Bảng giữ 8 dòng cuối, hoặc hơn nếu một bước in nhiều hơn thế. `out: null` cất bảng kết quả đi |
| `wide` | `true`: giấu cột code, sân khấu chiếm cả chiều ngang |
| `reset` | `true`: đưa bảng cảnh về như lúc đầu |
| `keep` | Bước có lời gọi thì thẻ không liên quan mờ đi; `keep: ["thẻ"]` giữ nó rõ |

Trạng thái **cộng dồn** khi các bước liền nhau dùng cùng `b`; đổi `b` rồi quay lại thì bắt đầu lại từ đầu. Code và kết quả in ra đi theo qua cả các bảng cảnh; bảng kết quả tự xóa khi vào phần 2.

## Lời gọi `flows[]`

`{ f: "order", to: "fee", m: "of(đơn này)", on: "fee.of(this)" }` rồi `{ f: "fee", to: "order", m: "22000", r: true, c: "ok", set: { order: { f: [...] } }, out: 1 }`

| Khóa | Nghĩa |
|---|---|
| `f`, `to`, `m` | Từ, tới, chữ trên lời gọi (tối đa 28 ký tự) |
| `r` | Trả về, nét đứt |
| `x` | Không tới nơi, dừng giữa đường với dấu ✕ |
| `w` | Chạy cùng lúc với lời gọi ngay trước nó. Ba tin tỏa ra cùng lúc: tin 2 và 3 có `w: true` |
| `on` | Dòng code sáng khi lời gọi **bắt đầu** |
| `set`, `out` | Thay đổi khi lời gọi **tới nơi** (cả khi có `x`). Không đổi `at` ở đây. Lời gọi tạo ra một thẻ đang ẩn: `set: { kho: { hide: false } }`; liên kết của thẻ đó cũng hiện theo |
| `c`, `outc` | Màu của lời gọi, màu riêng của dòng in ra |

Tự gọi mình: `f` và `to` giống nhau, mỗi thẻ tối đa một lần trong một bước. Khi lời gọi chạy, liên kết giữa hai thẻ đó tạm ẩn. Lời gọi ngắn và thật: `pay(150000)`, không phải "gửi yêu cầu thanh toán".

## Công thức cho từng kiểu mẫu

| Kiểu | Sân khấu |
|---|---|
| Tráo ruột (Strategy, State, Bridge) | Nơi sử dụng ở giữa, ô bên phải là chỗ cắm. Mỗi bước đổi `at` để một thẻ trượt vào và thẻ cũ trượt ra, cùng `links` mới |
| Khung cố định (Template Method, Factory Method) | Lớp cha và lớp con cạnh nhau. Lời gọi đi từ cha xuống con ở đúng những bước được để trống |
| Dây chuyền (Chain, Decorator, Proxy) | Các thẻ một hàng, hoặc `nest` với `on` đi từ ngoài vào trong rồi quay ra |
| Tỏa tin (Observer, Mediator) | Nguồn ở cột 1 trải nhiều hàng, người nhận ở cột 3, lời gọi có `w`. Mediator: bàn điều phối ở giữa |
| Tạo đối tượng (Factory, Builder, Prototype, Singleton) | Sản phẩm `hide: true`, hiện ra khi lời gọi tạo nó tới nơi |
| Đổi hình dạng (Adapter, Facade) | Ba cột: nơi gọi, lớp ở giữa, thứ phía sau. Lời gọi vào và lời gọi ra khác tên, khác đơn vị |
| Cây (Composite, Visitor, Interpreter) | `tree` rộng, `c` và `v` của nút đổi dần từ lá lên gốc |
| Lịch sử (Command, Memento) | Đối tượng bên trái, `stack` bên phải, lời gọi đẩy vào và lấy ra |
