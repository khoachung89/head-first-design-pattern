/* the trees of the three sentences; every node takes [colour, value], a node without one is still waiting */
const T = (list, m = {}) => ({ nodes: list.map(([id, p, t]) => ({ id, p, t, c: (m[id] || ["off"])[0], v: (m[id] || [0, "?"])[1] || "?" })) });
const ONE = [["and", null, "và"], ["sum", "and", "tổng >= 150000"], ["area", "and", "khu = Q1"]];
const TWO = [["or", null, "hoặc"], ["rank", "or", "hạng = vàng"], ["and", "or", "và"], ["sum", "and", "tổng >= 150000"], ["area", "and", "khu = Q1"]];
const TRI = [["and", null, "và"], ["or", "and", "hoặc"], ["rank", "or", "hạng = vàng"], ["sum", "or", "tổng >= 150000"], ["area", "and", "khu = Q1"]];
const YES = ["ok", "đúng"], NO = ["warn", "sai"], SKIP = ["off", "không hỏi"], ASK = ["go", "?"];
const RUN = (list) => ({ cols: 3, phone: [["2,1", "3,1"], ["1,2"], ["1,1"]], items: {
  app: { n: "Ứng dụng", i: "screen", k: "app", at: [1, 1], v: "giữ đối tượng ở gốc cây" },
  a: { n: "Đơn A", i: "bill", at: [2, 1], f: [["tổng", "180000"], ["khu", "Q1"], ["hạng", "thường"]] },
  b: { n: "Đơn B", i: "bill", at: [3, 1], f: [["tổng", "120000"], ["khu", "Q3"], ["hạng", "vàng"]] },
  tree: { w: "tree", at: [1, 2, 3, 1], title: "Cây luật", ...T(list) },
} });
const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Interpreter pattern: a promotion rule kept twice drifts apart, then the written sentence becomes a tree of small objects whose answers rise from the leaves to the root.",
  boards: {
    weeks: { cols: 3, phone: [["1,1"], ["2,1"], ["1,2"]], items: {
      mk: { n: "Tiếp thị", i: "user", k: "app", at: [1, 1], v: "mỗi tuần một chương trình" },
      list: { w: "table", at: [2, 1, 2, 1], title: "Điều kiện được giảm giá", cols: ["Khi nào", "Điều kiện"], rows: [["Tuần này", "Đơn từ 200.000đ **và** ở Quận 1"]] },
      bits: { w: "cells", at: [1, 2, 3, 1], title: "Tháo ra thì chỉ có vài mẩu quen thuộc", rows: [{ l: "Nhìn vào đơn", c: [["tổng tiền", "go"], ["số km", "go"], ["khu vực", "go"], ["hạng khách", "go"]] }, { l: "Để ghép lại", c: [["và", "alt"], ["hoặc", "alt"]] }], hide: true },
    } },
    naive: { cols: 3, phone: [["1,1", "3,1"], ["1,2", "3,2"]], items: {
      mk: { n: "Tiếp thị", i: "user", k: "app", at: [1, 1] },
      page: { n: "Trang quản trị", i: "screen", t: "chữ cho người đọc", at: [3, 1], f: [["mức", "200000"], ["khu", "Q1"]] },
      order: { n: "Khách", i: "bill", k: "app", at: [1, 2], v: "đơn 180.000đ ở Q1" },
      promo: { n: "Promotions", i: "gear", t: "luật thật, trong code", at: [3, 2], f: [["mức", "200000"], ["khu", "Q1"]] },
    } },
    idea: { cols: 3, phone: [["2,1"], ["1,2", "3,2"], ["2,2"]], links: [["least", "rule", "is"], ["is", "rule", "is"]], items: {
      rule: { n: "Rule", t: "hợp đồng của mẩu câu", k: "i", at: [2, 1], v: "đơn này có thỏa không?" },
      least: { n: "AtLeast", t: "so một con số", at: [1, 2], v: "tổng >= 150000" },
      is: { n: "Is", t: "so một mẩu chữ", at: [3, 2], v: "khu = Q1" },
      pair: { n: "And, Or", t: "ghép hai mẩu", at: [2, 2], f: [["left", "Rule"], ["right", "Rule"]], hide: true },
    } },
    parse: { cols: 3, phone: [["1,1", "3,1"], ["1,2"]], items: {
      app: { n: "Ứng dụng", i: "screen", k: "app", at: [1, 1], v: "có một câu chữ" },
      parser: { n: "Parser", i: "gear", t: "bộ đọc câu", at: [3, 1], f: [["đang đọc", "?"]] },
      tree: { w: "tree", at: [1, 2, 3, 1], title: "Cây luật", nodes: [], hide: true },
    } },
    walk: { cols: 3, phone: [["1,1", "2,1"], ["1,2", "3,2"]], links: [["and", "sum", "has"], ["and", "area", "has"]], items: {
      app: { n: "Ứng dụng", i: "screen", k: "app", at: [1, 1], v: "hỏi đơn A" },
      and: { n: "và", t: "And", at: [2, 1], v: "?" },
      sum: { n: "tổng >= 150000", t: "AtLeast", at: [1, 2], v: "?" },
      area: { n: "khu = Q1", t: "Is", at: [3, 2], v: "?" },
    } },
    two: RUN(TWO),
    tri: RUN(TRI),
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Đổi luật khuyến mãi thì phải đụng vào đâu?", cols: ["Nơi", "Bản đầu tiên", "Dùng Interpreter"], rows: [["Câu trên trang quản trị", ["sửa, nhưng máy không hiểu", "bad"], ["sửa, và đó là luật thật", "go"]], ["Code tính khuyến mãi", ["sửa, chờ phát hành", "bad"], ["giữ nguyên", "ok"]], ["Bộ đọc câu", ["chưa có", "off"], ["giữ nguyên", "ok"]], ["Bốn lớp `AtLeast`, `Is`, `And`, `Or`", ["chưa có", "off"], ["giữ nguyên, chỉ ghép khác đi", "ok"]]] },
    } },
    wrong: { cols: 3, phone: [["1,1", "3,1"]], items: {
      mk: { n: "Tiếp thị", i: "user", k: "app", at: [1, 1], v: "gõ: tuổi >= 18" },
      parser: { n: "Parser", i: "gear", t: "bộ đọc câu", at: [3, 1], f: [["biết số", "tổng, km"], ["biết chữ", "khu, hạng"]] },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Tự viết khi ngữ pháp chỉ vài dòng, và luật đổi nhanh hơn nhịp phát hành." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Vài ô nhập liệu là đủ thì dừng ở đó. Cần hơn nữa thì thử một thư viện có sẵn trước." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Cùng một cái cây, ba mẫu", cols: ["Mẫu", "Lo phần nào?"], rows: [["Composite", "Xếp đối tượng thành cây, lá và nhóm trả lời như nhau"], ["Interpreter", "Cũng là cây đó, mỗi nút là **một mẩu của câu**"], ["Visitor", "Dùng khi có thêm nhiều việc trên cùng cái cây"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "weeks", wide: true, h: "Mỗi tuần Món Tới có một điều kiện giảm giá mới", t: "Lần nào tiếp thị cũng phải nhờ lập trình viên sửa code rồi chờ phát hành. Có lần, khuyến mãi bữa trưa lên được app thì đã ba giờ chiều." },
    { p: 0, b: "weeks", wide: true, h: "Các mẩu thì quen thuộc, chỉ có cách ghép là đổi", t: "Điều kiện nào cũng xoay quanh tổng tiền, số km, khu vực, hạng khách. Người ta chỉ nối chúng lại bằng chữ \"và\", chữ \"hoặc\".", set: { list: { rows: [["Tuần này", "Đơn từ 200.000đ **và** ở Quận 1"], ["Tuần sau", "Khách hạng vàng, **hoặc** đơn từ 150.000đ"], ["Tuần sau nữa", "Chưa ai biết"]], hl: { 1: "go", 2: "go" } }, bits: { hide: false } } },
    { p: 1, b: "naive", h: "Một luật được ghi ở hai nơi", t: "Câu trên trang quản trị chỉ để người đọc. Luật thật nằm trong code, do lập trình viên viết lại bằng tay.", code: "java/Before.java#luat", on: "200_000" },
    { p: 1, b: "naive", h: "Tiếp thị hạ mức xuống 150.000đ, rồi bấm lưu", t: "Câu trên màn hình đã đổi, nên họ tin là xong. Trong code, con số vẫn là **200.000**.", keep: ["promo"], on: "200_000", c: "warn", flows: [{ f: "mk", to: "page", m: "tổng >= 150000", c: "go", set: { page: { s: "good", f: [["mức", "150000"], ["khu", "Q1"]] }, promo: { s: "warn" } }, out: ["before.txt", 1] }] },
    { p: 1, b: "naive", h: "Đơn 180.000đ thỏa câu trên màn hình, mà không được giảm", t: "Hai nơi cùng nói về một luật, và chúng nói khác nhau. Không có dòng code nào báo lỗi.", keep: ["page"], flows: [{ f: "order", to: "promo", m: "applies(TRUA-Q1, đơn)", on: "case \"TRUA-Q1\"" }, { f: "promo", to: "order", m: "false", r: true, c: "bad", on: "200_000", set: { promo: { s: "bad" }, order: { s: "bad", v: "sao không được giảm?" } }, out: 2 }] },
    { p: 2, b: "idea", h: "Cho máy hiểu chính câu đó: mỗi mẩu câu là một đối tượng", t: "Mẩu nào cũng trả lời cùng một câu hỏi: *đơn này có thỏa không?* Hai mẩu nhỏ nhất chỉ cần nhìn vào đơn là trả lời được ngay.", code: { src: "java/Main.java#luat", from: "interface Rule", to: "equals(text)" }, on: ["record AtLeast", "record Is"] },
    { p: 2, b: "idea", h: "Chữ \"và\", chữ \"hoặc\" cũng là đối tượng, giữ hai mẩu khác", t: "`And` hỏi hai bên rồi gộp câu trả lời. Hai bên là `Rule` bất kỳ, nên có thể là một mẩu nhỏ, hoặc cả một câu ghép khác.", code: { src: "java/Main.java#luat", from: "record And", to: "|| right" }, on: ["left.matches(o) && right", "left.matches(o) || right"], set: { pair: { hide: false } }, links: [["least", "rule", "is"], ["is", "rule", "is"], ["pair", "rule", "is"]] },
    { p: 2, b: "parse", h: "Bộ đọc đổi câu chữ thành cây", t: "Nó đọc từng mẩu từ trái sang phải. Hai mẩu nhỏ thành hai lá, gặp chữ \"và\" thì gắn hai lá đó vào một nút.", code: { src: "java/Main.java#doc-cau", from: "private Rule group()", to: "không hiểu" }, flows: [{ f: "app", to: "parser", m: "parse(câu)", on: "private Rule group()", set: { parser: { f: [["đang đọc", "tổng >= 150000"]] } } }, { f: "parser", to: "tree", m: "new AtLeast(tổng, 150000)", on: "return new AtLeast", set: { parser: { f: [["đang đọc", "và khu = Q1"]] }, tree: { hide: false, nodes: [{ id: "sum", p: null, t: "tổng >= 150000", c: "go" }] } } }, { f: "parser", to: "tree", m: "new Is(khu, Q1)", on: "return new Is", set: { tree: { nodes: [{ id: "sum", p: null, t: "tổng >= 150000", c: "go" }, { id: "area", p: null, t: "khu = Q1", c: "go" }] } } }, { f: "parser", to: "tree", m: "new And(left, right)", on: "new And(left", set: { tree: { nodes: ONE.map(([id, p, t]) => ({ id, p, t, c: "go" })) }, parser: { f: [["đang đọc", "hết câu"]] } } }, { f: "parser", to: "app", m: "nút \"và\" ở gốc", r: true, c: "ok", set: { app: { v: "giữ gốc cây" } } }] },
    { p: 2, b: "walk", h: "Hỏi gốc cây: hai lá trả lời trước, rồi gốc gộp lại", t: "Đơn A là 180.000đ ở Q1. Cả hai lá đều đúng nên \"và\" cũng đúng. Lần này câu trên màn hình **chính là** luật đang chạy.", code: { src: "java/Main.java#luat", from: "record AtLeast", to: "left.matches(o) && right" }, out: ["expected.txt", 1], flows: [{ f: "app", to: "and", m: "matches(đơn A)", set: { and: { s: "on" } } }, { f: "and", to: "sum", m: "matches(đơn A)", on: "left.matches(o) && right" }, { f: "sum", to: "and", m: "đúng", r: true, c: "ok", on: ">= min", set: { sum: { s: "good", v: "đúng, 180000 đủ mức" } } }, { f: "and", to: "area", m: "matches(đơn A)", on: "left.matches(o) && right" }, { f: "area", to: "and", m: "đúng", r: true, c: "ok", on: "equals(text)", set: { area: { s: "good", v: "đúng, khu là Q1" } } }, { f: "and", to: "app", m: "đúng", r: true, c: "ok", on: "left.matches(o) && right", set: { and: { s: "good", v: "đúng" }, app: { v: "đơn A được giảm" } }, out: 2 }] },
    { p: 2, b: "walk", h: "Vẫn cây đó, đơn B: lá đầu sai thì khỏi hỏi lá sau", t: "Đơn B chỉ có 120.000đ. Câu được đọc một lần, còn cây thì dùng cho mọi đơn.", reset: true, set: { app: { v: "hỏi đơn B" } }, flows: [{ f: "app", to: "and", m: "matches(đơn B)", set: { and: { s: "on" } } }, { f: "and", to: "sum", m: "matches(đơn B)", on: "left.matches(o) && right" }, { f: "sum", to: "and", m: "sai", r: true, c: "warn", on: ">= min", set: { sum: { s: "warn", v: "sai, 120000 chưa đủ" }, area: { s: "off", v: "không cần hỏi" } } }, { f: "and", to: "app", m: "sai", r: true, c: "warn", on: "left.matches(o) && right", set: { and: { s: "warn", v: "sai" }, app: { v: "đơn B không được giảm" } }, out: 3 }] },
    { p: 3, b: "two", h: "Tuần sau có luật mới: tiếp thị chỉ viết một câu khác", t: "Câu mới là `hạng = vàng hoặc tổng >= 150000 và khu = Q1`. Vẫn những mẩu cũ, chỉ thêm chữ \"hoặc\". Đơn B hạng vàng là đủ, nhánh bên kia không cần hỏi. **Không ai phải sửa code.**", code: { src: "java/Main.java#luat", from: "record And", to: "|| right" }, out: 4, c: "alt", flows: [{ f: "app", to: "tree", m: "matches(đơn A)", c: "alt", set: { tree: T(TWO, { or: ASK, rank: ASK, and: ASK, sum: ASK, area: ASK }) } }, { f: "tree", to: "a", m: "hạng, tổng, khu?", set: { tree: T(TWO, { or: ASK, rank: NO, and: ASK, sum: YES, area: YES }) } }, { f: "tree", to: "app", m: "đúng", r: true, c: "ok", on: "left.matches(o) || right", set: { tree: T(TWO, { or: YES, rank: NO, and: YES, sum: YES, area: YES }) }, out: 5 }, { f: "app", to: "tree", m: "matches(đơn B)", c: "alt", set: { tree: T(TWO, { or: ASK, rank: ASK }) } }, { f: "tree", to: "b", m: "hạng?", set: { tree: T(TWO, { or: ASK, rank: YES, and: SKIP, sum: SKIP, area: SKIP }) } }, { f: "tree", to: "app", m: "đúng", r: true, c: "ok", on: "left.matches(o) || right", set: { tree: T(TWO, { or: YES, rank: YES, and: SKIP, sum: SKIP, area: SKIP }) }, out: 6 }] },
    { p: 3, b: "tri", h: "Thêm một cặp ngoặc: cây đổi hình, đơn B đổi kết quả", t: "`(hạng = vàng hoặc tổng >= 150000) và khu = Q1`. Giờ \"và\" nằm ở gốc, nên hạng vàng thôi chưa đủ, còn phải ở Q1. Đơn B ở Q3 nên không được giảm.", out: 7, c: "alt", flows: [{ f: "app", to: "tree", m: "matches(đơn A)", c: "alt", set: { tree: T(TRI, { and: ASK, or: ASK, rank: ASK, sum: ASK, area: ASK }) } }, { f: "tree", to: "a", m: "hạng, tổng, khu?", set: { tree: T(TRI, { and: ASK, or: YES, rank: NO, sum: YES, area: YES }) } }, { f: "tree", to: "app", m: "đúng", r: true, c: "ok", on: "left.matches(o) && right", set: { tree: T(TRI, { and: YES, or: YES, rank: NO, sum: YES, area: YES }) }, out: 8 }, { f: "app", to: "tree", m: "matches(đơn B)", c: "alt", set: { tree: T(TRI, { and: ASK, or: ASK, rank: ASK, area: ASK }) } }, { f: "tree", to: "b", m: "hạng? khu?", set: { tree: T(TRI, { and: ASK, or: YES, rank: YES, sum: SKIP, area: NO }) } }, { f: "tree", to: "app", m: "sai", r: true, c: "warn", on: "left.matches(o) && right", set: { tree: T(TRI, { and: NO, or: YES, rank: YES, sum: SKIP, area: NO }) }, out: 9 }] },
    { p: 3, b: "cmp", wide: true, h: "Luật mới là chữ mới, code cũ đứng yên", t: "Chỉ còn một nơi ghi luật. Việc của vài ngày trở lại thành việc của mười giây." },
    { p: 4, b: "wrong", h: "Câu viết sai bị từ chối ngay lúc đọc", t: "Hãy đọc thử ngay khi tiếp thị bấm lưu. Người gõ sai sẽ thấy lỗi, chứ không phải khách đang thanh toán. Và **không bao giờ** đưa chữ của người dùng cho `eval()`.", code: { src: "java/Main.java#doc-cau", from: "String field = next()", to: "không hiểu" }, out: 10, flows: [{ f: "mk", to: "parser", m: "parse(\"tuổi >= 18\")", on: "NUMBERS.containsKey(field)" }, { f: "parser", to: "mk", m: "không hiểu \"tuổi >=\"", r: true, c: "bad", on: "không hiểu", set: { mk: { s: "warn", v: "sửa lại câu rồi lưu" } }, out: 11 }] },
    { p: 4, b: "end", wide: true, h: "Phần lớn dự án không nên tự viết mẫu này", t: "Khi có người đòi thêm biến, vòng lặp, hàm riêng thì bạn đang làm ra một ngôn ngữ lập trình, kèm cả việc gỡ lỗi cho nó." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với Composite và Visitor", t: "Interpreter có đúng hình cây của Composite. Khác ở chỗ mỗi nút mang ý nghĩa của một mẩu câu, và cả cây tính ra một kết quả.", set: { kin: { hide: false } } },
  ],
};
