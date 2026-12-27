const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Prototype pattern: a shallow clone leaves two food orders pointing at the same list, then every line copies itself and the new order gets a list of its own.",
  boards: {
    need: { cols: 3, items: {
      guest: { n: "Khách", i: "user", k: "app", at: [1, 1], v: "trưa nào cũng ăn thế này" },
      old: { n: "Đơn cũ", i: "bill", at: [2, 1], f: [["số đơn", "101"], ["trạng thái", "đã giao"], ["Bún bò, ít cay", "2 tô"], ["Combo trưa", "1 phần"], ["tổng", "175000"]] },
      want: { n: "Đơn mới", i: "bill", at: [3, 1], f: [["số đơn", "một số khác"], ["trạng thái", "mới"], ["Bún bò, ít cay", "2 tô"], ["Combo trưa", "1 phần"]], v: "sửa được trước khi đặt", s: "on", hide: true },
    } },
    naive: { cols: 3, phone: [["1,1"], ["2,1", "2,2"], ["3,1"]], links: [["old", "list"]], items: {
      app: { n: "Ứng dụng", i: "phone", k: "app", at: [1, 1, 1, 2], v: "nút Đặt lại" },
      old: { n: "Đơn cũ", i: "bill", at: [2, 1], f: [["id", "101"], ["status", "đã giao"], ["tổng", "110000"]] },
      again: { n: "Đơn mới", i: "bill", at: [2, 2], f: [["id", "101"], ["status", "đã giao"], ["tổng", "110000"]], hide: true },
      list: { w: "stack", at: [3, 1, 1, 2], title: "Danh sách món", rows: ["2 x Bún bò"] },
    } },
    ask: { cols: 1, items: {
      t: { w: "table", at: [1, 1], title: "Thứ này có sửa được không?", cols: ["Thuộc tính", "Trả lời", "Khi chép"], rows: [["Ghi chú của khách", "sửa được", ["bản riêng", "go"]], ["Món trong thực đơn", "không ai sửa", ["dùng chung", "ok"]], ["Số đơn, trạng thái", "là chuyện của đơn cũ", ["không chép, lấy giá trị mới", "warn"]]] },
    } },
    roles: { cols: 3, phone: [["1,1", "3,1"], ["1,2", "2,2", "3,2"]], links: [["order", "line", "has"], ["dish", "line", "is"], ["combo", "line", "is"]], items: {
      order: { n: "Order", i: "bill", at: [1, 1], v: "gọi copy(), không hỏi loại" },
      line: { n: "Line", t: "hợp đồng", k: "i", at: [3, 1], v: "total(), copy()" },
      fresh: { n: "Loại dòng mới", at: [1, 2], v: "tự có copy()", s: "new", hide: true },
      dish: { n: "DishLine", at: [2, 2], v: "món lẻ, tự chép" },
      combo: { n: "ComboLine", at: [3, 2], v: "combo, tự chép" },
    } },
    run: { cols: 3, phone: [["1,1", "1,3"], ["1,2"], ["2,2"], ["3,1", "3,3"], ["3,2"]], links: [["old", "dish"], ["old", "combo"]], items: {
      dish: { n: "DishLine", t: "dòng của đơn cũ", at: [1, 1], f: [["Bún bò", "2"], ["ghi chú", "ít cay"]] },
      old: { n: "Đơn cũ", i: "bill", at: [1, 2], f: [["số", "101"], ["trạng thái", "đã giao"], ["tổng", "175000"]] },
      combo: { n: "ComboLine", t: "dòng của đơn cũ", at: [1, 3], f: [["món 1", "Cơm gà"], ["món 2", "Trà đá"]] },
      app: { n: "Ứng dụng", i: "phone", k: "app", at: [2, 2], v: "nút Đặt lại" },
      dish2: { n: "DishLine", t: "bản chép", at: [3, 1], f: [["Bún bò", "2"], ["ghi chú", "ít cay"]], s: "on", hide: true },
      again: { n: "Đơn mới", i: "bill", at: [3, 2], f: [["số", "205"], ["trạng thái", "mới"], ["tổng", "175000"]], s: "on", hide: true },
      combo2: { n: "ComboLine", t: "bản chép", at: [3, 3], f: [["món 1", "Cơm gà"], ["món 2", "Trà đá"]], s: "on", hide: true },
    } },
    share: { cols: 3, phone: [["1,1", "3,1"], ["2,1"], ["1,2", "3,2"]], links: [["a", "bun"], ["b", "bun"], ["a", "na"], ["b", "nb"]], items: {
      a: { n: "DishLine", t: "của đơn cũ", at: [1, 1], f: [["qty", "2"]] },
      bun: { n: "Dish", i: "file", t: "món trong thực đơn", at: [2, 1], f: [["name", "Bún bò"], ["price", "55000"]], v: "chỉ có một, dùng chung", s: "good" },
      b: { n: "DishLine", t: "của đơn mới", at: [3, 1], f: [["qty", "5"]] },
      na: { w: "stack", at: [1, 2], title: "Ghi chú", rows: ["ít cay"] },
      nb: { w: "stack", at: [3, 2], title: "Ghi chú", rows: ["ít cay", "nhiều bún"] },
    } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Thêm một loại dòng thì phải sửa ở đâu?", cols: ["Nơi", "Nút Đặt lại tự chép từng dòng", "Mỗi dòng tự chép mình"], rows: [["Nút Đặt lại", ["thêm một nhánh hỏi loại", "bad"], ["giữ nguyên", "ok"]], ["Nơi khác có chép đơn", ["cũng phải thêm một nhánh", "bad"], ["giữ nguyên", "ok"]], ["Các loại dòng cũ", ["giữ nguyên", "ok"], ["giữ nguyên", "ok"]], ["Loại dòng mới", "viết lớp mới", ["viết lớp mới, có `copy()`", "go"]]] },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi đối tượng mới chỉ khác một đối tượng có sẵn vài chỗ, hoặc dựng lại từ đầu rất tốn." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Đối tượng không đổi được thì cứ dùng chung. Đang giữ kết nối hay file mở thì đừng chép." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Cùng là có thêm một đối tượng", cols: ["", "Lấy từ đâu?", "Để làm gì?"], rows: [["Prototype", "Chép một đối tượng có sẵn", "Bản chép **sống riêng**, song song với bản gốc"], ["Memento", "Chép trạng thái hiện tại", "**Cất đi**, để sau này quay về"], ["Builder", "Dựng từng phần từ đầu", "Có một đối tượng nhiều phần tùy chọn"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "need", h: "Trưa nào cũng ăn như nhau, khách xin nút \"Đặt lại\"", t: "Hai tô bún bò ít cay và một combo trưa. Khách không muốn chọn lại từ đầu, nhưng vẫn muốn sửa vài chỗ trước khi đặt.", wide: true },
    { p: 0, b: "need", wide: true, h: "Đơn mới giống đơn cũ, còn đơn cũ phải đứng yên", t: "Đơn cũ đã giao và đã xuất hóa đơn. Ta cần một đơn mới giống nó mà **không dính gì** tới nó.", set: { want: { hide: false }, old: { v: "không được đổi nữa", s: "good" }, guest: { v: "bấm Đặt lại" } } },
    { p: 1, b: "naive", h: "Java có sẵn clone(): một lời gọi là có đơn mới", t: "Đơn cũ có 2 tô bún bò, 110.000đ. Bấm \"Đặt lại\", đơn mới hiện ra y hệt. Nhìn thì ổn.", code: "java/Before.java#dat-lai", out: ["before.txt", 1], c: "go", keep: ["list"], flows: [
      { f: "app", to: "old", m: "clone()", on: "old.clone()", set: { again: { hide: false } } }] },
    { p: 1, b: "naive", h: "Nhưng hai đơn đang trỏ tới cùng một danh sách", t: "`super.clone()` chép giá trị của từng thuộc tính. Với `lines`, giá trị đó chỉ là **địa chỉ** của danh sách. Đó là chép nông.", code: { src: "java/Before.java#don", to: "throw new AssertionError" }, on: ["List<Line> lines", "super.clone()"], c: "warn", links: [["old", "list"], ["again", "list"]], set: { again: { s: "warn" }, old: { s: "warn" } } },
    { p: 1, b: "naive", h: "Khách tăng đơn mới lên 5 tô, đơn cũ cũng thành 5 tô", t: "Chỉ có một danh sách nên sửa qua đơn nào cũng là sửa chung. Hóa đơn cũ nhảy từ 110.000đ lên **275.000đ**.", code: "java/Before.java#dat-lai", set: { again: { s: "" }, old: { s: "" } }, flows: [
      { f: "app", to: "again", m: "lines.get(0)", on: "again.lines.get(0).qty = 5" },
      { f: "again", to: "list", m: "qty = 5", on: "again.lines.get(0).qty = 5", c: "bad", set: { list: { rows: [["5 x Bún bò", "bad"]] } } },
      { f: "again", to: "app", m: "275000", r: true, on: "Đơn mới:", set: { again: { f: [["id", "101"], ["status", "đã giao"], ["tổng", "275000"]] } }, out: 2 },
      { f: "old", to: "app", m: "275000", r: true, on: "Đơn cũ, sau:", c: "bad", set: { old: { s: "bad", f: [["id", "101"], ["status", "đã giao"], ["tổng", "275000"]], v: "đúng ra vẫn 110000" } }, out: 3 }] },
    { p: 1, b: "naive", h: "Đơn mới còn mang số 101 và chữ \"đã giao\"", t: "Lỗi này ngược lại: chép **quá nhiều**. Số đơn và trạng thái là chuyện riêng của đơn cũ. Bếp thấy \"đã giao\" nên sẽ chẳng nấu gì.", code: { src: "java/Before.java#don", to: "throw new AssertionError" }, on: ["int id;", "String status;"], c: "bad", set: { old: { s: "", v: "" }, again: { s: "bad", v: "trùng số, trông như giao rồi" }, list: { rows: ["5 x Bún bò"] } } },
    { p: 2, b: "ask", h: "Chép đúng không phải là chép hết", t: "Với mỗi thuộc tính, hỏi một câu: thứ này có sửa được không? Hai dòng `dish` và `notes` trông gần giống nhau, nhưng lý do khác hẳn.", code: { src: "java/Main.java#dong", from: "private DishLine(DishLine from)", to: "public DishLine copy()" }, on: ["dish = from.dish", "new ArrayList<>(from.notes)"] },
    { p: 2, b: "roles", h: "Giao việc chép cho chính từng dòng", t: "Chỉ dòng món mới biết bên trong mình có gì. Đơn hàng chỉ gọi `copy()`, không cần hỏi đó là món lẻ hay combo.", code: "java/Main.java#hop-dong", on: "Line copy()" },
    { p: 2, b: "run", h: "Bấm \"Đặt lại\": đơn cũ bảo từng dòng tự chép", t: "Mỗi lần gọi `copy()` có thêm một dòng riêng. Số đơn thì không chép: `reorder` bắt nơi gọi đưa số mới.", code: { src: "java/Main.java#don", from: "Order reorder(int newId)" }, out: ["expected.txt", 1], flows: [
      { f: "app", to: "old", m: "reorder(205)", on: "Order reorder(int newId)" },
      { f: "old", to: "dish", m: "copy()", on: "map(Line::copy)" },
      { f: "dish", to: "old", m: "bản riêng", r: true, c: "ok", set: { dish2: { hide: false } } },
      { f: "old", to: "combo", m: "copy()", on: "map(Line::copy)" },
      { f: "combo", to: "old", m: "bản riêng", r: true, c: "ok", set: { combo2: { hide: false } } },
      { f: "old", to: "app", m: "đơn 205", r: true, c: "ok", set: { again: { hide: false } } }] },
    { p: 2, b: "run", h: "Khách sửa đơn mới: 5 tô, nhiều bún, đổi sang nước cam", t: "Đơn mới giữ những dòng của riêng nó. Mọi thay đổi chỉ rơi vào đơn mới.", code: { src: "java/Main.java#dung", from: "Order again = old.reorder(205)", to: "Đơn cũ, sau: " }, links: [["old", "dish"], ["old", "combo"], ["again", "dish2"], ["again", "combo2"]], keep: ["dish", "old", "combo", "again"], flows: [
      { f: "app", to: "dish2", m: "setQty(5)", on: "first.setQty(5)", set: { dish2: { f: [["Bún bò", "5"], ["ghi chú", "ít cay"]] } } },
      { f: "app", to: "dish2", m: "addNote(\"nhiều bún\")", on: "first.addNote", set: { dish2: { f: [["Bún bò", "5"], ["ghi chú", "ít cay, nhiều bún"]] } } },
      { f: "app", to: "combo2", m: "swap(1, nước cam)", on: "swap(1, cam)", set: { combo2: { f: [["món 1", "Cơm gà"], ["món 2", "Nước cam"]] } } },
      { f: "again", to: "app", m: "340000", r: true, on: "\"Đơn mới: \"", c: "ok", set: { again: { f: [["số", "205"], ["trạng thái", "mới"], ["tổng", "340000"]] } }, out: 2 }] },
    { p: 2, b: "run", h: "Mở lại đơn cũ: vẫn 2 tô, vẫn 175.000đ", t: "Hai đơn không còn chung danh sách nào, nên sửa bên này thì bên kia không hay biết.", set: { old: { s: "good" }, dish: { s: "good" }, combo: { s: "good" }, dish2: { s: "" }, again: { s: "" }, combo2: { s: "" } }, keep: ["dish2", "again", "combo2"], flows: [
      { f: "app", to: "old", m: "toString()", on: "Đơn cũ, sau: " },
      { f: "old", to: "app", m: "175000", r: true, on: "Đơn cũ, sau: ", c: "ok", out: 3 }] },
    { p: 2, b: "share", h: "Món trong thực đơn thì hai đơn cứ dùng chung", t: "Bún bò trong thực đơn không ai sửa được, nên dùng chung vừa an toàn vừa đỡ tốn. Ghi chú sửa được, nên mỗi đơn có danh sách riêng.", code: { src: "java/Main.java#dong", from: "private DishLine(DishLine from)", to: "public DishLine copy()" }, on: "dish = from.dish", c: "ok", out: 4 },
    { p: 3, b: "roles", h: "Có thêm loại dòng mới: hàm reorder không phải sửa", t: "Lớp mới tự viết `copy()` của nó. Đơn hàng vẫn gọi đúng câu cũ, vì nó chỉ biết hợp đồng `Line`.", code: { src: "java/Main.java#don", from: "Order reorder(int newId)" }, on: "map(Line::copy)", c: "ok", set: { fresh: { hide: false }, order: { s: "good", v: "giữ nguyên" }, dish: { s: "good", v: "giữ nguyên" }, combo: { s: "good", v: "giữ nguyên" } }, links: [["order", "line", "has"], ["fresh", "line", "is"], ["dish", "line", "is"], ["combo", "line", "is"]] },
    { p: 3, b: "cmp", wide: true, h: "Nếu nút \"Đặt lại\" tự chép từng dòng thì sao?", t: "Nó phải hỏi từng dòng thuộc loại nào, rồi đọc hết thuộc tính riêng. Mỗi loại dòng mới lại thêm một chỗ phải nhớ." },
    { p: 4, b: "end", wide: true, h: "Cái giá: thêm thuộc tính mà quên chép là lỗi cũ quay lại", t: "Trình biên dịch có thể im lặng. Nên có sẵn một bài kiểm thử: chép, sửa bản chép, rồi so bản gốc với lúc đầu." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với Memento", t: "Hãy hỏi: bản chép sinh ra để sống riêng, hay để cất đi phòng khi cần?", set: { kin: { hide: false } } },
  ],
};
