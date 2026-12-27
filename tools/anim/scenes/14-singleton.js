const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Singleton pattern: two threads interleave in a check-then-create method and two order counters are born, then a holder class makes sure there is exactly one instance.",
  boards: {
    places: { cols: 3, phone: [["1,1", "3,1"], ["2,1"], ["1,2", "3,2"]], items: {
      app: { n: "App", i: "phone", at: [1, 1], f: [["đơn số", "?"]] },
      web: { n: "Web", i: "screen", at: [1, 2], f: [["đơn số", "?"]] },
      one: { n: "Bộ đếm số đơn", at: [2, 1, 1, 2], f: [["số cuối", "1000"]] },
      desk: { n: "Tổng đài", i: "bell", at: [3, 1], f: [["đơn số", "?"]] },
      shop: { n: "Quầy", i: "shop", at: [3, 2], f: [["đơn số", "?"]] },
    } },
    own: { cols: 4, phone: [["1,1", "2,1"], ["1,2", "2,2"], ["3,1", "4,1"], ["3,2", "4,2"]], links: [["app", "c1"], ["web", "c2"], ["desk", "c3"], ["shop", "c4"]], items: {
      app: { n: "App", i: "phone", at: [1, 1], f: [["đơn đầu tiên", "1001"]], s: "bad" },
      web: { n: "Web", i: "screen", at: [2, 1], f: [["đơn đầu tiên", "1001"]], s: "bad" },
      desk: { n: "Tổng đài", i: "bell", at: [3, 1], f: [["đơn đầu tiên", "1001"]], s: "bad" },
      shop: { n: "Quầy", i: "shop", at: [4, 1], f: [["đơn đầu tiên", "1001"]], s: "bad" },
      c1: { n: "Bộ đếm riêng", at: [1, 2] }, c2: { n: "Bộ đếm riêng", at: [2, 2] }, c3: { n: "Bộ đếm riêng", at: [3, 2] }, c4: { n: "Bộ đếm riêng", at: [4, 2] },
    } },
    race: { cols: 3, phone: [["1,1", "1,2"], ["2,1"], ["3,1", "3,2"], ["1,3"]], items: {
      app: { n: "Luồng app", i: "phone", k: "app", at: [1, 1], v: "đơn đầu tiên" },
      desk: { n: "Luồng tổng đài", i: "bell", k: "app", at: [1, 2], v: "đơn đầu tiên" },
      cls: { n: "OrderNumbers", at: [2, 1, 1, 2], f: [["instance", "null"]], v: "get() là lối vào duy nhất" },
      c1: { n: "Bộ đếm A", at: [3, 1], v: "đang đọc số cuối", hide: true },
      c2: { n: "Bộ đếm B", at: [3, 2], v: "đang đọc số cuối", hide: true },
      time: { hide: true, w: "time", at: [1, 3, 3, 1], title: "Ai làm gì, lúc nào", from: 0, to: 12, lanes: ["Luồng app", "Luồng tổng đài"], spans: [] },
    } },
    twice: { cols: 3, phone: [["1,1", "3,1"], ["1,2", "3,2"]], items: {
      app: { n: "Luồng app", i: "phone", k: "app", at: [1, 1], v: "chờ số đơn" },
      desk: { n: "Luồng tổng đài", i: "bell", k: "app", at: [1, 2], v: "chờ số đơn" },
      c1: { n: "Bộ đếm A", at: [3, 1], f: [["last", "1000"]] },
      c2: { n: "Bộ đếm B", at: [3, 2], f: [["last", "1000"]] },
    } },
    idea: { cols: 1, items: {
      t: { w: "time", at: [1, 1], title: "Một luồng tạo, luồng tới sau chờ", from: 0, to: 12, lanes: ["Luồng app", "Luồng tổng đài"], spans: [{ lane: 0, a: 0, b: 6, t: "tạo bộ đếm", c: "go" }, { lane: 0, a: 6.1, b: 12, t: "dùng", c: "ok" }, { lane: 1, a: 2, b: 6, t: "chờ", c: "warn" }, { lane: 1, a: 6.1, b: 12, t: "dùng chung", c: "ok" }] },
      n: { w: "note", at: [1, 2], c: "go", t: "Java chỉ khởi tạo một lớp **một lần**, và chỉ cho một luồng làm việc đó." },
    } },
    hold: { cols: 3, phone: [["1,1", "1,2"], ["2,1"], ["3,1"], ["1,3"]], items: {
      app: { n: "Luồng app", i: "phone", k: "app", at: [1, 1], v: "cần bộ đếm" },
      desk: { n: "Luồng tổng đài", i: "bell", k: "app", at: [1, 2], v: "cần bộ đếm" },
      cls: { n: "Holder", t: "trong OrderNumbers", at: [2, 1, 1, 2], f: [["INSTANCE", "chưa có"]], v: "chạy đúng một lần" },
      one: { n: "Bộ đếm", t: "duy nhất", at: [3, 1, 1, 2], v: "đang tạo", hide: true },
      time: { w: "time", at: [1, 3, 3, 1], title: "Ai làm gì, lúc nào", from: 0, to: 12, lanes: ["Luồng app", "Luồng tổng đài"], spans: [] },
    } },
    next: { cols: 3, phone: [["1,1", "1,2"], ["3,1"]], items: {
      app: { n: "Luồng app", i: "phone", k: "app", at: [1, 1], v: "chờ số đơn" },
      desk: { n: "Luồng tổng đài", i: "bell", k: "app", at: [1, 2], v: "chờ số đơn" },
      one: { n: "Bộ đếm", t: "duy nhất", at: [3, 1, 1, 2], f: [["last", "1000"]], s: "on" },
    } },
    config: { cols: 3, phone: [["1,1", "1,2"], ["3,1"]], items: {
      app: { n: "Luồng app", i: "phone", k: "app", at: [1, 1], v: "cần giờ mở cửa" },
      desk: { n: "Luồng tổng đài", i: "bell", k: "app", at: [1, 2], v: "cần giờ mở cửa" },
      cfg: { n: "AppConfig", i: "gear", at: [3, 1, 1, 2], f: [["instance", "null"], ["khóa", "không ai giữ"], ["số lần đọc", "0"]] },
    } },
    give: { cols: 3, phone: [["1,1"], ["2,1"], ["3,1", "3,2"], ["2,2"]], links: [["out", "src", "has"], ["real", "src", "is"]], items: {
      main: { n: "main", t: "nơi khởi động", k: "app", at: [1, 1], v: "biết tới get()" },
      out: { n: "Checkout", i: "money", at: [2, 1], f: [["numbers", "?"]], v: "không gọi get()" },
      src: { n: "NumberSource", t: "hợp đồng", k: "i", at: [2, 2], v: "next()" },
      real: { n: "OrderNumbers", t: "bộ đếm thật", at: [3, 1], f: [["last", "2000"]], s: "on" },
      fake: { n: "() -> 7", t: "số giả", at: [3, 2], v: "luôn trả về 7", hide: true },
    } },
    servers: { cols: 3, phone: [["1,1", "1,2"], ["3,1"]], items: {
      a: { n: "Máy chủ 1", i: "gear", at: [1, 1], f: [["bộ đếm riêng", "1"]], s: "warn", v: "một tiến trình" },
      b: { n: "Máy chủ 2", i: "gear", at: [1, 2], f: [["bộ đếm riêng", "1"]], s: "warn", v: "một tiến trình" },
      db: { n: "Cơ sở dữ liệu", i: "db", t: "nơi chung", at: [3, 1, 1, 2], v: "sequence phát số đơn", s: "off" },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi có hai bản là **sai**, như hai bộ đếm phát ra số trùng nhau." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Dùng chỉ để khỏi phải truyền tham số thì đó là biến toàn cục đổi tên." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Lỡ có hai bản thì sao?", cols: ["", "Hậu quả", "Số đối tượng"], rows: [["Singleton", "Chương trình **sai**", "Đúng một"], ["Flyweight", "Chỉ **tốn** bộ nhớ", "Mỗi loại một, dùng chung"], ["Prototype", "Đúng như mong muốn", "Càng chép càng nhiều"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "places", wide: true, h: "Đơn đến từ bốn nơi, mỗi đơn cần một số riêng", t: "Bếp gọi số, tài xế đọc số, khách hỏi đơn cũng bằng số. Cả bốn nơi phải lấy số từ **cùng một bộ đếm**.", flows: [
      { f: "one", to: "app", m: "1001", r: true, c: "ok", set: { app: { f: [["đơn số", "1001"]] }, one: { f: [["số cuối", "1001"]] } } },
      { f: "one", to: "desk", m: "1002", r: true, c: "ok", set: { desk: { f: [["đơn số", "1002"]] }, one: { f: [["số cuối", "1002"]] } } },
      { f: "one", to: "web", m: "1003", r: true, c: "ok", set: { web: { f: [["đơn số", "1003"]] }, one: { f: [["số cuối", "1003"]] } } },
      { f: "one", to: "shop", m: "1004", r: true, c: "ok", set: { shop: { f: [["đơn số", "1004"]] }, one: { f: [["số cuối", "1004"]] } } }] },
    { p: 0, b: "own", wide: true, h: "Mỗi nơi một bộ đếm thì đơn đầu tiên của ai cũng là 1001", t: "Hai đơn trùng số là có người nhận nhầm đồ ăn. Ở đây, có hai bộ đếm là **sai**, chứ không chỉ là thừa." },
    { p: 1, b: "race", h: "Khóa constructor lại, ai cần thì gọi get()", t: "Lần gọi đầu thì tạo, các lần sau trả lại cái cũ. Chạy một mình thì đúng hoàn toàn.", code: { src: "java/Before.java#bo-dem", from: "private OrderNumbers()", to: "int next()" }, on: ["private OrderNumbers()", "static OrderNumbers get()"] },
    { p: 1, b: "race", h: "Luồng app thấy chưa có bộ đếm, bắt đầu tạo", t: "Lúc tạo phải đọc số cuối cùng từ cơ sở dữ liệu, nên mất một lúc. Trong lúc đó `instance` **vẫn là null**.", set: { time: { hide: false } }, keep: ["desk", "time"], flows: [
      { f: "app", to: "cls", m: "get()", on: "static OrderNumbers get()" },
      { f: "cls", to: "app", m: "chưa có", r: true, on: "instance != null", c: "warn", set: { app: { v: "thấy null" }, time: { spans: [{ lane: 0, a: 0, b: 2.4, t: "xem", c: "warn" }] } } },
      { f: "cls", to: "c1", m: "new OrderNumbers()", on: "fresh = new OrderNumbers()", set: { app: { v: "đang tạo" }, c1: { hide: false }, time: { spans: [{ lane: 0, a: 0, b: 2.4, t: "xem", c: "warn" }, { lane: 0, a: 2.5, b: 8.4, t: "đang tạo A", c: "go" }] } } }] },
    { p: 1, b: "race", h: "Luồng tổng đài chen vào, cũng thấy chưa có", t: "Giữa lúc **xem** và lúc **tạo xong** không có ai canh. Luồng thứ hai nhìn vào đúng khoảng đó, nên tạo thêm một bộ đếm nữa.", keep: ["app", "c1", "time"], flows: [
      { f: "desk", to: "cls", m: "get()", on: "static OrderNumbers get()" },
      { f: "cls", to: "desk", m: "chưa có", r: true, on: "instance != null", c: "bad", set: { desk: { v: "cũng thấy null" }, time: { spans: [{ lane: 0, a: 0, b: 2.4, t: "xem", c: "warn" }, { lane: 0, a: 2.5, b: 8.4, t: "đang tạo A", c: "go" }, { lane: 1, a: 3.2, b: 5.6, t: "xem", c: "bad" }] } } },
      { f: "cls", to: "c2", m: "new OrderNumbers()", on: "fresh = new OrderNumbers()", c: "bad", set: { desk: { v: "đang tạo" }, c2: { hide: false, s: "bad" }, time: { spans: [{ lane: 0, a: 0, b: 2.4, t: "xem", c: "warn" }, { lane: 0, a: 2.5, b: 8.4, t: "đang tạo A", c: "go" }, { lane: 1, a: 3.2, b: 5.6, t: "xem", c: "bad" }, { lane: 1, a: 5.7, b: 11.6, t: "đang tạo B", c: "bad" }] } } }] },
    { p: 1, b: "twice", h: "Hai bộ đếm ra đời, hai khách cùng cầm số 1001", t: "Constructor khóa kín mà vẫn có hai bản. Ngoài đời, lỗi này có khi cả tháng mới hiện một lần, nên chạy thử trên máy mình luôn đúng.", code: "java/Before.java#hai-luong", flows: [
      { f: "app", to: "c1", m: "next()", on: "fromApp = OrderNumbers.get().next()" },
      { f: "desk", to: "c2", m: "next()", on: "fromDesk = OrderNumbers.get().next()", w: true },
      { f: "c1", to: "app", m: "1001", r: true, c: "bad", on: "đơn số \" + fromApp", set: { c1: { f: [["last", "1001"]] }, app: { s: "bad", v: "đơn số 1001" } }, out: ["before.txt", 1] },
      { f: "c2", to: "desk", m: "1001", r: true, c: "bad", on: ["đơn số \" + fromDesk", "OrderNumbers.created"], set: { c2: { s: "bad", f: [["last", "1001"]] }, desk: { s: "bad", v: "cũng đơn số 1001" } }, out: 3 }] },
    { p: 2, b: "idea", h: "Chỉ một luồng được tạo, luồng tới sau phải chờ", t: "Có thể tự đặt khóa. Nhưng Java đã có sẵn một chỗ chỉ chạy một lần: lúc khởi tạo lớp. Mượn chỗ đó thì ngắn hơn và khó sai hơn.", code: { src: "java/Main.java#holder", from: "private static class Holder", to: "static OrderNumbers get()" }, on: ["class Holder", "INSTANCE = new OrderNumbers()"] },
    { p: 2, b: "hold", h: "Hai luồng cùng gọi get(), chỉ có một bộ đếm ra đời", t: "Lời gọi đầu tiên chạm tới `Holder` nên Java bắt đầu tạo. Luồng tổng đài tới giữa chừng thì **đứng chờ**, không tự tạo thêm.", code: { src: "java/Main.java#holder", to: "static OrderNumbers get()" }, keep: ["time"], flows: [
      { f: "app", to: "cls", m: "get()", on: "static OrderNumbers get()", set: { cls: { f: [["INSTANCE", "đang tạo"]] }, time: { spans: [{ lane: 0, a: 0, b: 6, t: "đang tạo", c: "go" }] } } },
      { f: "desk", to: "cls", m: "get()", on: "static OrderNumbers get()", c: "warn", set: { desk: { v: "đang chờ" }, time: { spans: [{ lane: 0, a: 0, b: 6, t: "đang tạo", c: "go" }, { lane: 1, a: 2, b: 6, t: "chờ", c: "warn" }] } } },
      { f: "cls", to: "one", m: "new OrderNumbers()", on: "INSTANCE = new OrderNumbers()", set: { one: { hide: false, s: "good", v: "đã tạo xong" }, cls: { f: [["INSTANCE", "đã có"]] } } },
      { f: "cls", to: "app", m: "bộ đếm", r: true, c: "ok", set: { app: { v: "đã có bộ đếm" }, time: { spans: [{ lane: 0, a: 0, b: 6, t: "đang tạo", c: "go" }, { lane: 1, a: 2, b: 6, t: "chờ", c: "warn" }, { lane: 0, a: 6.1, b: 11.6, t: "dùng", c: "ok" }] } } },
      { f: "cls", to: "desk", m: "cùng bộ đếm đó", r: true, c: "ok", set: { desk: { v: "cùng bộ đếm đó" }, time: { spans: [{ lane: 0, a: 0, b: 6, t: "đang tạo", c: "go" }, { lane: 1, a: 2, b: 6, t: "chờ", c: "warn" }, { lane: 0, a: 6.1, b: 11.6, t: "dùng", c: "ok" }, { lane: 1, a: 6.1, b: 11.6, t: "dùng chung", c: "ok" }] } }, out: ["expected.txt", 1] }] },
    { p: 2, b: "next", h: "Cùng xin số một lúc: một người 1001, một người 1002", t: "Chỉ có một đối tượng nghĩa là mọi luồng cùng gọi vào nó. `AtomicInteger` gộp đọc, cộng, ghi thành một việc không ai chen vào được.", code: { src: "java/Main.java#holder", from: "static OrderNumbers get()", to: "public int next()" }, flows: [
      { f: "app", to: "one", m: "next()", on: "last.incrementAndGet()" },
      { f: "desk", to: "one", m: "next()", w: true },
      { f: "one", to: "app", m: "1001", r: true, c: "ok", set: { one: { f: [["last", "1001"]] }, app: { v: "đơn số 1001" } } },
      { f: "one", to: "desk", m: "1002", r: true, c: "ok", set: { one: { f: [["last", "1002"]] }, desk: { v: "đơn số 1002" } } }] },
    { p: 2, b: "places", h: "Bốn nơi lấy 1000 số, không số nào trùng", t: "Mỗi nơi lấy 250 số, tất cả từ một bộ đếm. Chương trình đếm lại thì đủ 1000 số khác nhau.", code: "java/Main.java#bon-luong", set: { one: { f: [["last", "1000"]] }, app: { f: [["đã lấy", "0 số"]] }, web: { f: [["đã lấy", "0 số"]] }, desk: { f: [["đã lấy", "0 số"]] }, shop: { f: [["đã lấy", "0 số"]] } }, flows: [
      { f: "app", to: "one", m: "get().next(), 250 lần", on: "k < 250", set: { app: { f: [["đã lấy", "250 số"]] } } },
      { f: "web", to: "one", m: "get().next(), 250 lần", w: true, set: { web: { f: [["đã lấy", "250 số"]] } } },
      { f: "desk", to: "one", m: "get().next(), 250 lần", w: true, set: { desk: { f: [["đã lấy", "250 số"]] } } },
      { f: "shop", to: "one", m: "get().next(), 250 lần", w: true, set: { shop: { f: [["đã lấy", "250 số"]] }, one: { f: [["last", "2000"]], s: "good" } }, out: 2, outc: "ok" }] },
    { p: 2, b: "config", h: "Cách khác trong code cũ: xem, khóa, rồi xem lại", t: "Phải xem lần hai vì trong lúc chờ khóa, luồng khác có thể vừa tạo xong. Biến `instance` phải là `volatile`, thiếu nó là sai.", code: { src: "java/Main.java#kiem-tra-hai-lan", from: "static AppConfig get()", to: "return seen" }, flows: [
      { f: "app", to: "cfg", m: "xem lần 1: null", on: "AppConfig seen = instance" },
      { f: "desk", to: "cfg", m: "xem lần 1: null", w: true, set: { app: { v: "vào khóa trước" }, desk: { v: "chờ khóa" }, cfg: { f: [["instance", "null"], ["khóa", "luồng app giữ"], ["số lần đọc", "0"]] } } },
      { f: "app", to: "cfg", m: "xem lần 2: null, nên tạo", on: ["seen = new AppConfig()", "instance = seen;"], c: "ok", set: { app: { v: "mở cửa lúc 7 giờ" }, cfg: { s: "good", f: [["instance", "đã có"], ["khóa", "không ai giữ"], ["số lần đọc", "1"]] } } },
      { f: "desk", to: "cfg", m: "xem lần 2: đã có", on: ["synchronized", "                seen = instance"], c: "ok", set: { desk: { v: "mở cửa lúc 7 giờ" } }, out: 3 }] },
    { p: 2, b: "give", h: "Checkout nhận bộ đếm từ ngoài, không tự gọi get()", t: "Chỉ nơi khởi động biết tới `get()`. Nhìn constructor của `Checkout` là biết nó cần gì, không có phụ thuộc bị giấu.", code: { src: "java/Main.java#truyen-vao", to: "real.placeOrder()" }, links: [["out", "src", "has"], ["real", "src", "is"]], keep: ["src"], flows: [
      { f: "main", to: "out", m: "new Checkout(bộ đếm)", on: "new Checkout(OrderNumbers.get())", set: { out: { f: [["numbers", "OrderNumbers"]] } } },
      { f: "main", to: "out", m: "placeOrder()", on: "real.placeOrder()" },
      { f: "out", to: "real", m: "next()" },
      { f: "real", to: "out", m: "2001", r: true, c: "ok", set: { real: { f: [["last", "2001"]] } } },
      { f: "out", to: "main", m: "số 2001", r: true, c: "ok", out: 4 }] },
    { p: 3, b: "give", h: "Viết kiểm thử: đưa số giả vào, Checkout giữ nguyên", t: "`Checkout` chỉ biết hợp đồng `NumberSource`, nên một lambda trả về 7 là đủ. Bộ đếm thật **không bị đụng tới**, vẫn ở 2001.", code: { src: "java/Main.java#truyen-vao", from: "Checkout test" }, set: { fake: { hide: false, s: "on" }, real: { s: "off" }, out: { f: [["numbers", "số giả"]], v: "giữ nguyên", s: "good" } }, links: [["out", "src", "has"], ["fake", "src", "is"]], keep: ["real", "src"], flows: [
      { f: "main", to: "out", m: "placeOrder()", on: "test.placeOrder()" },
      { f: "out", to: "fake", m: "next()", c: "alt" },
      { f: "fake", to: "out", m: "7", r: true, c: "ok" },
      { f: "out", to: "main", m: "số 7", r: true, c: "ok", out: 5 }] },
    { p: 3, b: "servers", wide: true, h: "Hai máy chủ là hai bộ đếm: phải nhờ một nơi chung phát số", t: "Singleton chỉ duy nhất trong **một tiến trình**. Lúc này số đơn phải do một nơi chung phát ra, thường là sequence của cơ sở dữ liệu.", flows: [
      { f: "a", to: "db", m: "xin số tiếp theo", c: "alt", set: { db: { s: "good" }, a: { s: "", f: [["bộ đếm riêng", "bỏ"]] } } },
      { f: "b", to: "db", m: "xin số tiếp theo", w: true, c: "alt", set: { b: { s: "", f: [["bộ đếm riêng", "bỏ"]] } } }] },
    { p: 4, b: "end", wide: true, h: "Tạo một lần ở nơi khởi động, rồi truyền cho ai cần", t: "Để mọi nơi tự gọi `get()` thì phụ thuộc bị giấu, bài kiểm thử ảnh hưởng nhau, và muốn thay phải sửa từng chỗ." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với Flyweight", t: "Cả hai đều hạn chế số đối tượng. Hãy hỏi: lỡ có hai bản thì chương trình **sai** hay chỉ **tốn**?", set: { kin: { hide: false } } },
  ],
};
