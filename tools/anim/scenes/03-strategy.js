const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Strategy pattern: delivery fee rules start as a copied if chain that shows one price and charges another, then become objects the order can swap at run time.",
  boards: {
    rules: { cols: 3, items: {
      order: { n: "Order", i: "bill", at: [1, 1], t: "một đơn hàng", f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["phí giao", "?"]] },
      list: { w: "table", at: [2, 1, 2, 1], title: "Các cách tính phí", cols: ["Cách tính", "Công thức", "Đơn này"], rows: [["Theo quãng đường", "12.000đ cho 2 km đầu, thêm 5.000đ mỗi km", "22.000đ"]] },
    } },
    naive: { cols: 3, items: {
      app: { n: "Khách", i: "phone", k: "app", at: [1, 1, 1, 2], v: "hôm nay trời mưa" },
      cart: { n: "Cart", i: "cart", t: "màn hình giỏ hàng", at: [3, 1], s: "off", f: [["phí báo", "?"]] },
      check: { n: "Checkout", i: "money", t: "màn hình thu tiền", at: [3, 2], f: [["phí thu", "?"]] },
    } },
    idea: { cols: 3, phone: [["1,1", "3,1"], ["1,2", "2,2", "3,2"]], links: [["order", "fee", "has"]], items: {
      order: { n: "Order", i: "bill", at: [1, 1], v: "không còn công thức nào" },
      fee: { n: "ShippingFee", t: "hợp đồng", k: "i", at: [3, 1], v: "of(order) trả về phí" },
      dist: { n: "ByDistance", at: [1, 2], v: "theo quãng đường", hide: true }, flat: { n: "FlatFee", at: [2, 2], v: "đồng giá", hide: true }, member: { n: "MemberFee", at: [3, 2], v: "hội viên", hide: true },
    } },
    run: { cols: 3, phone: [["1,1", "2,1"], ["3,1"], ["1,2", "2,2", "3,2"]], links: [["order", "dist"]], items: {
      app: { n: "Ứng dụng", k: "app", at: [1, 1], v: "chọn cách tính" },
      order: { n: "Order", i: "bill", at: [2, 1], f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["giữ", "ByDistance"], ["phải trả", "?"]] },
      dist: { n: "ByDistance", at: [3, 1], v: "theo quãng đường", s: "on" },
      flat: { n: "FlatFee", at: [2, 2], f: [["amount", "15000"]], v: "đồng giá", s: "off" },
      member: { n: "MemberFee", at: [3, 2], v: "hội viên", s: "off" },
      rain: { n: "lambda", at: [1, 2], v: "trời mưa", s: "off", hide: true },
    } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Thêm luật trời mưa thì phải đụng vào đâu?", cols: ["Nơi", "Bản đầu tiên", "Dùng Strategy"], rows: [["Lớp thu tiền", ["sửa", "bad"], ["giữ nguyên", "ok"]], ["Lớp giỏ hàng", ["sửa, và đã bị quên", "bad"], ["giữ nguyên", "ok"]], ["Các luật cũ", ["nằm chung một hàm", "warn"], ["giữ nguyên", "ok"]], ["Nơi chọn cách tính", ["truyền chuỗi \"mua\"", "warn"], ["thêm một dòng", "go"]]] },
      n: { w: "note", at: [1, 2, 2, 1], c: "ok", t: "Thêm cách mới là thêm code mới, không sửa code đang chạy tốt.", hide: true },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi có từ hai cách làm cùng một việc, và danh sách còn dài thêm." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Chỉ có một cách, hoặc hai nhánh `if` ổn định nhiều năm: cứ để một hàm." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Hai mẫu có cùng sơ đồ lớp", cols: ["", "Ai đổi đối tượng bên trong?", "Các đối tượng có biết nhau không?"], rows: [["Strategy", "**Bên ngoài** chọn rồi đưa vào", "Không"], ["State", "Đối tượng **tự chuyển**", "Thường biết trạng thái kế tiếp"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "rules", wide: true, h: "Ngày đầu chỉ có một cách tính phí giao", t: "Món Tới lấy 12.000đ cho 2 km đầu, mỗi km sau đó thêm 5.000đ. Đơn này đi 4 km nên phí là 12.000 + 2 × 5.000 = **22.000đ**.", set: { order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["phí giao", "22000"]] } } },
    { p: 0, b: "rules", wide: true, h: "Rồi các cách tính nối nhau xuất hiện", t: "Khu mới mở thì đồng giá, hội viên được miễn phí, trời mưa thì tính cao hơn. Vẫn **một đơn hàng**, chỉ có **cách tính** là thay đổi liên tục.", set: { order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["phí giao", "tùy cách tính"]] }, list: { rows: [["Theo quãng đường", "12.000đ cho 2 km đầu, thêm 5.000đ mỗi km", "22.000đ"], ["Đồng giá", "15.000đ cho mọi quãng đường", "15.000đ"], ["Hội viên", "Miễn phí khi đơn từ 100.000đ, còn lại 10.000đ", "0đ"], ["Trời mưa", "8.000đ mỗi km", "32.000đ"]], hl: { 1: "go", 2: "go", 3: "go" } } } },
    { p: 1, b: "naive", h: "Cách tự nhiên nhất: mỗi cách tính một nhánh if", t: "Lớp thu tiền có đủ bốn luật. Luật trời mưa vừa được thêm **tuần trước**. Đọc rất dễ hiểu, và chạy đúng.", code: "java/Before.java#checkout", on: "8_000 * km", c: "ok", keep: ["check"] },
    { p: 1, b: "naive", h: "Giỏ hàng cũng cần báo phí, nên có người chép đoạn đó sang", t: "Bản chép có từ trước khi có luật trời mưa. Tuần trước, không ai nhớ tới nó. Hai lớp giờ hiểu luật **khác nhau**.", code: "java/Before.java#cart", on: "return 12_000", c: "warn", set: { cart: { s: "warn" } } },
    { p: 1, b: "naive", h: "Khách xem giỏ hàng: phí 22.000đ", t: "Chuỗi `\"mua\"` không khớp nhánh nào trong bản chép, nên rơi xuống dòng cuối và vẫn ra một con số trông hợp lý.", code: "java/Before.java#cart", flows: [{ f: "app", to: "cart", m: "fee(\"mua\", 120000, 4)", on: "return 12_000", c: "warn" }, { f: "cart", to: "app", m: "22000", r: true, c: "warn", set: { cart: { f: [["phí báo", "22000"]] }, app: { v: "thấy phí 22.000đ" } }, out: ["before.txt", 1] }] },
    { p: 1, b: "naive", h: "Bấm đặt: bị thu 32.000đ", t: "Lớp thu tiền biết luật trời mưa: 8.000 × 4 = 32.000đ. Khách trả nhiều hơn số đã thấy **10.000đ**, mà không dòng code nào báo lỗi.", code: "java/Before.java#checkout", flows: [{ f: "app", to: "check", m: "fee(\"mua\", 120000, 4)", on: "8_000 * km", c: "bad" }, { f: "check", to: "app", m: "32000", r: true, c: "bad", set: { check: { s: "bad", f: [["phí thu", "32000"]] }, app: { s: "bad", v: "sao lại 32.000đ?" } }, out: 2 }] },
    { p: 2, b: "idea", h: "Đưa phần hay đổi ra ngoài đơn hàng", t: "Đơn hàng chỉ cần một câu trả lời: *phí bao nhiêu?* Viết câu hỏi đó thành một **hợp đồng**. Đơn giữ hợp đồng, không giữ công thức.", code: "java/Main.java#hop-dong", on: "int of(Order order)" },
    { p: 2, b: "idea", h: "Mỗi nhánh if thành một lớp nhỏ", t: "Cả ba lớp trả lời cùng một câu hỏi. Lớp nào cần số liệu riêng thì tự giữ, như `FlatFee` giữ `amount`.", code: "java/Main.java#cach-tinh", on: ["class ByDistance", "class FlatFee", "class MemberFee"], set: { dist: { hide: false }, flat: { hide: false }, member: { hide: false } }, links: [["order", "fee", "has"], ["dist", "fee", "is"], ["flat", "fee", "is"], ["member", "fee", "is"]] },
    { p: 2, b: "run", h: "Đơn hàng chuyển câu hỏi cho đối tượng nó đang giữ", t: "`toPay()` không tính phí. Nó hỏi `ByDistance`, nhận 22.000 rồi cộng với tiền món.", code: "java/Main.java#don", flows: [{ f: "app", to: "order", m: "toPay()", on: "int toPay()" }, { f: "order", to: "dist", m: "of(đơn này)", on: "return fee.of(this)" }, { f: "dist", to: "order", m: "22000", r: true, c: "ok" }, { f: "order", to: "app", m: "142000", r: true, c: "ok", set: { order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["giữ", "ByDistance"], ["phải trả", "142000"]] } }, out: ["expected.txt", 1] }] },
    { p: 2, b: "run", h: "Sang khu đồng giá: rút một đối tượng ra, cắm đối tượng khác vào", t: "Đơn hàng vẫn là đơn đó, đang mở. Chỉ có một dòng `setFee` ở nơi gọi, và câu trả lời đổi thành 15.000đ.", code: "java/Main.java#dung", on: "new FlatFee(15_000)", links: [["order", "flat"]], set: { dist: { at: [2, 2], s: "off" }, flat: { at: [3, 1], s: "on" }, order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["giữ", "FlatFee"], ["phải trả", "?"]] } }, flows: [{ f: "order", to: "flat", m: "of(đơn này)" }, { f: "flat", to: "order", m: "15000", r: true, c: "ok", set: { order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["giữ", "FlatFee"], ["phải trả", "135000"]] } }, out: 2 }] },
    { p: 2, b: "run", h: "Khách là hội viên: lại đổi, lớp Order vẫn y nguyên", t: "`MemberFee` xem tổng tiền món. Từ 100.000đ thì miễn phí, nên khách trả đúng 120.000đ.", code: "java/Main.java#dung", on: "new MemberFee()", links: [["order", "member"]], set: { flat: { at: [3, 2], s: "off" }, member: { at: [3, 1], s: "on" }, order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["giữ", "MemberFee"], ["phải trả", "?"]] } }, flows: [{ f: "order", to: "member", m: "of(đơn này)" }, { f: "member", to: "order", m: "0", r: true, c: "ok", set: { order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["giữ", "MemberFee"], ["phải trả", "120000"]] } }, out: 3 }] },
    { p: 3, b: "run", h: "Trời mưa: thêm luật mới bằng một dòng", t: "Hợp đồng chỉ có một hàm nên viết lambda là đủ, không cần thêm lớp. Phí ra **32.000đ**, và mọi màn hình cùng hỏi `order.fee()` nên không thể lệch nhau.", code: "java/Main.java#dung", on: "8_000 * o.km()", c: "alt", links: [["order", "rain"]], set: { member: { at: [1, 2], s: "off" }, rain: { hide: false, at: [3, 1], s: "new" }, order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["giữ", "lambda"], ["phải trả", "?"]] } }, flows: [{ f: "order", to: "rain", m: "of(đơn này)", c: "alt" }, { f: "rain", to: "order", m: "32000", r: true, c: "ok", set: { order: { f: [["tiền món", "120000"], ["quãng đường", "4 km"], ["giữ", "lambda"], ["phải trả", "152000"]] } }, out: 4 }] },
    { p: 3, b: "cmp", wide: true, h: "Bao nhiêu nơi phải sửa cho một luật mới?", t: "Bản đầu tiên phải sửa hai lớp đang chạy, và đã quên mất một. Dùng Strategy thì chỉ nơi chọn cách tính có thêm một dòng.", set: { n: { hide: false } } },
    { p: 4, b: "end", wide: true, h: "Cái giá: thêm nhiều lớp nhỏ, và vẫn phải có nơi chọn", t: "Câu hỏi \"dùng cách nào?\" không biến mất, nó chỉ dời ra ngoài đơn hàng. Hãy gom việc chọn về **một nơi**." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với State", t: "Sơ đồ lớp của hai mẫu gần như một. Hãy hỏi: **ai đổi** đối tượng bên trong?", set: { kin: { hide: false } } },
  ],
};
