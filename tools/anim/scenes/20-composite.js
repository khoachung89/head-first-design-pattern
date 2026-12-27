const N = (c1, v1, more = {}) => {
  const base = [["city", null, "TP.HCM"], ["q1", "city", "Quận 1"], ["a", "q1", "Dì Sáu"], ["b", "q1", "Cô Hạnh"], ["m", "q1", "Chợ đêm"], ["c", "m", "Bà Tư"], ["d", "m", "Chị Năm"], ["q3", "city", "Quận 3"], ["e", "q3", "Anh Ba"]];
  const val = { a: "4 tr", b: "2,5 tr", c: "1,5 tr", d: "2,5 tr", e: "3 tr" };
  return base.map(([id, p, t]) => { const [c, v] = more[id] || []; return { id, p, t, c: c || c1, v: v || val[id] || v1 }; });
};
const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Composite pattern: nested loops forget the shops inside a market, then shops and groups answer the same revenue question and the sums rise to the root of the tree.",
  boards: {
    town: { cols: 3, items: {
      boss: { n: "Quản lý vùng", i: "user", k: "app", at: [1, 1], v: "hôm qua bán được bao nhiêu?" },
      tree: { w: "tree", at: [2, 1, 2, 1], title: "Các khu của Món Tới", nodes: [{ id: "city", p: null, t: "TP.HCM", c: "go" }, { id: "q1", p: "city", t: "Quận 1", c: "go" }, { id: "a", p: "q1", t: "Dì Sáu", c: "go" }, { id: "b", p: "q1", t: "Cô Hạnh", c: "go" }, { id: "q3", p: "city", t: "Quận 3", c: "go" }, { id: "e", p: "q3", t: "Anh Ba", c: "go" }] },
    } },
    naive: { cols: 3, phone: [["2,1"], ["1,1", "3,1"], ["1,2"]], items: {
      head: { n: "Header", t: "con số ở đầu trang", at: [1, 1], f: [["tổng", "?"]] },
      page: { n: "Trang doanh thu", i: "screen", k: "app", at: [2, 1] },
      table: { n: "Table", t: "bảng chi tiết", at: [3, 1], f: [["tổng", "?"]] },
      tree: { w: "tree", at: [1, 2, 3, 1], title: "Doanh thu từng quán", nodes: N("off", "") },
    } },
    idea: { cols: 3, phone: [["2,1"], ["1,2", "3,2"]], links: [["shop", "area", "is"]], items: {
      area: { n: "Area", t: "hợp đồng chung", k: "i", at: [2, 1], v: "bán được bao nhiêu?" },
      shop: { n: "Shop", i: "shop", at: [1, 2], f: [["revenue", "một con số"]], v: "trả lời ngay" },
      group: { n: "Group", i: "box", at: [3, 2], f: [["children", "List<Area>"]], v: "hỏi từng con rồi cộng", hide: true },
    } },
    ask: { cols: 3, phone: [["1,2", "2,2"], ["1,1", "2,1"], ["3,2"], ["2,3", "3,3"]], links: [["city", "q1", "has"], ["q1", "a", "has"], ["q1", "b", "has"], ["q1", "m", "has"], ["m", "c", "has"], ["m", "d", "has"]], items: {
      city: { n: "TP.HCM", t: "Group", at: [1, 1] },
      q1: { n: "Quận 1", t: "Group", at: [2, 1], f: [["sum", "0"]] },
      a: { n: "Cơm tấm Dì Sáu", t: "Shop", at: [1, 2] },
      b: { n: "Phở Cô Hạnh", t: "Shop", at: [2, 2] },
      m: { n: "Chợ đêm", t: "Group", at: [3, 2], f: [["sum", "0"]] },
      c: { n: "Chè Bà Tư", t: "Shop", at: [2, 3] },
      d: { n: "Bánh tráng Chị Năm", t: "Shop", at: [3, 3] },
    } },
    whole: { cols: 3, phone: [["2,1"], ["1,1"]], items: {
      app: { n: "Trang doanh thu", i: "screen", k: "app", at: [1, 1], v: "chỉ hỏi ở gốc" },
      tree: { w: "tree", at: [2, 1, 2, 1], title: "Cây TP.HCM", nodes: N("off", "?", { a: ["off", "?"], b: ["off", "?"], c: ["off", "?"], d: ["off", "?"], e: ["off", "?"] }) },
    } },
    report: { cols: 3, phone: [["1,1"], ["3,1", "3,2"]], items: {
      rep: { n: "report(Area a)", k: "app", at: [1, 1, 1, 2], v: "chỉ biết hợp đồng Area" },
      e: { n: "Bún chả Anh Ba", t: "Shop", i: "shop", at: [3, 1], v: "một quán" },
      m: { n: "Chợ đêm", t: "Group", i: "box", at: [3, 2], v: "hai quán bên trong" },
    } },
    nation: { cols: 3, items: {
      rep: { n: "report(Area a)", k: "app", at: [1, 1], v: "không sửa chữ nào" },
      tree: { w: "tree", at: [2, 1, 2, 1], title: "Cây Cả nước", nodes: [{ id: "n", p: null, t: "Cả nước", v: "?", c: "alt" }, { id: "city", p: "n", t: "TP.HCM", v: "?" }, { id: "q1", p: "city", t: "Quận 1", v: "4 quán" }, { id: "q3", p: "city", t: "Quận 3", v: "1 quán" }, { id: "dn", p: "n", t: "Đà Nẵng", v: "?", c: "alt" }, { id: "x", p: "dn", t: "Cô Ba", v: "?", c: "alt" }] },
    } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Thêm một cấp khu vực thì phải đụng vào đâu?", cols: ["Nơi", "Bản đầu tiên", "Dùng Composite"], rows: [["Con số đầu trang", ["thêm vòng lặp, và đã bị quên", "bad"], ["giữ nguyên", "ok"]], ["Bảng chi tiết", ["thêm vòng lặp", "bad"], ["giữ nguyên", "ok"]], ["Các lớp khu vực", ["thêm một lớp mới", "warn"], ["giữ nguyên `Shop` và `Group`", "ok"]], ["Nơi dựng cây", ["sửa", "warn"], ["thêm một `new Group`", "go"]]] },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi dữ liệu chứa nhau với số cấp không cố định, như thư mục, khu vực, bình luận." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Đừng dùng khi số cấp cố định và mỗi cấp có việc riêng. Hai lớp bình thường là đủ." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Hai mẫu đều chứa thứ cùng hợp đồng với mình", cols: ["", "Chứa bao nhiêu?", "Để làm gì?"], rows: [["Composite", "**Nhiều** đối tượng", "Gộp kết quả"], ["Decorator", "**Đúng một** đối tượng", "Thêm việc"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "town", wide: true, h: "Xem thành phố, quận hay quán, câu hỏi vẫn là một", t: "Mỗi sáng, quản lý vùng mở trang doanh thu. Họ xem cả thành phố, bấm vào một quận, rồi bấm vào từng quán." },
    { p: 0, b: "town", wide: true, h: "Rồi Quận 1 có thêm chợ đêm, cây dài thêm một cấp", t: "Chợ nằm giữa quận và quán, bên trong có hai quán. Chỉ Quận 1 có chợ, Quận 3 thì không.", set: { tree: { nodes: [{ id: "city", p: null, t: "TP.HCM", c: "go" }, { id: "q1", p: "city", t: "Quận 1", c: "go" }, { id: "a", p: "q1", t: "Dì Sáu", c: "go" }, { id: "b", p: "q1", t: "Cô Hạnh", c: "go" }, { id: "m", p: "q1", t: "Chợ đêm", c: "alt" }, { id: "c", p: "m", t: "Bà Tư", c: "alt" }, { id: "d", p: "m", t: "Chị Năm", c: "alt" }, { id: "q3", p: "city", t: "Quận 3", c: "go" }, { id: "e", p: "q3", t: "Anh Ba", c: "go" }] } } },
    { p: 1, b: "naive", h: "Mỗi cấp một vòng lặp, thêm chợ thì thêm một vòng", t: "Người phụ trách bảng chi tiết đã thêm vòng lặp cho chợ. Con số ở đầu trang nằm trong **lớp khác**, chưa ai đụng tới.", code: "java/Before.java#bang", on: ["for (Market m", "for (Shop s : m.shops())"], c: "go" },
    { p: 1, b: "naive", h: "Đầu trang cộng thiếu hai quán trong chợ", t: "`Header` chỉ có hai vòng lặp: quận, rồi quán của quận. Nó không biết trong quận còn có chợ.", code: "java/Before.java#dau-trang", flows: [{ f: "page", to: "head", m: "total(city)", on: "static long total" }, { f: "head", to: "tree", m: "d.shops()", on: "d.shops()", c: "warn", set: { tree: { nodes: N("off", "", { city: ["go"], q1: ["go"], q3: ["go"], a: ["ok"], b: ["ok"], e: ["ok"], m: ["bad", "bỏ sót"], c: ["bad"], d: ["bad"] }) } } }, { f: "head", to: "page", m: "9500000", r: true, c: "warn", set: { head: { s: "warn", f: [["tổng", "9500000"]] } }, out: ["before.txt", 1] }] },
    { p: 1, b: "naive", h: "Cùng một trang, cuối bảng lại ghi 13.500.000đ", t: "Hai con số lệch nhau **bốn triệu**, đúng bằng tiền của hai quán trong chợ. Chương trình không báo lỗi gì.", code: "java/Before.java#bang", set: { tree: { nodes: N("off", "") } }, keep: ["head"], flows: [{ f: "page", to: "table", m: "print(city)", on: "static void print" }, { f: "table", to: "tree", m: "d.shops(), m.shops()", on: ["for (Shop s : d.shops())", "for (Shop s : m.shops())"], set: { tree: { nodes: N("ok", "") } } }, { f: "table", to: "page", m: "in ra 13500000", r: true, c: "bad", on: "Cuối bảng", set: { table: { s: "good", f: [["tổng", "13500000"]] }, head: { s: "bad" }, page: { s: "bad", v: "tin số nào đây?" } }, out: 4 }] },
    { p: 2, b: "idea", h: "Quán, chợ, quận đều trả lời được cùng một câu", t: "Chúng chỉ khác nhau ở kích thước. Vậy hãy cho tất cả theo **một hợp đồng**. Quán biết sẵn con số của mình nên trả lời ngay.", code: "java/Main.java#hop-dong", on: "long revenue()" },
    { p: 2, b: "idea", h: "Nhóm chứa Area, nên nhóm nằm được trong nhóm", t: "`Group` cũng là một `Area`, và giữ một danh sách `Area`. Trong đó là quán hay nhóm khác, nó không cần biết. Một vòng lặp là đủ cho mọi độ sâu.", code: { src: "java/Main.java#nhom", from: "public long revenue()", to: "}" }, on: "child.revenue()", set: { group: { hide: false } }, links: [["shop", "area", "is"], ["group", "area", "is"]] },
    { p: 2, b: "ask", h: "Quận 1 được hỏi, nó hỏi lại từng con", t: "Hai quán trả lời ngay. Tới chợ đêm, Quận 1 vẫn gọi `revenue()` như vậy, không cần biết đây là một nhóm.", code: { src: "java/Main.java#nhom", from: "public long revenue()", to: "}" }, on: "child.revenue()", flows: [{ f: "city", to: "q1", m: "revenue()", on: "public long revenue()" }, { f: "q1", to: "a", m: "revenue()", on: "child.revenue()" }, { f: "a", to: "q1", m: "4000000", r: true, c: "ok", set: { a: { s: "good" }, q1: { f: [["sum", "4000000"]] } } }, { f: "q1", to: "b", m: "revenue()" }, { f: "b", to: "q1", m: "2500000", r: true, c: "ok", set: { b: { s: "good" }, q1: { f: [["sum", "6500000"]] } } }, { f: "q1", to: "m", m: "revenue()", set: { m: { s: "on" } } }] },
    { p: 2, b: "ask", h: "Chợ đêm hỏi con của nó, rồi số được cộng ngược lên", t: "Chợ gộp hai quán thành 4.000.000đ. Quận 1 nhận số đó và cộng tiếp thành **10.500.000đ**, lần này đã có tiền của chợ.", keep: ["a", "b"], flows: [{ f: "m", to: "c", m: "revenue()", on: "child.revenue()" }, { f: "c", to: "m", m: "1500000", r: true, c: "ok", set: { c: { s: "good" }, m: { f: [["sum", "1500000"]] } } }, { f: "m", to: "d", m: "revenue()" }, { f: "d", to: "m", m: "2500000", r: true, c: "ok", set: { d: { s: "good" }, m: { f: [["sum", "4000000"]] } } }, { f: "m", to: "q1", m: "4000000", r: true, c: "ok", on: "return sum", set: { m: { s: "good" }, q1: { f: [["sum", "10500000"]] } } }, { f: "q1", to: "city", m: "10500000", r: true, c: "ok", set: { q1: { s: "good" } } }] },
    { p: 2, b: "whole", h: "Nhìn cả cây: chỉ hỏi ở gốc, câu hỏi tự xuống tới lá", t: "Trang doanh thu chỉ gọi vào TP.HCM. Mỗi nhóm lo con của mình, nên câu hỏi tới đủ **năm quán**, kể cả hai quán trong chợ.", code: { src: "java/Main.java#nhom", from: "public void print", to: "}" }, flows: [{ f: "app", to: "tree", m: "print(\"\")", on: "revenue()", set: { tree: { nodes: N("off", "?", { city: ["go", "?"], a: ["off", "?"], b: ["off", "?"], c: ["off", "?"], d: ["off", "?"], e: ["off", "?"] }) } } }, { f: "tree", to: "tree", m: "revenue()", set: { tree: { nodes: N("go", "?", { a: ["go", "?"], b: ["go", "?"], c: ["go", "?"], d: ["go", "?"], e: ["go", "?"] }) } } }] },
    { p: 2, b: "whole", h: "Lá trả lời trước, tổng dồn lên gốc: 13.500.000đ", t: "Gốc cộng hai quận: 10,5 và 3 triệu. In thêm từng cấp bên dưới thì các con số luôn khớp nhau, vì tất cả hỏi **cùng một cây**.", set: { tree: { nodes: N("go", "?", { a: ["ok"], b: ["ok"], c: ["ok"], d: ["ok"], e: ["ok"] }) } }, flows: [{ f: "tree", to: "tree", m: "cộng ở từng nhóm", c: "ok", on: "revenue()", set: { tree: { nodes: N("ok", "", { city: ["ok", "13,5 tr"], q1: ["ok", "10,5 tr"], m: ["ok", "4 tr"], q3: ["ok", "3 tr"] }) } } }, { f: "tree", to: "app", m: "in từng khu, từng quán", r: true, c: "ok", on: "child.print", out: ["expected.txt", 9] }] },
    { p: 2, b: "report", h: "Hỏi một quán hay hỏi cả khu chợ, code vẫn vậy", t: "Hàm `report` nhận một `Area`. Đưa quán lẻ thì được số của quán, đưa chợ thì được số của cả chợ.", code: { src: "java/Main.java#dung", from: "static void report", to: "}" }, flows: [{ f: "rep", to: "e", m: "revenue(), shopCount()", on: "a.revenue()" }, { f: "e", to: "rep", m: "3000000, 1 quán", r: true, c: "ok", set: { e: { s: "good" } }, out: 10 }, { f: "rep", to: "m", m: "revenue(), shopCount()" }, { f: "m", to: "rep", m: "4000000, 2 quán", r: true, c: "ok", set: { m: { s: "good" } }, out: 11 }] },
    { p: 3, b: "nation", h: "Thêm cấp Cả nước: đặt một nhóm nữa lên trên cùng", t: "\"Cả nước\" chỉ là một `Group` nữa. Cây TP.HCM được gắn vào **nguyên vẹn**, còn `report`, `Shop` và `Group` không sửa dòng nào.", code: { src: "java/Main.java#dung", from: "report(new Group", to: "Đà Nẵng" }, on: ["Cả nước", "Đà Nẵng"], c: "alt", flows: [{ f: "rep", to: "tree", m: "revenue(), shopCount()", c: "alt" }, { f: "tree", to: "rep", m: "15500000, 6 quán", r: true, c: "ok", set: { tree: { nodes: [{ id: "n", p: null, t: "Cả nước", v: "15,5 tr", c: "ok" }, { id: "city", p: "n", t: "TP.HCM", v: "13,5 tr", c: "ok" }, { id: "q1", p: "city", t: "Quận 1", v: "4 quán", c: "ok" }, { id: "q3", p: "city", t: "Quận 3", v: "1 quán", c: "ok" }, { id: "dn", p: "n", t: "Đà Nẵng", v: "2 tr", c: "ok" }, { id: "x", p: "dn", t: "Cô Ba", v: "2 tr", c: "ok" }] } }, out: 12 }] },
    { p: 3, b: "cmp", wide: true, h: "Thêm một cấp thì chỉ nơi dựng cây phải đổi", t: "Bản đầu tiên viết cứng số cấp thành số vòng lặp, nên thêm cấp nào cũng phải đi tìm mà sửa. Với Composite, chỉ nơi dựng cây thay đổi." },
    { p: 4, b: "end", wide: true, h: "Cái giá: mỗi lần hỏi là đi hết cả cây", t: "Cây vài trăm nút thì không sao, cây lớn thì nên nhớ sẵn kết quả ở mỗi nhóm. Cũng đừng để một nhóm chứa chính tổ tiên của nó, vì `revenue()` sẽ gọi mãi không dừng." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với Decorator", t: "Cả hai đều chứa thứ có cùng hợp đồng với mình. Hãy nhìn xem nó chứa **mấy đối tượng**, và chứa để làm gì.", set: { kin: { hide: false } } },
  ],
};
