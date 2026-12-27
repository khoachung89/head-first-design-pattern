const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Builder pattern: a long constructor lets two strings swap places unnoticed, then a builder collects named parts and hands over a finished order only at build().",
  boards: {
    need: { cols: 3, items: {
      order: { n: "Order", i: "bill", at: [1, 1], t: "một đơn hàng", f: [["bắt buộc", "2 phần"], ["tùy chọn", "0 phần"]] },
      list: { w: "table", at: [2, 1, 2, 1], title: "Một đơn có những gì?", cols: ["Phần", "Ví dụ", "Có bắt buộc không?"], rows: [["Địa chỉ", "12 Lê Lợi", "có"], ["Món ăn", "2 phở bò", "có"]] },
    } },
    ctor: { cols: 3, items: {
      app: { n: "Nơi tạo đơn", k: "app", at: [1, 1], v: "gọi new Order" },
      slots: { w: "table", at: [2, 1, 2, 1], title: "Constructor của Order", cols: ["Ô", "Kiểu", "Truyền vào"], rows: [["1. address", "String", "?"], ["2. total", "int", "?"], ["3. note", "String", "?"], ["4. voucher", "String", "?"], ["5. time", "String", "?"], ["6. utensils", "boolean", "?"], ["7. giftTo", "String", "?"]] },
    } },
    wrong: { cols: 3, items: {
      order: { n: "Order", i: "bill", at: [1, 1, 1, 3], f: [["note", "GIAM20"], ["voucher", "Ít hành"], ["total", "120000"]], v: "hai ô đang nằm ngược", s: "bad" },
      cook: { n: "Bếp", i: "cook", at: [3, 1], v: "chờ lời dặn" },
      sale: { n: "Mã giảm giá", i: "gift", at: [3, 2], v: "chờ mã" },
      guest: { n: "Khách", i: "user", at: [3, 3], v: "chờ số tiền" },
    } },
    idea: { cols: 3, phone: [["1,1", "3,1"], ["1,2"]], items: {
      b: { n: "Order.Builder", t: "đang gom", at: [1, 1], v: "sửa thoải mái", s: "on" },
      order: { n: "Order", i: "bill", t: "đã xong", at: [3, 1], v: "không đổi nữa", s: "good" },
      two: { w: "table", at: [1, 2, 3, 1], title: "Hai giai đoạn, hai kiểu dữ liệu", cols: ["", "Order.Builder", "Order"], rows: [["Được thiếu phần không?", "Được", "Không"], ["Sửa được không?", "Được", "Không"], ["Ra đời lúc nào?", "Ngay từ đầu", "Khi gọi `build()`"]] },
    } },
    run: { cols: 3, items: {
      app: { n: "Ứng dụng", i: "phone", k: "app", at: [1, 1], v: "gọi từng phần" },
      b: { w: "table", at: [2, 1], title: "Order.Builder", rows: [["address", "?"], ["lines", "?"], ["voucher", "null"], ["note", "null"], ["time", "null"], ["utensils", "false"], ["giftTo", "null"]] },
      order: { n: "Order", i: "bill", at: [3, 1], f: [["tiền món", "?"], ["giảm", "?"], ["phải trả", "?"]], v: "đang tạo", hide: true },
    } },
    lunch: { cols: 3, phone: [["1,1", "1,2"], ["2,1"]], items: {
      app: { n: "Ứng dụng", k: "app", at: [1, 1], v: "cần 10 phần cơm trưa" },
      recipe: { n: "officeLunch", t: "công thức có sẵn", at: [1, 2], v: "trả về builder", s: "on" },
      b: { w: "table", at: [2, 1, 2, 2], title: "Order.Builder", rows: [["address", "?"], ["lines", "?"], ["time", "null"], ["utensils", "false"], ["note", "null"]] },
    } },
    guard: { cols: 3, phone: [["1,1"], ["3,1", "3,2"]], items: {
      app: { n: "Ứng dụng", k: "app", at: [1, 1, 1, 2], v: "gọi build()" },
      none: { n: "Order.Builder", t: "quên món", at: [3, 1], f: [["lines", "trống"], ["note", "Ít hành"]] },
      small: { n: "Order.Builder", t: "đơn nhỏ", at: [3, 2], f: [["lines", "1 x Trà đá"], ["tiền món", "5000"], ["voucher", "GIAM20"]] },
    } },
    more: { cols: 3, phone: [["1,1", "1,2", "1,3"], ["2,1"], ["3,1"]], links: [["a", "b"], ["c", "b"], ["d", "b"]], items: {
      a: { n: "Đơn gọn", t: "lời gọi cũ", at: [1, 1], v: "giữ nguyên", s: "good" },
      c: { n: "Đơn đủ thứ", t: "lời gọi cũ", at: [1, 2], v: "giữ nguyên", s: "good" },
      d: { n: "Cơm trưa", t: "lời gọi cũ", at: [1, 3], v: "giữ nguyên", s: "good" },
      b: { w: "stack", at: [2, 1, 1, 3], title: "Order.Builder", rows: ["address, lines", "note, time", "voucher, giftTo", "utensils", ["thuộc tính mới", "alt"], ["hàm mới, có tên", "alt"]] },
      order: { w: "stack", at: [3, 1, 1, 3], title: "Order", rows: ["address, lines", "note, time", "voucher, giftTo", "utensils", ["thuộc tính mới", "alt"]] },
    } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Đơn có thêm một phần tùy chọn thì sao?", cols: ["Nơi", "Constructor dài", "Dùng Builder"], rows: [["Lớp Order", ["dài thêm một ô", "warn"], ["thêm một thuộc tính", "go"]], ["Lớp Builder", "không có", ["thêm một thuộc tính, một hàm", "go"]], ["Lời gọi không cần phần mới", ["vẫn phải thêm null", "bad"], ["giữ nguyên", "ok"]], ["Hai phần cùng kiểu", ["dễ đổi chỗ, không ai báo", "bad"], ["gọi bằng tên, khó lẫn", "ok"]]] },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi đối tượng có nhiều phần tùy chọn, hoặc các phần được gom dần ở nhiều nơi." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Chỉ có hai ba phần khác kiểu, hoặc ngôn ngữ có tham số đặt tên: thường không cần builder." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Ba mẫu cùng tạo đối tượng", cols: ["", "Đã có gì trong tay?", "Lo việc gì?"], rows: [["Builder", "Chưa có gì", "Ghép **từng phần**, qua nhiều lời gọi"], ["Prototype", "Một đối tượng đã có", "**Chép** rồi sửa vài chỗ"], ["Factory Method", "Chưa có gì", "Quyết định tạo **loại nào**, xong trong một lời gọi"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "need", wide: true, h: "Đơn đầu tiên chỉ cần địa chỉ và món ăn", t: "Tạo một đơn là gọi constructor với hai tham số. Đọc là hiểu ngay." },
    { p: 0, b: "need", wide: true, h: "Rồi đơn có thêm năm phần không bắt buộc", t: "Hầu hết đơn chỉ dùng một hai phần trong số đó. Đơn vẫn là một đối tượng, chỉ có việc **tạo ra nó** ngày càng rối.", set: { order: { f: [["bắt buộc", "2 phần"], ["tùy chọn", "5 phần"]] }, list: { rows: [["Địa chỉ", "12 Lê Lợi", "có"], ["Món ăn", "2 phở bò", "có"], ["Ghi chú cho bếp", "Ít hành", "không"], ["Mã giảm giá", "GIAM20", "không"], ["Giờ hẹn", "18:30", "không"], ["Dụng cụ ăn", "có", "không"], ["Quà cho bạn", "Lan", "không"]], hl: { 2: "go", 3: "go", 4: "go", 5: "go", 6: "go" } } } },
    { p: 1, b: "ctor", h: "Mỗi phần mới, constructor dài thêm một ô", t: "Bảy ô chỉ phân biệt nhau bằng **vị trí**. Để ý ô 3 và ô 4: cùng kiểu `String`, nằm sát nhau.", code: { src: "java/Before.java#don", from: "Order(String address, int total) {", to: "String time, boolean utensils, String giftTo" }, on: ["String note, String voucher", "String time, boolean utensils"], c: "warn", set: { slots: { hl: { 2: "warn", 3: "warn" } } } },
    { p: 1, b: "ctor", h: "Người viết nhớ nhầm, hai ô chữ bị đổi chỗ", t: "Khách dặn \"Ít hành\" và nhập mã `GIAM20`. Hai chuỗi đứng ngược nhau vẫn đúng kiểu, nên trình biên dịch không nói gì.", code: "java/Before.java#goi", set: { slots: { hl: {} } }, flows: [{ f: "app", to: "slots", m: "new Order(7 giá trị)", on: "new Order(", c: "bad", set: { slots: { rows: [["1. address", "String", "\"12 Lê Lợi\""], ["2. total", "int", "120000"], ["3. note", "String", "\"GIAM20\""], ["4. voucher", "String", "\"Ít hành\""], ["5. time", "String", "null"], ["6. utensils", "boolean", "true"], ["7. giftTo", "String", "null"]], hl: { 2: "bad", 3: "bad" } } } }] },
    { p: 1, b: "wrong", h: "Bếp nhận lời dặn GIAM20, khách mất 20.000đ", t: "Không có mã nào tên là \"Ít hành\" nên không được giảm. Khách trả đủ **120.000đ** thay vì 100.000đ, và không dòng nào báo lỗi.", code: { src: "java/Before.java", from: "void print()", to: "Khách trả" }, flows: [
      { f: "order", to: "cook", m: "note = GIAM20", on: "Bếp đọc ghi chú", c: "bad", set: { cook: { s: "bad", v: "\"GIAM20\" là dặn gì?" } }, out: ["before.txt", 1] },
      { f: "order", to: "sale", m: "voucher = Ít hành", on: "Mã giảm giá", c: "bad", set: { sale: { s: "bad", v: "không có mã này" } }, out: 2 },
      { f: "order", to: "guest", m: "120000", on: "Khách trả", c: "bad", set: { guest: { s: "bad", v: "trả 120.000đ" } }, out: 3 }] },
    { p: 2, b: "idea", h: "Tách làm hai: gom từng phần trước, giao đơn sau", t: "Lúc đang gom thì được phép dở dang, nên cho nó một kiểu riêng là `Order.Builder`. Constructor của `Order` là `private` và chỉ nhận một builder.", code: { src: "java/Main.java#don", to: "static Builder to" }, on: "private Order(Builder b)", keep: ["two"], flows: [{ f: "b", to: "order", m: "build()", c: "ok" }] },
    { p: 2, b: "run", h: "Đơn gọn: chỉ nhắc tới phần mình cần", t: "Địa chỉ là phần bắt buộc nên `Order.to` đòi ngay từ đầu. Không còn dãy `null` nào ở nơi gọi.", code: { src: "java/Main.java#dung", from: "show(\"Đơn gọn\"", to: ".build());" }, flows: [
      { f: "app", to: "b", m: "Order.to(\"12 Lê Lợi\")", on: "Order.to(", set: { b: { rows: [["address", ["12 Lê Lợi", "go"]], ["lines", "trống"], ["voucher", "null"], ["note", "null"], ["time", "null"], ["utensils", "false"], ["giftTo", "null"]] } } },
      { f: "app", to: "b", m: "dish(\"Phở bò\", 60000, 2)", on: ".dish(", set: { b: { rows: [["address", ["12 Lê Lợi", "go"]], ["lines", ["2 x Phở bò", "go"]], ["voucher", "null"], ["note", "null"], ["time", "null"], ["utensils", "false"], ["giftTo", "null"]] } } },
      { f: "app", to: "b", m: "build()", on: ".build()" },
      { f: "b", to: "order", m: "new Order(this)", c: "ok", set: { order: { hide: false, s: "good", f: [["tiền món", "120000"], ["giảm", "0"], ["phải trả", "120000"]], v: "xong, không đổi nữa" } }, out: ["expected.txt", 1] }] },
    { p: 2, b: "run", reset: true, h: "Đơn đủ thứ: nhập mã trước khi chọn món cũng được", t: "Mỗi lời gọi điền một phần rồi trả về chính builder để gọi tiếp. Phiếu đang dở nên chưa vội báo lỗi, và **chưa có đơn nào** ra đời.", code: { src: "java/Main.java#dung", from: "show(\"Đơn đủ thứ\"", to: ".build());" }, on: "Order.to(", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", "trống"], ["voucher", "null"], ["note", "null"], ["time", "null"], ["utensils", "false"], ["giftTo", "null"]] } }, flows: [
      { f: "app", to: "b", m: "voucher(\"GIAM20\")", on: ".voucher(", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", "trống"], ["voucher", ["GIAM20", "go"]], ["note", "null"], ["time", "null"], ["utensils", "false"], ["giftTo", "null"]] } } },
      { f: "app", to: "b", m: "dish(\"Phở bò\", 60000, 2)", on: ".dish(\"Phở bò\"", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", ["2 x Phở bò", "go"]], ["voucher", ["GIAM20", "go"]], ["note", "null"], ["time", "null"], ["utensils", "false"], ["giftTo", "null"]] } } },
      { f: "app", to: "b", m: "dish(\"Trà đá\", 5000, 1)", on: ".dish(\"Trà đá\"", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", ["2 x Phở bò, 1 x Trà đá", "go"]], ["voucher", ["GIAM20", "go"]], ["note", "null"], ["time", "null"], ["utensils", "false"], ["giftTo", "null"]] } } }] },
    { p: 2, b: "run", h: "Phần nào cũng gọi bằng tên nên không còn lẫn chỗ", t: "Chữ \"Ít hành\" đi qua hàm `note`, nên nó chỉ có thể vào ô `note`. Gọi trước hay gọi sau đều như nhau.", flows: [
      { f: "app", to: "b", m: "note(\"Ít hành\")", on: ".note(", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", "2 x Phở bò, 1 x Trà đá"], ["voucher", "GIAM20"], ["note", ["Ít hành", "go"]], ["time", "null"], ["utensils", "false"], ["giftTo", "null"]] } } },
      { f: "app", to: "b", m: "at(\"18:30\")", on: ".at(", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", "2 x Phở bò, 1 x Trà đá"], ["voucher", "GIAM20"], ["note", ["Ít hành", "go"]], ["time", ["18:30", "go"]], ["utensils", "false"], ["giftTo", "null"]] } } },
      { f: "app", to: "b", m: "utensils()", on: ".utensils(", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", "2 x Phở bò, 1 x Trà đá"], ["voucher", "GIAM20"], ["note", ["Ít hành", "go"]], ["time", ["18:30", "go"]], ["utensils", ["true", "go"]], ["giftTo", "null"]] } } },
      { f: "app", to: "b", m: "giftTo(\"Lan\")", on: ".giftTo(", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", "2 x Phở bò, 1 x Trà đá"], ["voucher", "GIAM20"], ["note", ["Ít hành", "go"]], ["time", ["18:30", "go"]], ["utensils", ["true", "go"]], ["giftTo", ["Lan", "go"]]] } } }] },
    { p: 2, b: "run", h: "Tới build() mới kiểm tra cả phiếu và giao ra đơn thật", t: "Luật \"mã cần đơn từ 100.000đ\" dính tới cả mã lẫn món, nên chỉ kiểm được khi đã đủ mọi phần. Đơn 125.000đ, trừ 20.000đ, còn **105.000đ**.", code: "java/Main.java#build", set: { b: { rows: [["address", "12 Lê Lợi"], ["lines", "2 x Phở bò, 1 x Trà đá"], ["voucher", "GIAM20"], ["note", "Ít hành"], ["time", "18:30"], ["utensils", "true"], ["giftTo", "Lan"]] } }, flows: [
      { f: "app", to: "b", m: "build()", on: "Order build()" },
      { f: "b", to: "order", m: "new Order(this)", on: "new Order(this)", set: { order: { hide: false, v: "chờ kiểm tra" } } },
      { f: "b", to: "order", m: "có món chưa? tổng?", on: ["order.lines.isEmpty()", "order.subtotal() < 100_000"] },
      { f: "order", to: "b", m: "có món, tổng 125000", r: true, c: "ok", set: { order: { f: [["tiền món", "125000"], ["giảm", "20000"], ["phải trả", "105000"]] } } },
      { f: "b", to: "app", m: "đơn hoàn chỉnh", r: true, on: "return order", c: "ok", set: { order: { s: "good", v: "xong, không đổi nữa" } }, out: 2 }] },
    { p: 2, b: "lunch", h: "Cơm trưa văn phòng: công thức điền sẵn, nơi gọi thêm ghi chú", t: "`officeLunch` trả về **builder** chứ không trả về đơn, nên nơi gọi vẫn thêm được ghi chú trước khi `build()`.", code: "java/Main.java#cong-thuc", flows: [
      { f: "app", to: "recipe", m: "officeLunch(…, 10)", on: "static Order.Builder officeLunch" },
      { f: "recipe", to: "b", m: "dish().at().utensils()", on: "return Order.to(address)", set: { b: { rows: [["address", ["99 Hai Bà Trưng", "go"]], ["lines", ["10 x Cơm gà", "go"]], ["time", ["11:30", "go"]], ["utensils", ["true", "go"]], ["note", "null"]] } } },
      { f: "recipe", to: "app", m: "builder", r: true, c: "ok" },
      { f: "app", to: "b", m: "note(\"Để ở lễ tân\")", set: { b: { rows: [["address", "99 Hai Bà Trưng"], ["lines", "10 x Cơm gà"], ["time", "11:30"], ["utensils", "true"], ["note", ["Để ở lễ tân", "go"]]] } } },
      { f: "app", to: "b", m: "build()" },
      { f: "b", to: "app", m: "đơn 450000", r: true, c: "ok", set: { app: { v: "nhận đơn 450.000đ" } }, out: 3 }] },
    { p: 2, b: "guard", h: "Đơn quên món, đơn quá nhỏ: bị chặn ngay ở build()", t: "Cả hai phiếu đều sai, và không phiếu nào thành đơn. Đơn hỏng không lọt được vào bếp.", code: "java/Main.java#build", flows: [
      { f: "app", to: "none", m: "build()", on: "order.lines.isEmpty()" },
      { f: "none", to: "app", m: "đơn chưa có món nào", r: true, on: "đơn chưa có món nào", c: "bad", set: { none: { s: "bad", v: "không thành đơn" } }, out: 4 },
      { f: "app", to: "small", m: "build()", on: "order.subtotal() < 100_000" },
      { f: "small", to: "app", m: "cần đơn từ 100000đ", r: true, on: "cần đơn từ 100000đ", c: "bad", set: { small: { s: "bad", v: "không thành đơn" } }, out: 5 }] },
    { p: 3, b: "more", wide: true, h: "Đơn có thêm một phần tùy chọn: lời gọi cũ đứng yên", t: "Thêm một thuộc tính ở cả hai lớp và một hàm có tên trong builder. Ai không cần phần mới thì không phải nhắc tới nó." },
    { p: 3, b: "cmp", wide: true, h: "Với constructor dài, lời gọi nào tới nó cũng phải thêm một ô", t: "Builder không miễn phí: ở Java, mỗi thuộc tính phải khai báo hai lần. Đổi lại, chỗ phải sửa nằm gọn trong hai lớp." },
    { p: 4, b: "end", wide: true, h: "Có tham số đặt tên thì thường không cần builder", t: "C# và Python gọi được `voucher: \"GIAM20\"` hay `voucher=\"GIAM20\"` ngay ở constructor. Java và Rust không có, nên ở đó builder rất phổ biến." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với Prototype và Factory Method", t: "Lời gọi nối đuôi nhau chưa chắc là Builder. Hãy tìm **hàm kết thúc**, nơi phần dở dang biến thành đối tượng hoàn chỉnh.", set: { kin: { hide: false } } },
  ],
};
