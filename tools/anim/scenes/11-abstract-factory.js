/* One table column per country: each column is a set that must stay together. */
const SETS = [["Trả tiền", "VietQR, tính bằng đồng", "PromptPay, tính bằng baht"], ["Hóa đơn", "tiếng Việt, ghi \"đ\"", "tiếng Anh, ghi \"THB\""], ["Địa chỉ", "số nhà, phường, thành phố", "số nhà, khu, thành phố, mã bưu chính"]];
const SCENE = {
  search: "Step-by-step animation in Vietnamese of the Abstract Factory pattern: a Bangkok order pays in baht but gets a Vietnamese invoice, then the checkout takes payment, address format and invoice from one country kit, and swapping the kit swaps the whole family.",
  boards: {
    sets: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Vài chi tiết phải theo từng nước", cols: ["", "Việt Nam", "Thái Lan"], rows: SETS },
      n: { w: "note", at: [1, 2, 2, 1], c: "warn", t: "Trả tiền của cột này đi với hóa đơn của cột kia thì ra một đơn hàng sai.", hide: true },
    } },
    naive: { cols: 3, items: {
      app: { n: "Khách ở Bangkok", i: "phone", k: "app", at: [1, 1, 1, 2], f: [["đơn", "D-42"], ["tổng", "180 baht"]] },
      pay: { n: "Checkout", i: "money", t: "phần thu tiền", at: [3, 1], v: "có hỏi nước nào" },
      inv: { n: "InvoicePrinter", i: "bill", t: "phần in hóa đơn", at: [3, 2], s: "off", v: "viết từ ngày đầu" },
    } },
    idea: { cols: 3, phone: [["1,1"], ["2,1"], ["1,2", "2,2"], ["3,2"]], links: [["shop", "kit", "has"]], items: {
      shop: { n: "Checkout", i: "cart", t: "nơi đặt hàng", at: [1, 1], v: "không hỏi nước nào" },
      kit: { n: "CountryKit", t: "hợp đồng của nhà máy", k: "i", at: [2, 1, 2, 1], f: [["payment()", "trả tiền"], ["addressFormat()", "địa chỉ"], ["newInvoice()", "hóa đơn"]] },
      vn: { n: "VietnamKit", at: [1, 2], v: "đủ bộ Việt Nam", hide: true },
      th: { n: "ThailandKit", at: [2, 2], v: "đủ bộ Thái Lan", hide: true },
      la: { n: "LaosKit", t: "nước mới", at: [3, 2], v: "đủ bộ của Lào", s: "new", hide: true },
    } },
    run: { cols: 3, phone: [["2,1", "1,1"], ["1,2", "2,2", "3,2"], ["3,1"]], links: [["shop", "vn", "has"]], items: {
      vn: { n: "VietnamKit", t: "nhà máy", at: [1, 1], s: "on", f: [["tiền", "đồng"], ["chữ", "tiếng Việt"]], v: "đủ bộ Việt Nam" },
      shop: { n: "Checkout", i: "cart", t: "nơi đặt hàng", at: [2, 1], f: [["đơn", "D-41"], ["tổng", "?"]] },
      th: { n: "ThailandKit", t: "nhà máy", at: [3, 1], s: "off", f: [["tiền", "baht"], ["chữ", "tiếng Anh"]], v: "đủ bộ Thái Lan" },
      inv: { n: "Hóa đơn", t: "Việt Nam", i: "bill", at: [1, 2], v: "chưa có món", hide: true },
      adr: { n: "Địa chỉ", t: "Việt Nam", i: "pin", at: [2, 2], v: "có phường", hide: true },
      pay: { n: "Trả tiền", t: "Việt Nam", i: "money", at: [3, 2], v: "VietQR", hide: true },
      inv2: { n: "Hóa đơn", t: "Thái Lan", i: "bill", at: [1, 2], v: "chưa có món", hide: true },
      adr2: { n: "Địa chỉ", t: "Thái Lan", i: "pin", at: [2, 2], v: "có mã bưu chính", hide: true },
      pay2: { n: "Trả tiền", t: "Thái Lan", i: "money", at: [3, 2], v: "PromptPay", hide: true },
    } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Phải viết những gì?", cols: ["", "Mở thêm nước Lào", "Mỗi nước thêm cách ghi số điện thoại"], rows: [["Hợp đồng `CountryKit`", ["giữ nguyên", "ok"], ["thêm một hàm", "warn"]], ["VietnamKit, ThailandKit", ["giữ nguyên", "ok"], ["phải sửa hết", "bad"]], ["Code mới", ["LaosKit và đồ của nó", "go"], ["một cách ghi cho mỗi nước", "warn"]]] },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi vài thứ phải khớp nhau, lẫn bộ là lỗi thật, và số bộ sẽ còn tăng." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Các bộ chỉ khác vài con số hay vài chữ: một file cấu hình cho mỗi nước gọn hơn nhiều lớp." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Hai mẫu cùng lo việc tạo đối tượng", cols: ["", "Tạo ra bao nhiêu?", "Nhà máy là gì?"], rows: [["Abstract Factory", "**Cả bộ** thứ phải đi cùng nhau", "Một **đối tượng** riêng, được đưa vào"], ["Factory Method", "**Một** thứ", "Một **hàm** của chính lớp đang dùng nó"]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "sets", wide: true, h: "Món Tới mở thêm ở Thái Lan", t: "Đặt món thì ở đâu cũng giống nhau. Nhưng trả tiền, hóa đơn và địa chỉ phải theo từng nước." },
    { p: 0, b: "sets", wide: true, h: "Mỗi cột là một bộ, và không được lẫn cột", t: "Khách quét PromptPay thì hóa đơn cũng phải ghi THB. Các thứ trong cùng một cột luôn **đi với nhau**.", set: { t: { rows: SETS.map(([a, b, c]) => [a, [b, "go"], [c, "alt"]]) }, n: { hide: false } } },
    { p: 1, b: "naive", h: "Cách nhanh nhất: chỗ nào khác thì hỏi đang ở nước nào", t: "Phần thu tiền vừa được sửa như vậy: ở Thái Lan thì quét PromptPay, còn lại thì VietQR.", code: "java/Before.java#thu-tien", on: "country.equals(\"TH\")" },
    { p: 1, b: "naive", h: "Phần in hóa đơn nằm ở file khác, không ai nhớ tới", t: "Người khác viết nó từ hồi chỉ có một nước, nên nó không hỏi gì cả. Chữ và ký hiệu tiền đều ghi sẵn là của Việt Nam.", code: "java/Before.java#hoa-don", on: "return \"Hóa đơn \"", c: "warn", set: { inv: { s: "warn", v: "không hỏi nước nào" } } },
    { p: 1, b: "naive", h: "Đơn D-42 ở Bangkok: khách quét PromptPay 180 THB", t: "Phần thu tiền biết đây là Thái Lan, nên lời mời trả tiền ra đúng.", code: "java/Before.java#thu-tien", flows: [{ f: "app", to: "pay", m: "askPayment(\"TH\", 180)", on: "country.equals(\"TH\")" }, { f: "pay", to: "app", m: "Quét PromptPay 180 THB", r: true, c: "ok", set: { pay: { s: "good" } }, out: ["before.txt", 2] }] },
    { p: 1, b: "naive", h: "Rồi khách nhận hóa đơn tiếng Việt, ghi 180đ", t: "Từng dòng đều chạy được, không có gì báo lỗi. Cái sai là hai dòng đó **không cùng một bộ**.", code: "java/Before.java#hoa-don", keep: ["pay"], flows: [{ f: "app", to: "inv", m: "print(\"D-42\", 2, 180)", on: "static String print" }, { f: "inv", to: "app", m: "Hóa đơn D-42, tổng 180đ", r: true, c: "bad", on: "return \"Hóa đơn \"", set: { inv: { s: "bad" }, app: { s: "bad", v: "sao lại là 180đ?" } }, out: 3 }] },
    { p: 2, b: "idea", h: "Đừng chọn từng thứ một, hãy chọn cả bộ", t: "`Checkout` giữ một **nhà máy** và xin từng thứ ở đó khi cần. Nó không hỏi đang ở nước nào, nên không có gì để quên.", code: { src: "java/Main.java#hop-dong", from: "interface CountryKit", to: "}" }, on: ["payment()", "addressFormat()", "newInvoice("] },
    { p: 2, b: "idea", h: "Mỗi nước một nhà máy, đồ của nước đó nằm cạnh nhau", t: "Nhà máy nào cũng phải viết đủ ba hàm của hợp đồng. Mở `ThailandKit` ra là thấy hết những gì Thái Lan cần.", code: { src: "java/Main.java#thai-lan", from: "class ThailandKit", to: "new ThaiInvoice(code)" }, on: ["public Payment payment()", "public AddressFormat addressFormat()", "public Invoice newInvoice"], set: { vn: { hide: false }, th: { hide: false } }, links: [["shop", "kit", "has"], ["vn", "kit", "is"], ["th", "kit", "is"]] },
    { p: 2, b: "run", h: "Đơn D-41 ở Việt Nam: xin nhà máy một hóa đơn mới", t: "Hóa đơn cộng dồn giá từng món, nên mỗi đơn phải có một cái **mới**. `Checkout` chỉ biết đó là một hóa đơn, không biết là của nước nào.", code: { src: "java/Main.java#noi-dung", from: "void place", to: "invoice.text()" }, flows: [{ f: "shop", to: "vn", m: "newInvoice(\"D-41\")", on: "kit.newInvoice(code)" }, { f: "vn", to: "shop", m: "một VietnamInvoice", r: true, c: "ok", set: { inv: { hide: false } } }, { f: "shop", to: "inv", m: "add(65000), add(55000)", on: "invoice.add(price)", set: { inv: { v: "2 món, 120000đ" }, shop: { f: [["đơn", "D-41"], ["tổng", "120000"]] } } }] },
    { p: 2, b: "run", h: "Cách ghi địa chỉ và cách trả tiền cũng xin từ nhà máy đó", t: "Mỗi lần cần một thứ, `Checkout` lại hỏi đúng đối tượng nó đang giữ. Không có dòng `if` nào.", code: { src: "java/Main.java#noi-dung", from: "void place", to: "invoice.text()" }, flows: [{ f: "shop", to: "vn", m: "addressFormat()", on: "kit.addressFormat()" }, { f: "vn", to: "shop", m: "cách ghi có phường", r: true, c: "ok", set: { adr: { hide: false } } }, { f: "shop", to: "adr", m: "format(12 Lê Lợi...)", on: "kit.addressFormat()", out: ["expected.txt", 1] }, { f: "shop", to: "vn", m: "payment()", on: "kit.payment()" }, { f: "vn", to: "shop", m: "cách trả VietQR", r: true, c: "ok", set: { pay: { hide: false } } }, { f: "shop", to: "pay", m: "ask(120000)", on: "kit.payment()", out: 2 }] },
    { p: 2, b: "run", h: "Ba thứ từ một nhà máy nên khớp nhau: tiền đồng, chữ Việt", t: "In nốt hóa đơn là xong đơn D-41. Cả bộ là đồ Việt Nam vì cả bộ ra từ một chỗ.", code: { src: "java/Main.java#noi-dung", from: "void place", to: "invoice.text()" }, keep: ["adr", "pay", "vn"], flows: [{ f: "shop", to: "inv", m: "text()", on: "invoice.text()" }, { f: "inv", to: "shop", m: "Hóa đơn D-41, tổng 120000đ", r: true, c: "ok", set: { inv: { s: "good" }, adr: { s: "good" }, pay: { s: "good" } }, out: 3 }] },
    { p: 2, b: "run", h: "Đưa vào ThailandKit: cả bộ đổi theo cùng lúc", t: "Vẫn lớp `Checkout` đó, chỉ khác nhà máy được đưa vào. Hình gom ba lần xin đồ lại một chỗ, để thấy cả ba đều là đồ Thái Lan.", code: { src: "java/Main.java#thai-lan", from: "class ThailandKit", to: "new ThaiInvoice(code)" }, links: [["shop", "th", "has"]], set: { vn: { at: [3, 1], s: "off" }, th: { at: [1, 1], s: "on" }, shop: { f: [["đơn", "D-42"], ["tổng", "?"]] }, inv: { hide: true }, adr: { hide: true }, pay: { hide: true } }, flows: [{ f: "shop", to: "th", m: "newInvoice(\"D-42\")", on: "public Invoice newInvoice" }, { f: "th", to: "shop", m: "một ThaiInvoice", r: true, c: "ok", set: { inv2: { hide: false } } }, { f: "shop", to: "th", m: "addressFormat()", on: "a.postcode()" }, { f: "th", to: "shop", m: "cách ghi có mã bưu chính", r: true, c: "ok", set: { adr2: { hide: false } } }, { f: "shop", to: "th", m: "payment()", on: "public Payment payment()" }, { f: "th", to: "shop", m: "cách trả PromptPay", r: true, c: "ok", set: { pay2: { hide: false } } }] },
    { p: 2, b: "run", h: "Đơn D-42: địa chỉ, tiền và hóa đơn đều đúng kiểu Thái Lan", t: "`place` chạy đúng những dòng cũ. Tổng 120 + 60 = 180, mời trả bằng THB và hóa đơn cũng ghi THB.", code: { src: "java/Main.java#noi-dung", from: "kit.addressFormat()", to: "invoice.text()" }, flows: [{ f: "shop", to: "inv2", m: "add(120), add(60)", set: { inv2: { v: "2 món, 180 THB" }, shop: { f: [["đơn", "D-42"], ["tổng", "180"]] } } }, { f: "shop", to: "adr2", m: "format(99 Sukhumvit...)", on: "kit.addressFormat()", set: { adr2: { s: "good" } }, out: 4 }, { f: "shop", to: "pay2", m: "ask(180)", on: "kit.payment()", set: { pay2: { s: "good" } }, out: 5 }, { f: "shop", to: "inv2", m: "text()", c: "ok", on: "invoice.text()", set: { inv2: { s: "good" } }, out: 6 }] },
    { p: 3, b: "idea", h: "Mở ở Lào: viết LaosKit, còn lại để yên", t: "Viết các thành phần của Lào, gom vào một nhà máy, rồi thêm một dòng ở `kitFor`. Đó là **nơi duy nhất** hỏi đang ở nước nào.", code: { src: "java/Main.java#dung", from: "static CountryKit kitFor", to: "default" }, on: "return switch (country)", c: "alt", set: { shop: { s: "good", v: "giữ nguyên" }, vn: { hide: false, s: "good", v: "giữ nguyên" }, th: { hide: false, s: "good", v: "giữ nguyên" }, la: { hide: false } }, links: [["shop", "kit", "has"], ["vn", "kit", "is"], ["th", "kit", "is"], ["la", "kit", "is"]] },
    { p: 3, b: "cmp", wide: true, h: "Thêm một nước thì dễ, thêm một loại đồ thì khó", t: "Hợp đồng có thêm một hàm thì **mọi** nhà máy đang có đều phải viết hàm đó. Bù lại, trình biên dịch chỉ ra nước nào còn thiếu." },
    { p: 4, b: "end", wide: true, h: "Cái giá: nhiều lớp và nhiều hợp đồng", t: "Hai nước với ba thành phần đã có 4 hợp đồng và 2 nhà máy, chưa kể các lớp cụ thể. Danh sách thành phần còn đổi mỗi tuần thì chưa nên dùng." },
    { p: 4, b: "end", wide: true, h: "Đừng nhầm với Factory Method", t: "Hãy hỏi: **lấy lẫn một thứ của bộ khác thì có sai không?** Có thì nghĩ tới Abstract Factory.", set: { kin: { hide: false } } },
  ],
};
