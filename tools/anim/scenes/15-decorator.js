const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Decorator pattern: discounts wrap a menu price, the question travels inward layer by layer, the amount changes on the way back out, and the order of the wrappers changes the result.",
  boards: {
    offers: { cols: 3, phone: [["1,1"], ["2,1"], ["1,2"]], items: {
      meal: { n: "Cơm gia đình", i: "bill", at: [1, 1], f: [["giá món", "200000"]] },
      list: { w: "table", at: [2, 1, 2, 1], title: "Các ưu đãi và phí", cols: ["Loại", "Tính thế nào?"], rows: [["Hội viên", "giảm 10%"], ["Phiếu khu mới", "trừ 20.000đ"], ["Phục vụ riêng", "cộng phí dịch vụ"]] },
      two: { w: "table", at: [1, 2, 3, 1], title: "Dùng cả hai ưu đãi cho phần 200.000đ", cols: ["Thứ tự", "Sau bước 1", "Khách trả"], rows: [["Giảm 10% trước, trừ phiếu sau", "180.000đ", ["160.000đ", "go"]], ["Trừ phiếu trước, giảm 10% sau", "180.000đ", ["162.000đ", "go"]]], hide: true },
    } },
    naive: { cols: 3, items: {
      app: { n: "Ứng dụng", i: "phone", k: "app", at: [1, 1], v: "tính tiền cho khách" },
      price: { n: "OrderPrice", at: [3, 1], f: [["base", "200000"], ["percentOff", "0"], ["voucher", "0"], ["serviceFee", "0"]], v: "mỗi ưu đãi một ô" },
    } },
    inout: { cols: 3, items: {
      a: { n: "Price", t: "giá gốc", at: [1, 1], f: [["amount", "200000"]], v: "một cái giá" },
      offer: { n: "Ưu đãi", i: "gift", at: [2, 1], v: "giảm 10%", s: "on" },
      b: { n: "Price", t: "giá đã giảm", at: [3, 1], f: [["amount", "180000"]], v: "vẫn là một cái giá", s: "good", hide: true },
    } },
    idea: { cols: 3, phone: [["2,1"], ["1,2", "2,2", "3,2"]], links: [["menu", "price", "is"], ["pct", "price", "is"], ["amt", "price", "is"]], items: {
      price: { n: "Price", t: "hợp đồng", k: "i", at: [2, 1], v: "amount(), note()" },
      menu: { n: "MenuPrice", t: "cái lõi", at: [1, 2], f: [["giữ", "200000"]], v: "giá gốc" },
      pct: { n: "PercentOff", t: "lớp bọc", at: [2, 2], f: [["giữ", "Price"]], v: "giảm phần trăm" },
      amt: { n: "AmountOff", t: "lớp bọc", at: [3, 2], f: [["giữ", "Price"]], v: "trừ một số tiền" },
    } },
    run: { cols: 3, phone: [["2,1"], ["1,1"], ["1,2"], ["2,2"], ["3,2"]], links: [], items: {
      app: { n: "Ứng dụng", i: "phone", k: "app", at: [1, 1], v: "cần số tiền" },
      nest: { w: "nest", at: [2, 1, 2, 1], title: "Nhìn từ ngoài vào", layers: [{ n: "MenuPrice", v: "giá gốc", c: "go" }] },
      amt: { n: "AmountOff", at: [1, 2], f: [["off", "20000"], ["trả lời", "?"]], hide: true },
      pct: { n: "PercentOff", at: [2, 2], f: [["percent", "10"], ["trả lời", "?"]], hide: true },
      menu: { n: "MenuPrice", at: [1, 2], f: [["amount", "200000"]] },
    } },
    more: { cols: 3, phone: [["2,1"], ["1,1"], ["1,2"], ["2,2"], ["3,2"]], items: {
      app: { n: "Ứng dụng", i: "phone", k: "app", at: [1, 1], v: "khách có hai phiếu" },
      nest: { w: "nest", at: [2, 1, 2, 1], title: "Nhìn từ ngoài vào", layers: [{ n: "AmountOff", v: "trừ 10000", c: "go" }, { n: "AmountOff", v: "trừ 20000", c: "go" }, { n: "MenuPrice", v: "200000", c: "go" }] },
      late: { n: "AmountOff 10000", t: "phiếu xin lỗi", at: [1, 2], f: [["off", "10000"], ["trả lời", "?"]] },
      area: { n: "AmountOff 20000", t: "phiếu khu mới", at: [2, 2], f: [["off", "20000"], ["trả lời", "?"]] },
      menu: { n: "MenuPrice", at: [3, 2], f: [["amount", "200000"]] },
    } },
    fee: { cols: 3, phone: [["2,1"], ["1,1"], ["1,2"], ["2,2", "3,2"]], items: {
      app: { n: "Ứng dụng", i: "phone", k: "app", at: [1, 1], v: "cần số tiền" },
      nest: { w: "nest", at: [2, 1, 2, 1], title: "Nhìn từ ngoài vào", layers: [{ n: "ServiceFee", v: "cộng 5000", c: "alt" }, { n: "AmountOff", v: "trừ 10000", c: "go" }, { n: "AmountOff", v: "trừ 20000", c: "go" }, { n: "MenuPrice", v: "200000", c: "go" }] },
      fee: { n: "ServiceFee", t: "lớp mới", at: [1, 2], f: [["fee", "5000"], ["trả lời", "?"]], s: "new" },
      late: { n: "AmountOff 10000", t: "phiếu xin lỗi", at: [2, 2], f: [["off", "10000"], ["trả lời", "?"]], v: "giữ nguyên", s: "good" },
      area: { n: "AmountOff 20000", t: "phiếu khu mới", at: [3, 2], f: [["off", "20000"], ["trả lời", "?"]], v: "giữ nguyên", s: "good" },
    } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Có yêu cầu mới thì phải làm gì?", cols: ["Yêu cầu", "Mỗi ưu đãi một ô", "Dùng Decorator"], rows: [["Khách có hai phiếu", ["sửa hàm `setVoucher`", "warn"], ["bọc hai lần", "ok"]], ["Đổi thứ tự tính", ["sửa công thức chung", "bad"], ["đổi thứ tự bọc", "ok"]], ["Thêm loại ưu đãi", ["thêm ô, sửa công thức", "bad"], ["thêm một lớp", "go"]], ["Các ưu đãi cũ", ["nằm chung một công thức", "warn"], ["giữ nguyên", "ok"]]] },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi có nhiều việc phụ phối hợp tùy ý, và tổ hợp chỉ biết lúc chạy." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Các bước luôn đủ mặt và luôn cùng thứ tự: một hàm tính lần lượt dễ đọc hơn." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Ba mẫu cùng bọc một đối tượng", cols: ["", "Hợp đồng", "Bọc để làm gì?"], rows: [["Decorator", "giữ nguyên", "**Thêm việc**, chồng được nhiều lớp"], ["Proxy", "giữ nguyên", "**Canh việc gọi**: có cho gọi không, gọi lúc nào"], ["Adapter", "**đổi** sang hợp đồng khác", "Cho vừa chỗ cần dùng"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "offers", wide: true, h: "Một phần cơm 200.000đ, ba khoản cộng trừ khác nhau", t: "Lúc đầu mỗi đơn chỉ dùng một ưu đãi, nên tính rất dễ." },
    { p: 0, b: "offers", wide: true, h: "Khách muốn dùng cả hai ưu đãi, và thứ tự làm đổi kết quả", t: "Hội viên có phiếu thì được dùng cả hai. Mỗi chiến dịch lại chồng ưu đãi theo một kiểu, nên **cùng hai ưu đãi** mà ra hai số tiền.", set: { two: { hide: false } } },
    { p: 1, b: "naive", h: "Mỗi ưu đãi một ô, công thức viết sẵn", t: "Ưu đãi nào không dùng thì để bằng 0. Công thức luôn giảm phần trăm trước, rồi mới trừ phiếu.", code: { src: "java/Before.java#gia", from: "void setPercentOff", to: "return result + serviceFee" }, on: ["base * (100 - percentOff)", "result - voucher", "return result + serviceFee"] },
    { p: 1, b: "naive", h: "Khách có hai phiếu, phiếu sau ghi đè phiếu trước", t: "Chỉ có một ô `voucher`. Phiếu 20.000đ mất tăm, khách phải trả 190.000đ thay vì **170.000đ**.", code: "java/Before.java#hai-phieu", flows: [
      { f: "app", to: "price", m: "setVoucher(20000)", on: "price.setVoucher(20_000)", set: { price: { f: [["base", "200000"], ["percentOff", "0"], ["voucher", "20000"], ["serviceFee", "0"]] } } },
      { f: "app", to: "price", m: "setVoucher(10000)", on: "price.setVoucher(10_000)", c: "bad", set: { price: { s: "bad", v: "mất phiếu 20000", f: [["base", "200000"], ["percentOff", "0"], ["voucher", "10000"], ["serviceFee", "0"]] } } },
      { f: "app", to: "price", m: "amount()", on: "price.amount()" },
      { f: "price", to: "app", m: "190000", r: true, c: "bad", set: { app: { v: "đúng ra là 170.000đ" } }, out: ["before.txt", 1] }] },
    { p: 1, b: "naive", reset: true, h: "Chiến dịch bảo trừ phiếu trước, công thức không nghe", t: "Gọi `setVoucher` trước cũng vô ích, vì **thứ tự nằm chết trong công thức**. Đúng ra khách phải trả 162.000đ.", code: { src: "java/Before.java#gia", from: "void setPercentOff", to: "return result + serviceFee" }, flows: [
      { f: "app", to: "price", m: "setVoucher(20000)", on: "voucher = amount", set: { price: { f: [["base", "200000"], ["percentOff", "0"], ["voucher", "20000"], ["serviceFee", "0"]] } } },
      { f: "app", to: "price", m: "setPercentOff(10)", on: "percentOff = percent", set: { price: { f: [["base", "200000"], ["percentOff", "10"], ["voucher", "20000"], ["serviceFee", "0"]] } } },
      { f: "app", to: "price", m: "amount()", on: ["base * (100 - percentOff)", "result - voucher"], c: "bad", set: { price: { s: "bad", v: "luôn giảm phần trăm trước" } } },
      { f: "price", to: "app", m: "160000", r: true, c: "bad", set: { app: { v: "đúng ra là 162.000đ" } }, out: 2 }] },
    { p: 2, b: "inout", h: "Ưu đãi nhận vào một cái giá, đưa ra một cái giá khác", t: "Giá gốc và giá đã giảm cùng một hợp đồng `Price`. Ai cầm một cái giá cũng chỉ cần hỏi: bao nhiêu tiền?", code: "java/Main.java#hop-dong", on: "int amount()", flows: [
      { f: "a", to: "offer", m: "200000" },
      { f: "offer", to: "b", m: "180000", c: "ok", set: { b: { hide: false } } }] },
    { p: 2, b: "idea", h: "Lớp bọc cũng là một Price, và giữ một Price bên trong", t: "Nó hỏi `inner` trước, rồi thêm phần của mình. Vì `inner` có thể là một lớp bọc khác, nên chồng bao nhiêu lớp cũng được.", code: { src: "java/Main.java#lop-boc", to: "\", trừ \"" }, on: ["record PercentOff(Price inner", "record AmountOff(Price inner"] },
    { p: 2, b: "run", h: "Chưa bọc gì: giá gốc trả lời thẳng 200.000đ", t: "`MenuPrice` nằm trong cùng, không phải hỏi ai.", code: { src: "java/Main.java#dung", from: "Price menu", to: "new PercentOff(new AmountOff" }, keep: ["nest"], flows: [
      { f: "app", to: "menu", m: "amount()", on: "print(menu)" },
      { f: "menu", to: "app", m: "200000", r: true, c: "ok", set: { app: { v: "nhận 200.000đ" } }, out: ["expected.txt", 1] }] },
    { p: 2, b: "run", h: "Bọc hai lớp: câu hỏi đi từ ngoài vào trong", t: "Ứng dụng chỉ thấy lớp ngoài cùng. Lớp nào cũng chưa trả lời được ngay, vì còn phải hỏi thứ bên trong.", on: "new AmountOff(new PercentOff(menu, 10), 20_000)", links: [["amt", "pct"], ["pct", "menu"]], set: { menu: { at: [3, 2] }, app: { v: "cần số tiền" }, amt: { hide: false }, pct: { hide: false }, nest: { layers: [{ n: "AmountOff", v: "trừ 20000", c: "go" }, { n: "PercentOff", v: "giảm 10%", c: "go" }, { n: "MenuPrice", v: "200000", c: "go" }] } }, flows: [
      { f: "app", to: "amt", m: "amount()", set: { nest: { on: 0 }, amt: { s: "on" } } },
      { f: "amt", to: "pct", m: "inner.amount()", set: { nest: { on: 1 }, pct: { s: "on" } } },
      { f: "pct", to: "menu", m: "inner.amount()", set: { nest: { on: 2 }, menu: { s: "on" } } }] },
    { p: 2, b: "run", h: "Con số đi ngược ra, qua mỗi lớp lại đổi một lần", t: "Lớp **trong cùng** tính trước: giảm 10% còn 180.000đ. Ra tới lớp ngoài mới trừ 20.000đ, còn 160.000đ.", code: { src: "java/Main.java#lop-boc", to: "\", trừ \"" }, links: [], flows: [
      { f: "menu", to: "pct", m: "200000", r: true, c: "ok", set: { menu: { s: "" }, pct: { s: "on" }, nest: { on: 1 } } },
      { f: "pct", to: "amt", m: "180000", r: true, c: "ok", on: "inner.amount() * (100 - percent)", set: { pct: { s: "good", f: [["percent", "10"], ["trả lời", "180000"]] }, nest: { on: 0, layers: [{ n: "AmountOff", v: "trừ 20000", c: "go" }, { n: "PercentOff", v: "= 180000", c: "ok" }, { n: "MenuPrice", v: "200000", c: "ok" }] } } },
      { f: "amt", to: "app", m: "160000", r: true, c: "ok", on: "inner.amount() - off", set: { amt: { s: "good", f: [["off", "20000"], ["trả lời", "160000"]] }, nest: { on: null, layers: [{ n: "AmountOff", v: "= 160000", c: "ok" }, { n: "PercentOff", v: "= 180000", c: "ok" }, { n: "MenuPrice", v: "200000", c: "ok" }] }, app: { v: "nhận 160.000đ" } }, out: 2 }] },
    { p: 2, b: "run", h: "Đổi chỗ hai lớp bọc: cùng hai ưu đãi, ra 162.000đ", t: "Giờ phiếu nằm trong nên được trừ trước. Không lớp nào phải sửa, chỉ có **thứ tự bọc** ở nơi gọi là khác.", code: { src: "java/Main.java#dung", from: "Price menu", to: "new PercentOff(new AmountOff" }, on: "new PercentOff(new AmountOff(menu, 20_000), 10)", links: [["pct", "amt"], ["amt", "menu"]], set: { app: { v: "cần số tiền" }, pct: { at: [1, 2], s: "", f: [["percent", "10"], ["trả lời", "?"]] }, amt: { at: [2, 2], s: "", f: [["off", "20000"], ["trả lời", "?"]] }, nest: { layers: [{ n: "PercentOff", v: "giảm 10%", c: "go" }, { n: "AmountOff", v: "trừ 20000", c: "go" }, { n: "MenuPrice", v: "200000", c: "go" }] } }, flows: [
      { f: "app", to: "pct", m: "amount()", set: { nest: { on: 0 } } },
      { f: "pct", to: "amt", m: "inner.amount()", set: { nest: { on: 1 } } },
      { f: "amt", to: "menu", m: "inner.amount()", set: { nest: { on: 2 } } },
      { f: "menu", to: "amt", m: "200000", r: true, c: "ok", set: { nest: { on: 1 } } },
      { f: "amt", to: "pct", m: "180000", r: true, c: "ok", set: { amt: { s: "good", f: [["off", "20000"], ["trả lời", "180000"]] }, nest: { on: 0, layers: [{ n: "PercentOff", v: "giảm 10%", c: "go" }, { n: "AmountOff", v: "= 180000", c: "ok" }, { n: "MenuPrice", v: "200000", c: "ok" }] } } },
      { f: "pct", to: "app", m: "162000", r: true, c: "ok", set: { pct: { s: "good", f: [["percent", "10"], ["trả lời", "162000"]] }, nest: { on: null, layers: [{ n: "PercentOff", v: "= 162000", c: "ok" }, { n: "AmountOff", v: "= 180000", c: "ok" }, { n: "MenuPrice", v: "200000", c: "ok" }] }, app: { v: "nhận 162.000đ" } }, out: 3 }] },
    { p: 3, b: "more", h: "Khách có hai phiếu: bọc hai lần, không phiếu nào bị đè", t: "Danh sách phiếu chỉ biết lúc chạy nên dùng vòng lặp để bọc. Hai lớp cùng loại, mỗi lớp giữ số tiền riêng, còn đúng **170.000đ**.", code: { src: "java/Main.java#dung", from: "Price price = menu", to: "print(new ServiceFee" }, on: "for (int voucher", links: [["late", "area"], ["area", "menu"]], flows: [
      { f: "app", to: "late", m: "amount()", set: { nest: { on: 0 } } },
      { f: "late", to: "area", m: "inner.amount()", set: { nest: { on: 1 } } },
      { f: "area", to: "menu", m: "inner.amount()", set: { nest: { on: 2 } } },
      { f: "menu", to: "area", m: "200000", r: true, c: "ok", set: { nest: { on: 1 } } },
      { f: "area", to: "late", m: "180000", r: true, c: "ok", set: { area: { s: "good", f: [["off", "20000"], ["trả lời", "180000"]] }, nest: { on: 0, layers: [{ n: "AmountOff", v: "trừ 10000", c: "go" }, { n: "AmountOff", v: "= 180000", c: "ok" }, { n: "MenuPrice", v: "200000", c: "ok" }] } } },
      { f: "late", to: "app", m: "170000", r: true, c: "ok", set: { late: { s: "good", f: [["off", "10000"], ["trả lời", "170000"]] }, app: { v: "đủ cả hai phiếu" }, nest: { on: null, layers: [{ n: "AmountOff", v: "= 170000", c: "ok" }, { n: "AmountOff", v: "= 180000", c: "ok" }, { n: "MenuPrice", v: "200000", c: "ok" }] } } }] },
    { p: 3, b: "fee", h: "Thêm phí dịch vụ: một lớp mới bọc ngoài cùng", t: "`ServiceFee` không cần biết bên trong có mấy phiếu, nó chỉ cộng 5.000đ vào câu trả lời. Các lớp cũ **giữ nguyên**.", on: "new ServiceFee(price, 5_000)", c: "alt", links: [["fee", "late"], ["late", "area"]], keep: ["area"], flows: [
      { f: "app", to: "fee", m: "amount()", c: "alt", set: { nest: { on: 0 } } },
      { f: "fee", to: "late", m: "inner.amount()", c: "alt", set: { nest: { on: 1 } } },
      { f: "late", to: "fee", m: "170000", r: true, c: "ok", set: { late: { f: [["off", "10000"], ["trả lời", "170000"]] }, area: { f: [["off", "20000"], ["trả lời", "180000"]] }, nest: { on: 0, layers: [{ n: "ServiceFee", v: "cộng 5000", c: "alt" }, { n: "AmountOff", v: "= 170000", c: "ok" }, { n: "AmountOff", v: "= 180000", c: "ok" }, { n: "MenuPrice", v: "200000", c: "ok" }] } } },
      { f: "fee", to: "app", m: "175000", r: true, c: "ok", set: { fee: { f: [["fee", "5000"], ["trả lời", "175000"]] }, nest: { on: null, layers: [{ n: "ServiceFee", v: "= 175000", c: "alt" }, { n: "AmountOff", v: "= 170000", c: "ok" }, { n: "AmountOff", v: "= 180000", c: "ok" }, { n: "MenuPrice", v: "200000", c: "ok" }] }, app: { v: "nhận 175.000đ" } }, out: 4 }] },
    { p: 3, b: "cmp", wide: true, h: "Yêu cầu mới không đụng tới các lớp cũ", t: "Đừng tạo lớp con cho từng tổ hợp. Ba ưu đãi đã có 7 tổ hợp, tính cả thứ tự thì là 15." },
    { p: 4, b: "end", wide: true, h: "Cái giá: nhiều lớp nhỏ, và dễ xếp sai thứ tự", t: "Trình biên dịch chấp nhận cả hai cách xếp. Hãy gom việc bọc vào **một chỗ** và viết kiểm thử cho con số cuối." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với Proxy và Adapter", t: "Cả ba đều đứng trước một đối tượng. Hãy hỏi: hợp đồng có đổi không, và bọc để làm gì?", set: { kin: { hide: false } } },
  ],
};
