/* the caller on the left, the three kinds of lines in the middle, one visitor on the right: only the visitor is ever exchanged */
const LINES = () => ({
  app: { n: "Kế toán", i: "user", k: "app", at: [1, 1, 1, 3], f: [["tổng thuế", "0"]] },
  dish: { n: "Cơm tấm", t: "Dish", at: [2, 1], f: [["price", "50000"]] },
  drink: { n: "Trà đào", t: "Drink", at: [2, 2], f: [["price", "30000"]] },
  combo: { n: "Combo trưa", t: "Combo", at: [2, 3], f: [["parts", "2 phần"]] },
});
/* on a phone; the cells 1,9 and 3,9 are empty and only leave room for the numbers above and below the lines */
const FAR = [["1,1"], ["1,9"], ["2,1", "2,2", "2,3"], ["3,9"], ["3,1"]];
const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Visitor pattern: a new combo silently gets zero tax from an instanceof chain, then double dispatch sends each order line to the right visit method and new work is added as one class.",
  boards: {
    order: { cols: 3, items: {
      tree: { w: "tree", at: [1, 1, 2, 1], title: "Một đơn của Món Tới", nodes: [{ id: "o", p: null, t: "Đơn hàng", v: "150000" }, { id: "a", p: "o", t: "Cơm tấm", v: "50000", c: "go" }, { id: "b", p: "o", t: "Trà đào", v: "30000", c: "ok" }, { id: "c", p: "o", t: "Combo trưa", v: "70000", c: "alt" }, { id: "d", p: "c", t: "Phở bò", v: "60000", c: "go" }, { id: "e", p: "c", t: "Trà đá", v: "10000", c: "ok" }] },
      jobs: { w: "stack", at: [3, 1], title: "Việc phải làm", rows: [["Tính thuế", "go"]] },
    } },
    naive: { cols: 3, phone: [["1,1"], ["2,1"], ["2,9"], ["3,1", "3,2", "3,3"]], items: {
      app: { n: "Kế toán", i: "user", k: "app", at: [1, 1, 1, 3], f: [["tổng thuế", "0"]] },
      tax: { n: "Tax", t: "nơi tính thuế", at: [2, 1, 1, 3], f: [["biết", "Dish, Drink"]] },
      dish: { n: "Cơm tấm", t: "Dish", at: [3, 1], f: [["price", "50000"], ["thuế", "?"]] },
      drink: { n: "Trà đào", t: "Drink", at: [3, 2], f: [["price", "30000"], ["thuế", "?"]] },
      combo: { n: "Combo trưa", t: "Combo", at: [3, 3], f: [["price", "70000"], ["thuế", "?"]], hide: true },
    } },
    guests: { cols: 3, phone: [["2,1"], ["1,2", "3,2"]], links: [["tax", "v", "is"], ["label", "v", "is"]], items: {
      v: { n: "Visitor", t: "hợp đồng của khách", k: "i", at: [2, 1], f: [["visitDish", "món ăn"], ["visitDrink", "đồ uống"], ["visitCombo", "combo"]] },
      tax: { n: "Tax", t: "khách tính thuế", at: [1, 2], v: "đủ ba hàm" },
      label: { n: "KitchenLabel", t: "khách in nhãn bếp", at: [3, 2], v: "đủ ba hàm" },
    } },
    doors: { cols: 3, phone: [["2,1"], ["1,2", "2,2", "3,2"]], links: [["dish", "line", "is"], ["drink", "line", "is"], ["combo", "line", "is"]], items: {
      line: { n: "Line", t: "hợp đồng của dòng đơn", k: "i", at: [2, 1], v: "accept(khách)" },
      dish: { n: "Dish", at: [1, 2], v: "gọi visitDish" },
      drink: { n: "Drink", at: [2, 2], v: "gọi visitDrink" },
      combo: { n: "Combo", at: [3, 2], v: "gọi visitCombo" },
    } },
    run: { cols: 3, phone: FAR, items: { ...LINES(), tax: { n: "Tax", t: "khách tính thuế", at: [3, 1, 1, 3], v: "đủ ba hàm" } } },
    deep: { cols: 3, phone: [["1,1", "1,2"], ["2,1"], ["3,1", "3,2"]], items: {
      app: { n: "Kế toán", i: "user", k: "app", at: [1, 1], f: [["tổng thuế", "7000"]] },
      combo: { n: "Combo trưa", t: "Combo", at: [1, 2], f: [["thuế", "?"]] },
      tax: { n: "Tax", t: "khách tính thuế", at: [2, 1, 1, 2], f: [["sum", "0"]] },
      pho: { n: "Phở bò", t: "Dish, trong combo", at: [3, 1], f: [["price", "60000"]] },
      tra: { n: "Trà đá", t: "Drink, trong combo", at: [3, 2], f: [["price", "10000"]] },
    } },
    add: { cols: 3, phone: FAR, items: { ...LINES(), app: { n: "Bếp", i: "cook", k: "app", at: [1, 1, 1, 3], f: undefined, v: "ai phải làm gì?" }, label: { n: "KitchenLabel", t: "khách in nhãn, mới", at: [3, 1, 1, 3], s: "new", v: "trả về chữ" } } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Phải đụng vào đâu?", cols: ["", "Thêm một việc mới", "Thêm một loại dòng mới"], rows: [["Hàm nằm trong từng loại", ["khó: sửa mọi loại", "bad"], ["dễ: viết một lớp", "ok"]], ["Dùng Visitor", ["dễ: viết một lớp", "ok"], ["khó: sửa mọi khách, nhưng trình biên dịch nhắc đủ", "warn"]]] },
    } },
    sealed: { cols: 3, phone: [["1,1"], ["2,1"], ["2,9"], ["3,1", "3,2", "3,3"]], items: {
      app: { n: "Kho", i: "box", k: "app", at: [1, 1, 1, 3], v: "phải làm mấy phần?" },
      por: { n: "Portions", t: "một switch, không là khách", at: [2, 1, 1, 3], f: [["số phần", "0"]] },
      dish: { n: "Dish", t: "Cơm tấm", at: [3, 1], v: "1 phần" },
      drink: { n: "Drink", t: "Trà đào", at: [3, 2], v: "1 phần" },
      combo: { n: "Combo", t: "Combo trưa", at: [3, 3], v: "cộng các phần bên trong" },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi các loại đã ổn định, còn việc phải làm với chúng thì tăng đều." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Đừng dùng khi cứ vài tuần lại có loại mới, hoặc chỉ có một hai việc." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Đừng nhầm với Strategy", cols: ["", "Có mấy hàm?", "Trả lời điều gì?"], rows: [["Visitor", "Một **bộ** hàm, mỗi loại một hàm", "Một việc trên nhiều loại"], ["Strategy", "**Một** hàm", "Một câu hỏi, nhiều cách trả lời"]] },
    } },
  },
  steps: [
    { p: 0, b: "order", wide: true, h: "Một đơn có ba loại dòng: món ăn, đồ uống và combo", t: "Combo mới có từ tháng này, gồm vài món bán chung. Kế toán cần tính thuế: món ăn 8%, đồ uống 10%." },
    { p: 0, b: "order", wide: true, h: "Loại dòng thì ít đổi, việc phải làm thì cứ dài ra", t: "Bếp cần nhãn dán để biết ai nấu gì. Kho cần đếm số phần. Việc nào cũng xử lý **mỗi loại một kiểu**.", set: { jobs: { rows: [["Tính thuế", "go"], ["In nhãn cho bếp", "warn"], ["Đếm số phần", "warn"], ["Tuần sau: calo?", "off"]] } } },
    { p: 1, b: "naive", h: "Nơi tính thuế hỏi từng dòng: bạn là loại gì?", t: "Là món ăn thì 8%, là đồ uống thì 10%. Đoạn này chạy đúng suốt nhiều tháng.", code: "java/Before.java#thue", flows: [{ f: "app", to: "tax", m: "of(Cơm tấm)", on: "static int of" }, { f: "tax", to: "dish", m: "instanceof Dish? Đúng", on: "instanceof Dish", set: { dish: { s: "good", f: [["price", "50000"], ["thuế", "4000"]] }, app: { f: [["tổng thuế", "4000"]] } }, out: ["before.txt", 1] }, { f: "app", to: "tax", m: "of(Trà đào)", on: "static int of" }, { f: "tax", to: "drink", m: "instanceof Drink? Đúng", on: "instanceof Drink", set: { drink: { s: "good", f: [["price", "30000"], ["thuế", "3000"]] }, app: { f: [["tổng thuế", "7000"]] } }, out: 2 }] },
    { p: 1, b: "naive", h: "Rồi combo ra mắt, và không ai nhắc phải sửa Tax", t: "Người thêm `Combo` không biết trong hệ thống có lớp `Tax`. Code vẫn biên dịch, vẫn chạy.", code: "java/Before.java#dong-don", on: "record Combo", c: "warn", set: { combo: { hide: false, s: "warn" }, dish: { s: "" }, drink: { s: "" } } },
    { p: 1, b: "naive", h: "Combo 70.000đ, thuế 0đ", t: "Combo không khớp nhánh nào nên rơi xuống `return 0`. Lỗi trôi đi trong im lặng, tới kỳ báo cáo thuế mới có người thấy.", code: "java/Before.java#thue", flows: [{ f: "app", to: "tax", m: "of(Combo trưa)", on: "static int of" }, { f: "tax", to: "combo", m: "instanceof Dish? Không", on: "instanceof Dish", c: "warn" }, { f: "tax", to: "combo", m: "instanceof Drink? Không", on: "instanceof Drink", c: "warn" }, { f: "tax", to: "app", m: "0", r: true, on: "return 0", c: "bad", set: { combo: { s: "bad", f: [["price", "70000"], ["thuế", "0"]] }, tax: { s: "bad" } }, out: 4 }] },
    { p: 2, b: "guests", h: "Gom mỗi việc thành một vị khách", t: "Hợp đồng của khách ghi đủ mọi loại dòng, mỗi loại một hàm. Khách nào thiếu một hàm thì **không biên dịch được**, nên không thể quên trong im lặng.", code: "java/Main.java#hop-dong", on: ["visitDish", "visitDrink", "visitCombo"] },
    { p: 2, b: "doors", h: "Mỗi loại dòng chỉ mở cửa một lần, bằng hàm accept", t: "`Dish` biết mình là món ăn, nên gọi đúng hàm dành cho món ăn. Sau này có việc gì mới, các lớp này cũng không phải sửa.", code: { src: "java/Main.java#dong-don", from: "record Dish", to: "v.visitCombo" }, on: ["v.visitDish", "v.visitDrink", "v.visitCombo"] },
    { p: 2, b: "run", h: "Lần gọi thứ nhất: dòng này là loại gì?", t: "Kế toán chỉ biết đây là một `Line`. Lúc chạy, máy thấy đối tượng thật là món ăn, nên chạy `accept` của `Dish`.", code: { src: "java/Main.java#dong-don", from: "record Dish", to: "v.visitCombo" }, flows: [{ f: "app", to: "dish", m: "accept(tax)", on: "v.visitDish(this)", set: { dish: { s: "on", v: "tôi là món ăn" } } }], keep: ["tax"] },
    { p: 2, b: "run", h: "Lần gọi thứ hai: khách này làm việc gì?", t: "Cơm tấm gọi ngược lại khách và đưa chính mình ra. Khách là `Tax`, nên hàm chạy là *thuế của món ăn*: 8%. Hai lần gọi, không cần `instanceof`.", code: { src: "java/Main.java#viec", from: "class Tax", to: "return sum" }, flows: [{ f: "dish", to: "tax", m: "visitDish(this)", on: "Integer visitDish", set: { tax: { s: "on" } } }, { f: "tax", to: "dish", m: "4000", r: true, c: "ok", set: { tax: { s: "" } } }, { f: "dish", to: "app", m: "4000", r: true, c: "ok", set: { dish: { s: "good", v: "thuế 4000" }, app: { f: [["tổng thuế", "4000"]] } } }] },
    { p: 2, b: "run", h: "Trà đào: vẫn câu accept đó, nhưng tới hàm khác", t: "`Drink` gọi `visitDrink`, nên thuế là 10%. Kế toán không hỏi đây là loại gì, chính dòng đó **tự chọn** đúng hàm.", flows: [{ f: "app", to: "drink", m: "accept(tax)", set: { drink: { s: "on", v: "tôi là đồ uống" } } }, { f: "drink", to: "tax", m: "visitDrink(this)", on: "Integer visitDrink" }, { f: "tax", to: "drink", m: "3000", r: true, c: "ok" }, { f: "drink", to: "app", m: "3000", r: true, c: "ok", set: { drink: { s: "good", v: "thuế 3000" }, app: { f: [["tổng thuế", "7000"]] } } }] },
    { p: 2, b: "deep", h: "Combo: khách tự ghé tiếp vào từng phần bên trong", t: "Trong `visitCombo`, khách lại gọi `accept` trên từng phần. Phở bò là món ăn nên quay về `visitDish`.", flows: [{ f: "app", to: "combo", m: "accept(tax)" }, { f: "combo", to: "tax", m: "visitCombo(this)", on: "Integer visitCombo" }, { f: "tax", to: "pho", m: "accept(this)", on: "part.accept(this)" }, { f: "pho", to: "tax", m: "visitDish(this)", on: "Integer visitDish" }, { f: "tax", to: "pho", m: "4800", r: true, c: "ok" }, { f: "pho", to: "tax", m: "4800", r: true, c: "ok", on: "part.accept(this)", set: { pho: { s: "good" }, tax: { f: [["sum", "4800"]] } } }] },
    { p: 2, b: "deep", h: "Combo chịu thuế 5.800đ, không còn là 0đ", t: "4.800đ của phở bò cộng 1.000đ của trà đá. Tổng thuế cả đơn là **12.800đ** thay vì 7.000đ.", keep: ["pho"], flows: [{ f: "tax", to: "tra", m: "accept(this)", on: "part.accept(this)" }, { f: "tra", to: "tax", m: "visitDrink(this)", on: "Integer visitDrink" }, { f: "tax", to: "tra", m: "1000", r: true, c: "ok" }, { f: "tra", to: "tax", m: "1000", r: true, c: "ok", on: "part.accept(this)", set: { tra: { s: "good" }, tax: { f: [["sum", "5800"]] } } }, { f: "tax", to: "combo", m: "5800", r: true, c: "ok", on: "return sum" }, { f: "combo", to: "app", m: "5800", r: true, c: "ok", set: { combo: { s: "good", f: [["thuế", "5800"]] }, app: { s: "good", f: [["tổng thuế", "12800"]] } } }] },
    { p: 3, b: "add", h: "Bếp cần nhãn dán: đổi khách, ba loại dòng đứng yên", t: "Việc mới là **một lớp mới**. Cơm tấm vẫn mở cửa bằng `accept` như cũ, chỉ có vị khách đứng bên kia là khác.", code: { src: "java/Main.java#viec", from: "class KitchenLabel", to: "joining" }, c: "alt", keep: ["drink", "combo"], flows: [{ f: "app", to: "dish", m: "accept(label)", c: "alt" }, { f: "dish", to: "label", m: "visitDish(this)", c: "alt", on: "String visitDish" }, { f: "label", to: "dish", m: "\"bếp nấu Cơm tấm\"", r: true, c: "ok" }, { f: "dish", to: "app", m: "\"bếp nấu Cơm tấm\"", r: true, c: "ok", set: { dish: { s: "good", v: "bếp nấu" } }, out: ["expected.txt", 1] }] },
    { p: 3, b: "add", h: "Trà đào: vẫn vị khách đó, nhưng nhãn dành cho đồ uống", t: "`Drink` gọi `visitDrink` như lúc tính thuế. Cách mở cửa không đổi, nên lớp `Drink` không cần biết hôm nay ai tới.", keep: ["dish", "combo"], flows: [{ f: "app", to: "drink", m: "accept(label)", c: "alt" }, { f: "drink", to: "label", m: "visitDrink(this)", c: "alt", on: "String visitDrink" }, { f: "label", to: "drink", m: "\"quầy pha Trà đào\"", r: true, c: "ok" }, { f: "drink", to: "app", m: "\"quầy pha Trà đào\"", r: true, c: "ok", set: { drink: { s: "good", v: "quầy pha" } }, out: 2 }] },
    { p: 3, b: "add", h: "Combo: khách ghé từng phần, rồi ghép hai nhãn lại", t: "Phở bò thì bếp nấu, trà đá thì quầy pha. Thêm hẳn một việc mà `Dish`, `Drink`, `Combo` và `Tax` **không sửa dòng nào**.", keep: ["dish", "drink"], flows: [{ f: "app", to: "combo", m: "accept(label)", c: "alt" }, { f: "combo", to: "label", m: "visitCombo(this)", c: "alt", on: ["String visitCombo", "p.accept(this)"] }, { f: "label", to: "combo", m: "hai nhãn ghép lại", r: true, c: "ok" }, { f: "combo", to: "app", m: "hai nhãn ghép lại", r: true, c: "ok", set: { combo: { s: "good", v: "bếp nấu + quầy pha" } }, out: 4 }] },
    { p: 3, b: "cmp", wide: true, h: "Dễ thêm việc thì khó thêm loại, không được cả hai", t: "Thêm loại \"phí hộp\" là phải bổ sung một hàm cho mọi khách. Hãy hỏi: trong dự án của bạn, **thứ gì được thêm thường xuyên hơn?**" },
    { p: 4, b: "sealed", h: "Java 21 có lối ngắn hơn: sealed và switch", t: "`Line` là `sealed` nên trình biên dịch biết đủ ba loại, thiếu loại nào là báo. Nếu mọi loại nằm trong code của bạn, hãy bắt đầu bằng cách này, và **đừng thêm** `default`.", code: "java/Main.java#khop-mau", flows: [{ f: "app", to: "por", m: "of(từng dòng)", on: "static int of" }, { f: "por", to: "dish", m: "case Dish", on: "case Dish", set: { dish: { s: "good" } } }, { f: "por", to: "drink", m: "case Drink", on: "case Drink", set: { drink: { s: "good" } } }, { f: "por", to: "combo", m: "case Combo", on: "case Combo", set: { combo: { s: "good" } } }, { f: "por", to: "app", m: "4 phần", r: true, c: "ok", set: { por: { f: [["số phần", "4"]] } }, out: 5 }] },
    { p: 4, b: "end", wide: true, h: "Mỗi việc một lớp, trong đó mỗi loại một hàm", t: "`accept` trả lời \"tôi là loại gì\", `visit` trả lời \"khách làm việc gì\". Cái giá là người mới đọc dễ lạc giữa hai hàm đó." },
  ],
};
