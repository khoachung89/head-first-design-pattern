/* the three pages of the partner; every order gets a colour, "off" is a page that nobody has loaded */
const P = (n, ...c) => ({ rows: [{ c: { 1: ["D1: 80000", "D2: 95000"], 2: ["D3: 210000", "D4: 55000"], 3: ["D5: 70000"] }[n].map((t, i) => [t, c[i] || c[0]]) }] });
const PAGE = (n, at, title) => ({ w: "cells", at, title: title || `Trang ${n}`, ...P(n, "off") });
const IT = (page, index, next) => [["đang giữ", page], ["index", index], ["nextPage", next]];
const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Iterator pattern: a paging loop loses the last page of orders, then an iterator answers hasNext and next, loads pages only when asked and lets the caller stop early.",
  boards: {
    src: { cols: 3, items: {
      acc: { n: "Người làm báo cáo", i: "user", k: "app", at: [1, 1, 1, 3], v: "đưa tôi từng đơn, tới khi hết" },
      a: { w: "cells", at: [2, 1, 2, 1], title: "Tại quầy: một mảng", rows: [{ c: [["T1: 90000", "go"], ["T2: 75000", "go"]] }] },
      b: { w: "cells", at: [2, 2, 2, 1], title: "Trên app: bảng tra theo mã", rows: [{ c: [["A1: 120000", "go"], ["A2: 60000", "go"]] }] },
      c: { w: "cells", at: [2, 3, 2, 1], title: "Đối tác: hỏi qua mạng, trả từng trang", rows: [{ c: [["Trang 1", "go"], ["Trang 2", "off"], ["Trang 3", "off"]] }] },
    } },
    naive: { cols: 3, phone: [["1,1", "3,1"], ["1,2", "2,2", "3,2"]], items: {
      app: { n: "Báo cáo", i: "screen", k: "app", at: [1, 1], f: [["count", "0"], ["sum", "0"]], v: "tự lật trang" },
      api: { n: "PartnerApi", i: "db", at: [3, 1], v: "trả từng trang" },
      p1: PAGE(1, [1, 2]), p2: PAGE(2, [2, 2]), p3: PAGE(3, [3, 2]),
    } },
    idea: { cols: 3, phone: [["1,1", "3,1"], ["1,2", "3,2"], ["2,3"]], links: [["orders", "iterable", "is"]], items: {
      iterable: { n: "Iterable", t: "hợp đồng của tập hợp", k: "i", at: [1, 1], v: "iterator()" },
      iterator: { n: "Iterator", t: "hợp đồng duyệt", k: "i", at: [3, 1], v: "hasNext() và next()" },
      orders: { n: "PartnerOrders", t: "tập đơn của đối tác", at: [1, 2], v: "không nhớ vị trí" },
      it: { n: "PartnerIterator", t: "bộ duyệt", at: [3, 2], f: IT("chưa có", "0", "1"), hide: true },
      loop: { n: "Vòng lặp for", k: "app", at: [2, 3], v: "đọc từ đầu", hide: true },
    } },
    three: { cols: 3, phone: [["1,1"], ["3,1", "3,2"], ["3,3"]], items: {
      rep: { n: "report", k: "app", at: [1, 1, 1, 3], v: "một vòng lặp for" },
      a: { n: "List", t: "đơn tại quầy", at: [3, 1] },
      b: { n: "app.values()", t: "đơn trên app", at: [3, 2] },
      c: { n: "PartnerOrders", t: "đơn của đối tác", at: [3, 3] },
    } },
    run: { cols: 3, phone: [["1,1", "2,1"], ["3,1"], ["1,2", "2,2", "3,2"]], items: {
      rep: { n: "report", t: "vòng lặp for", k: "app", at: [1, 1], f: [["count", "0"], ["sum", "0"]] },
      it: { n: "PartnerIterator", t: "bộ duyệt", at: [2, 1], f: IT("chưa có", "0", "1") },
      api: { n: "PartnerApi", i: "db", at: [3, 1], v: "chỉ bị gọi khi cần" },
      p1: PAGE(1, [1, 2]), p2: PAGE(2, [2, 2]), p3: PAGE(3, [3, 2]),
    } },
    find: { cols: 3, phone: [["1,1", "2,1"], ["3,1"], ["1,2", "2,2", "3,2"]], items: {
      rep: { n: "firstFrom", t: "vòng lặp for", k: "app", at: [1, 1], f: [["min", "200000"], ["thấy", "?"]] },
      it: { n: "PartnerIterator", t: "một bộ duyệt mới", at: [2, 1], f: IT("chưa có", "0", "1") },
      api: { n: "PartnerApi", i: "db", at: [3, 1], v: "chỉ bị gọi khi cần" },
      p1: PAGE(1, [1, 2]), p2: PAGE(2, [2, 2]), p3: PAGE(3, [3, 2]),
    } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Khi có nguồn đơn thứ tư", cols: ["Nơi", "Bản đầu tiên", "Dùng Iterator"], rows: [["Phần cộng tiền", ["chép thêm một vòng lặp", "bad"], ["giữ nguyên `report`", "ok"]], ["Phần tìm đơn", ["lại chép luật lật trang", "bad"], ["giữ nguyên `firstFrom`", "ok"]], ["Các nguồn cũ", ["mỗi nguồn một kiểu đọc", "warn"], ["giữ nguyên", "ok"]], ["Nguồn mới", ["mọi nơi đọc phải biết nó cất thế nào", "warn"], ["thêm một bộ duyệt", "go"]]] },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Tự viết khi dữ liệu tới từng phần: API từng trang, file lớn, kết quả truy vấn, hay cây." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Dữ liệu đã nằm gọn trong một danh sách thì đưa thẳng danh sách, đừng viết thêm lớp." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Hai mẫu cùng đi qua nhiều phần tử", cols: ["", "Lo việc gì?", "Có phân biệt từng loại không?"], rows: [["Iterator", "**Đưa ra** từng phần tử", "Không"], ["Visitor", "**Làm việc** trên từng phần tử", "Có, mỗi loại một cách xử lý"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "src", wide: true, h: "Đơn tới từ ba nơi, mỗi nơi cất một kiểu", t: "Cuối ngày, Món Tới cộng xem có bao nhiêu đơn, tổng bao nhiêu tiền. Người làm báo cáo chỉ cần nhận **từng đơn một**, không quan tâm đơn được cất thế nào." },
    { p: 0, b: "src", wide: true, h: "Đối tác chỉ trả từng trang, muốn xem tiếp phải hỏi tiếp", t: "Trang 1 có hai đơn, kèm số của trang kế tiếp. Trang cuối cùng ghi số trang kế tiếp là **0**, nghĩa là hết.", set: { c: { rows: [{ c: [["Trang 1: D1, D2, next = 2", "go"], ["Trang 2: D3, D4, next = 3", "go"], ["Trang 3: D5, next = 0", "warn"]] }] } } },
    { p: 1, b: "naive", h: "Vòng while cộng trang 1, rồi trang 2, chưa thấy gì lạ", t: "Mảng và bảng tra có vòng lặp riêng, đều đúng. Với đối tác, nơi báo cáo phải tự hỏi trang, tự đọc `next()` rồi hỏi tiếp.", code: { src: "java/Before.java#ba-vong-lap", from: "int count = 0", to: "5 đơn" }, out: ["before.txt", 2], c: "ok", flows: [{ f: "app", to: "api", m: "fetch(1)", on: "PartnerApi.fetch(1)" }, { f: "api", to: "app", m: "D1, D2, next = 2", r: true, on: "count++", set: { p1: P(1, "ok"), app: { f: [["count", "2"], ["sum", "175000"]] } } }, { f: "app", to: "api", m: "fetch(2)", on: "fetch(page.next())" }, { f: "api", to: "app", m: "D3, D4, next = 3", r: true, on: "count++", set: { p2: P(2, "ok"), app: { f: [["count", "4"], ["sum", "440000"]] } } }] },
    { p: 1, b: "naive", h: "Trang 3 đã tải về, nhưng vòng lặp dừng trước khi đọc", t: "Trang cuối có `next()` bằng 0. Điều kiện của `while` sai ngay lúc đó, nên thân vòng lặp không chạy thêm lần nào.", keep: ["p1", "p2"], flows: [{ f: "app", to: "api", m: "fetch(3)", on: "fetch(page.next())" }, { f: "api", to: "app", m: "D5, next = 0", r: true, c: "warn", set: { p3: P(3, "warn") } }, { f: "app", to: "app", m: "next() != 0? Sai, dừng", c: "bad", on: "while (page.next() != 0)", set: { p3: P(3, "bad") } }] },
    { p: 1, b: "naive", h: "Báo cáo thiếu một đơn: 4 thay vì 5", t: "Đơn D5 giá **70.000đ** biến mất, không có lỗi nào hiện ra. Nơi nào chép lại vòng lặp này cũng có thể quên trang cuối y như vậy.", on: ["\"Đối tác: \"", "Đối tác tự báo cáo"], c: "bad", out: 4, set: { app: { s: "bad", v: "thiếu 70.000đ" } } },
    { p: 2, b: "idea", h: "Tách việc đi qua dữ liệu thành một đối tượng riêng", t: "Bộ duyệt chỉ trả lời hai câu: *còn nữa không?* và *đưa tôi cái tiếp theo*. Tập đơn không tự nhớ vị trí, nó chỉ đưa ra bộ duyệt.", code: "java/Main.java#tap", on: "class PartnerOrders" },
    { p: 2, b: "idea", h: "Mỗi lần đọc có một bộ duyệt mới, tự nhớ chỗ đang đứng", t: "Giống như mỗi người đọc sách có một cái đánh dấu trang riêng. Trang đang giữ, vị trí trong trang và số trang kế tiếp đều nằm gọn ở đây.", code: "java/Main.java#tap", set: { loop: { hide: false } }, keep: ["iterable", "iterator"], flows: [{ f: "loop", to: "orders", m: "iterator()", on: "iterator()" }, { f: "orders", to: "it", m: "new PartnerIterator()", on: "new PartnerIterator()", set: { it: { hide: false, s: "on" } } }, { f: "orders", to: "loop", m: "bộ duyệt mới", r: true, c: "ok" }], links: [["orders", "iterable", "is"], ["it", "iterator", "is"]] },
    { p: 2, b: "three", h: "Báo cáo chỉ còn một vòng lặp cho mọi nguồn", t: "Vòng `for` của Java tự gọi `iterator()`, rồi `hasNext()` và `next()`. Mảng và bảng tra đã xong, còn lại nguồn khó nhất.", code: { src: "java/Main.java#dung", from: "static void report", to: "đ\");" }, flows: [{ f: "rep", to: "a", m: "iterator()", on: "for (Order o : orders)" }, { f: "a", to: "rep", m: "T1, T2, hết", r: true, c: "ok", set: { a: { s: "good" } }, out: ["expected.txt", 1] }, { f: "rep", to: "b", m: "iterator()" }, { f: "b", to: "rep", m: "A1, A2, hết", r: true, c: "ok", set: { b: { s: "good" } }, out: 2 }, { f: "rep", to: "c", m: "iterator()", set: { c: { s: "on" } } }] },
    { p: 2, b: "run", h: "Có người hỏi thì bộ duyệt mới đi tải trang 1", t: "Vòng lặp chỉ hỏi \"còn không?\". Bộ duyệt chưa giữ đơn nào nên tự gọi đối tác. Vòng lặp **không hề biết** có chuyện lật trang.", code: { src: "java/Main.java#bo-duyet", from: "public boolean hasNext()", to: "index++" }, flows: [{ f: "rep", to: "it", m: "hasNext()", on: "public boolean hasNext()" }, { f: "it", to: "api", m: "fetch(1)", on: "PartnerApi.fetch(nextPage)", out: 3 }, { f: "api", to: "it", m: "D1, D2, next = 2", r: true, on: "orders = page.orders()", set: { p1: P(1, "go"), it: { f: IT("trang 1", "0", "2") } } }, { f: "it", to: "rep", m: "true", r: true, c: "ok", on: "return index < orders.size()" }, { f: "rep", to: "it", m: "next()", on: "public Order next()" }, { f: "it", to: "rep", m: "D1", r: true, c: "ok", on: "orders.get(index++)", set: { p1: P(1, "ok", "go"), it: { f: IT("trang 1", "1", "2") }, rep: { f: [["count", "1"], ["sum", "80000"]] } } }] },
    { p: 2, b: "run", h: "Đơn D2 đã có sẵn trong trang, không phải gọi mạng", t: "Vẫn hai câu hỏi đó. Lần này `index` còn nằm trong trang đang giữ, nên bộ duyệt trả lời ngay.", keep: ["p1"], flows: [{ f: "rep", to: "it", m: "hasNext()", on: "while (index == orders.size()" }, { f: "it", to: "rep", m: "true", r: true, c: "ok", on: "return index < orders.size()" }, { f: "rep", to: "it", m: "next()", on: "public Order next()" }, { f: "it", to: "rep", m: "D2", r: true, c: "ok", on: "orders.get(index++)", set: { p1: P(1, "ok"), it: { f: IT("trang 1", "2", "2") }, rep: { f: [["count", "2"], ["sum", "175000"]] } } }] },
    { p: 2, b: "run", h: "Trang 1 đã đọc hết, bộ duyệt tự lật sang trang 2", t: "Với vòng lặp, D3 tới y như D1 và D2. Sau đó D4 đã có sẵn trong trang, giống như D2 lúc nãy.", keep: ["p1"], flows: [{ f: "rep", to: "it", m: "hasNext()", on: "while (index == orders.size()" }, { f: "it", to: "api", m: "fetch(2)", on: "PartnerApi.fetch(nextPage)", out: 4 }, { f: "api", to: "it", m: "D3, D4, next = 3", r: true, on: "orders = page.orders()", set: { p2: P(2, "go"), it: { f: IT("trang 2", "0", "3") } } }, { f: "it", to: "rep", m: "true", r: true, c: "ok", on: "return index < orders.size()" }, { f: "rep", to: "it", m: "next()", on: "public Order next()" }, { f: "it", to: "rep", m: "D3", r: true, c: "ok", on: "orders.get(index++)", set: { p2: P(2, "ok", "go"), it: { f: IT("trang 2", "1", "3") }, rep: { f: [["count", "3"], ["sum", "385000"]] } } }] },
    { p: 2, b: "run", h: "Trang cuối cũng được đọc: đủ 5 đơn, 510.000đ", t: "Trang 3 có `next` bằng 0, nhưng bộ duyệt vẫn đưa D5 ra trước. Hỏi thêm lần nữa thì `hasNext()` mới trả về `false` và vòng lặp dừng.", keep: ["p1", "p2"], set: { p2: P(2, "ok"), it: { f: IT("trang 2", "2", "3") }, rep: { f: [["count", "4"], ["sum", "440000"]] } }, flows: [{ f: "rep", to: "it", m: "hasNext()", on: "while (index == orders.size()" }, { f: "it", to: "api", m: "fetch(3)", on: "PartnerApi.fetch(nextPage)", out: 5 }, { f: "api", to: "it", m: "D5, next = 0", r: true, on: "orders = page.orders()", set: { p3: P(3, "go"), it: { f: IT("trang 3", "0", "0") } } }, { f: "it", to: "rep", m: "true", r: true, c: "ok", on: "return index < orders.size()" }, { f: "rep", to: "it", m: "next()", on: "public Order next()" }, { f: "it", to: "rep", m: "D5, rồi hết", r: true, c: "ok", on: "orders.get(index++)", set: { p3: P(3, "ok"), it: { f: IT("trang 3", "1", "0") }, rep: { s: "good", f: [["count", "5"], ["sum", "510000"]] } }, out: 6 }] },
    { p: 3, b: "find", h: "Việc mới: tìm đơn đầu tiên từ 200.000đ", t: "Một vòng lặp khác, một bộ duyệt **mới** đứng ở đầu. Lớp `PartnerIterator` giữ nguyên. D1 và D2 đều chưa đủ tiền.", code: { src: "java/Main.java#dung", from: "static Order firstFrom", to: "throw" }, out: 7, c: "alt", flows: [{ f: "rep", to: "it", m: "hasNext()", c: "alt", on: "for (Order o : orders)" }, { f: "it", to: "api", m: "fetch(1)", out: 8 }, { f: "api", to: "it", m: "D1, D2, next = 2", r: true, set: { p1: P(1, "go"), it: { f: IT("trang 1", "0", "2") } } }, { f: "rep", to: "it", m: "next() hai lần", c: "alt" }, { f: "it", to: "rep", m: "D1, D2: chưa đủ", r: true, c: "warn", on: "o.total() >= min", set: { p1: P(1, "warn"), it: { f: IT("trang 1", "2", "2") } } }] },
    { p: 3, b: "find", h: "Thấy D3 là dừng, trang 3 không bao giờ bị tải", t: "D3 giá 210.000đ nên vòng lặp thôi không hỏi nữa. Không ai hỏi thì bộ duyệt không làm gì, và ta bớt được một lần gọi mạng.", keep: ["p1", "p3"], flows: [{ f: "rep", to: "it", m: "hasNext()", c: "alt", on: "for (Order o : orders)" }, { f: "it", to: "api", m: "fetch(2)", out: 9 }, { f: "api", to: "it", m: "D3, D4, next = 3", r: true, set: { p2: P(2, "go"), it: { f: IT("trang 2", "0", "3") } } }, { f: "rep", to: "it", m: "next()", c: "alt" }, { f: "it", to: "rep", m: "D3: 210000, đủ rồi", r: true, c: "ok", on: "o.total() >= min", set: { p2: P(2, "ok", "go"), it: { f: IT("trang 2", "1", "3") }, rep: { s: "good", f: [["min", "200000"], ["thấy", "D3"]] }, p3: { title: "Trang 3, chưa tải" } }, out: 10 }] },
    { p: 3, b: "cmp", wide: true, h: "Mai có nguồn thứ tư: viết thêm một bộ duyệt là xong", t: "Đổi cách phân trang, hay tải trước trang sau cho nhanh, cũng chỉ sửa trong bộ duyệt. Các vòng lặp không hay biết." },
    { p: 4, b: "end", wide: true, h: "Ngôn ngữ của bạn gần như chắc chắn đã có sẵn bộ duyệt", t: "Hãy tìm `yield` trước khi viết lớp. Và đừng sửa tập hợp trong lúc đang duyệt, vì bộ duyệt đang nhớ một vị trí trong đó." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với Visitor", t: "Iterator đưa ra từng phần tử và không quan tâm bạn làm gì với nó. Visitor thì dành cho lúc mỗi loại phải xử lý một kiểu.", set: { kin: { hide: false } } },
  ],
};
