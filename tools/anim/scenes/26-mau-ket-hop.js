const SCENE = {
  search: "Step-by-step animation in Vietnamese of compound patterns and MVC: a kitchen board where one tap travels from view to controller to model and back to every view, with Strategy, Observer and Composite each doing one job.",
  boards: {
    need: { cols: 3, phone: [["1,1"], ["1,2"], ["2,1", "3,1"]], items: {
      chef: { n: "Màn hình của bếp", i: "cook", at: [1, 1], f: [["M1", "chờ nấu"], ["M2", "chờ nấu"]], v: "đầu bếp chạm để đổi" },
      count: { n: "Ô đếm", i: "screen", at: [2, 1], f: [["còn", "2 món"]], v: "chỉ cần một con số", hide: true },
      wall: { n: "Màn hình treo tường", i: "screen", at: [3, 1], f: [["M1", "chờ nấu"], ["M2", "chờ nấu"]], v: "phục vụ chỉ xem", hide: true },
      way: { w: "cells", at: [1, 2, 3, 1], title: "Một món đi qua ba bước", rows: [{ c: [["1. chờ nấu", "go"], ["2. đang nấu", "warn"], ["3. xong", "ok"]] }] },
    } },
    naive: { cols: 3, phone: [["1,1"], ["2,1"], ["3,1", "3,2"]], items: {
      cook: { n: "Đầu bếp", i: "cook", k: "app", at: [1, 1, 1, 2] },
      scr: { n: "Màn hình của bếp", i: "screen", t: "ôm cả ba việc", at: [2, 1, 1, 2], f: [["M1", "chờ nấu"], ["M2", "chờ nấu"], ["luật chuyển bước", "ở đây"], ["cách vẽ", "ở đây"]] },
      count: { n: "Ô đếm", i: "screen", at: [3, 1], f: [["còn", "?"]], hide: true },
      wall: { n: "Màn hình treo tường", i: "screen", at: [3, 2], f: [["M1", "?"], ["M2", "?"]], hide: true },
    } },
    roles: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Ba vai của MVC", cols: ["Vai", "Lo việc gì", "Không được biết"], rows: [["**Model**", ["dữ liệu và luật chuyển bước", "go"], ["có màn hình nào, vẽ ra sao", "off"]], ["**View**", ["vẽ những gì model đang có", "go"], ["luật chuyển bước", "off"]], ["**Controller**", ["dịch lần chạm thành việc trên model", "go"], ["cách vẽ", "off"]]] },
      n: { w: "note", at: [1, 2, 2, 1], c: "go", t: "Dữ liệu chỉ nằm ở một nơi. Bao nhiêu màn hình cũng đọc từ đó nên không thể lệch nhau." },
    } },
    run: { cols: 3, phone: [["1,1", "2,1"], ["3,1", "3,2"], ["2,2"]], links: [["list", "chef"], ["chef", "model"]], items: {
      cook: { n: "Đầu bếp", i: "cook", k: "app", at: [1, 1] },
      list: { n: "ListScreen", i: "screen", t: "View", at: [2, 1], f: [["M1", "?"], ["M2", "?"]] },
      chef: { n: "ChefController", t: "Controller", at: [3, 1], v: "dịch lần chạm" },
      model: { n: "KitchenModel", i: "db", t: "Model", at: [3, 2], f: [["M1", "chờ nấu"], ["M2", "chờ nấu"]], v: "giữ dữ liệu và luật" },
      count: { n: "CountScreen", i: "screen", t: "View", at: [2, 2], f: [["còn", "?"]] },
    } },
    tree: { cols: 2, items: {
      tr: { w: "tree", at: [1, 1], title: "Bên trong một màn hình", nodes: [{ id: "m", t: "Màn hình", v: "draw()", c: "go" }, { id: "k1", p: "m", t: "Khung", v: "draw()", c: "go" }, { id: "k2", p: "m", t: "Khung", v: "draw()", c: "go" }, { id: "c1", p: "k1", t: "Chữ", v: "draw()", c: "ok" }, { id: "n1", p: "k1", t: "Nút", v: "draw()", c: "ok" }, { id: "c2", p: "k2", t: "Chữ", v: "draw()", c: "ok" }, { id: "n2", p: "k2", t: "Nút", v: "draw()", c: "ok" }] },
      n: { w: "table", at: [2, 1], title: "Ba mẫu trong MVC", cols: ["Mẫu", "Nằm ở đâu", "Lo việc gì"], rows: [["Strategy", "giữa view và controller", "một lần chạm nghĩa là gì"], ["Observer", "giữa model và view", "báo khi có thay đổi"], ["Composite", "trong view", "vẽ cả cây bằng một lời gọi"]], hl: { 2: "go" } },
    } },
    wall: { cols: 2, phone: [["1,1", "2,1"], ["1,2"], ["2,2"]], links: [["wall", "ro"]], items: {
      staff: { n: "Phục vụ", i: "user", k: "app", at: [1, 1] },
      wall: { n: "ListScreen", i: "screen", t: "màn hình treo tường", at: [1, 2], f: [["M1", "xong"], ["M2", "chờ nấu"]], v: "vẫn là lớp cũ" },
      ro: { n: "ReadOnlyController", t: "vừa thêm", at: [2, 2], s: "new", v: "không giữ model" },
      model: { n: "KitchenModel", i: "db", t: "Model", at: [2, 1], f: [["M1", "xong"], ["M2", "chờ nấu"]], v: "giữ nguyên" },
    } },
    cmp: { cols: 2, items: {
      t: { w: "table", at: [1, 1, 2, 1], title: "Thêm hai màn hình thì phải đụng vào đâu?", cols: ["Nơi", "Một màn hình ôm hết", "Dùng MVC"], rows: [["Dữ liệu", ["chép ra, rồi lệch", "bad"], ["giữ nguyên, chỉ một nơi", "ok"]], ["Luật chuyển bước", ["nằm trong màn hình của bếp", "warn"], ["giữ nguyên trong model", "ok"]], ["Ô đếm", ["chép danh sách để đếm", "bad"], ["thêm `CountScreen` và một dòng `watch`", "alt"]], ["Màn hình treo tường", ["chép danh sách để vẽ", "bad"], ["thêm một controller, dùng lại `ListScreen`", "alt"]]] },
    } },
    end: { cols: 2, items: {
      yes: { w: "note", at: [1, 1], c: "ok", t: "Dùng khi nhiều màn hình cùng hiện một dữ liệu, hoặc cùng một màn hình mà phản ứng khác nhau." },
      no: { w: "note", at: [2, 1], c: "warn", t: "Trang giới thiệu không có dữ liệu thay đổi thì không cần ba vai." },
      kin: { w: "table", at: [1, 2, 2, 1], title: "Có nhiều mẫu thì đã là mẫu kết hợp chưa?", cols: ["", "Các mẫu bên trong", "Có phải mẫu kết hợp?"], rows: [["Luồng đặt hàng", "Facade, Strategy, State và bốn mẫu khác", ["Không. Mỗi mẫu gỡ một khó khăn riêng", "warn"]], ["MVC", "Observer, Strategy, Composite", ["Có. Cả nhóm cùng gỡ một vấn đề", "ok"]], ["MVC trên máy chủ web", "Không còn Observer", ["Một biến thể. Model không báo được cho trang đã gửi đi", "go"]]], hide: true },
    } },
  },
  steps: [
    { p: 0, b: "need", wide: true, h: "Bếp có một bảng hiện các món đang chờ", t: "Mỗi món đi từ chờ nấu, sang đang nấu, tới xong. Đầu bếp chạm vào món nào thì món đó sang bước kế tiếp." },
    { p: 0, b: "need", wide: true, h: "Rồi quán muốn thêm hai màn hình nữa", t: "Một ô đếm còn mấy món. Một màn hình treo tường cho nhân viên phục vụ, **chỉ xem, không chạm được**. Cả ba cùng nói về một danh sách món.", set: { count: { hide: false }, wall: { hide: false } } },
    { p: 1, b: "naive", wide: true, h: "Bản đầu tiên: một màn hình ôm hết mọi việc", t: "Nó giữ danh sách, vẽ danh sách, và tự đổi trạng thái khi đầu bếp chạm vào. Chỉ có một màn hình thì cách này chạy ổn.", keep: ["scr"], flows: [{ f: "cook", to: "scr", m: "chạm M1", set: { scr: { f: [["M1", "đang nấu"], ["M2", "chờ nấu"], ["luật chuyển bước", "ở đây"], ["cách vẽ", "ở đây"]] } } }] },
    { p: 1, b: "naive", wide: true, h: "Hai màn hình mới không có dữ liệu, nên phải chép ra", t: "Danh sách nằm trong màn hình của bếp. Muốn dùng thì chỉ còn cách lấy một **bản chép**. Lúc vừa chép xong thì ba nơi còn khớp nhau.", set: { count: { hide: false }, wall: { hide: false } }, flows: [{ f: "scr", to: "count", m: "bản chép", c: "warn", set: { count: { s: "warn", f: [["còn", "2 món"]] } } }, { f: "scr", to: "wall", m: "bản chép", c: "warn", w: true, set: { wall: { s: "warn", f: [["M1", "đang nấu"], ["M2", "chờ nấu"]] } } }] },
    { p: 1, b: "naive", wide: true, h: "Bếp nấu xong M1, hai màn hình kia vẫn hiện số cũ", t: "Chỉ còn 1 món, mà ô đếm vẫn báo 2. Dữ liệu nằm ở ba nơi, và không ai báo cho hai bản chép biết là đã có thay đổi.", keep: ["count", "wall"], flows: [{ f: "cook", to: "scr", m: "chạm M1", set: { scr: { f: [["M1", "xong"], ["M2", "chờ nấu"], ["luật chuyển bước", "ở đây"], ["cách vẽ", "ở đây"]] }, count: { s: "bad", v: "sai, chỉ còn 1 món" }, wall: { s: "bad", v: "sai, M1 đã xong" } } }] },
    { p: 2, b: "roles", wide: true, h: "Tách màn hình đó ra thành ba vai", t: "Đây là **MVC**: model, view, controller. Bên trong có ba mẫu, và ta sẽ gặp từng mẫu khi theo một lần chạm đi hết vòng." },
    { p: 2, b: "run", h: "Màn hình không giữ danh sách, nó đọc từ model", t: "`ListScreen` giữ một controller để hỏi, và một model để đọc. Hai màn hình đã nhờ model báo tin khi có thay đổi.", code: "java/Main.java#dung", keep: ["chef", "count"], flows: [{ f: "list", to: "model", m: "tickets()", on: "chefScreen.draw();" }, { f: "model", to: "list", m: "M1, M2", r: true, c: "ok", set: { list: { f: [["M1", "chờ nấu"], ["M2", "chờ nấu"]] } }, out: ["expected.txt", 1] }] },
    { p: 2, b: "run", h: "Chạm M1: màn hình không tự quyết, nó hỏi controller", t: "Chỗ này là **Strategy**. Màn hình chỉ biết hợp đồng `Controller`. Cắm controller khác vào thì cùng một lần chạm sẽ có nghĩa khác.", code: "java/Main.java#controller", set: { chef: { v: "Strategy: thay được", s: "on" } }, flows: [{ f: "cook", to: "list", m: "tap(\"M1\")", out: 2 }, { f: "list", to: "chef", m: "tapped(\"M1\")", on: "void tapped(String code);" }, { f: "chef", to: "model", m: "advance(\"M1\")", on: "model.advance(code)", set: { model: { f: [["M1", "đang nấu"], ["M2", "chờ nấu"]] } } }] },
    { p: 2, b: "run", h: "Model báo có thay đổi, từng màn hình tự đọc lại rồi vẽ", t: "Chỗ này là **Observer**. Model chỉ có một danh sách người nghe, không biết đó là màn hình. Ai cần gì thì tự đọc thứ đó.", code: { src: "java/Main.java#model", from: "void watch(", to: "List<Ticket> tickets()" }, set: { chef: { v: "dịch lần chạm", s: "" }, model: { v: "Observer: báo tin", s: "on" } }, flows: [{ f: "model", to: "list", m: "draw()", on: "watchers.forEach" }, { f: "list", to: "model", m: "tickets()", on: "List<Ticket> tickets()", set: { list: { f: [["M1", "đang nấu"], ["M2", "chờ nấu"]] } }, out: 3, outc: "ok" }, { f: "model", to: "count", m: "draw()", on: "watchers.forEach" }, { f: "count", to: "model", m: "tickets()", on: "List<Ticket> tickets()", set: { count: { f: [["còn", "2 món"]] } }, out: 4, outc: "ok" }] },
    { p: 2, b: "run", h: "Chạm lần nữa: tin đi đủ một vòng, hai màn hình cùng đúng", t: "Từ màn hình tới controller, tới model, rồi về **mọi** màn hình. M1 xong, và ô đếm xuống 1 món mà không ai phải nhắc nó.", code: { src: "java/Main.java#view", from: "void draw()", to: "void tap(" }, set: { model: { v: "giữ dữ liệu và luật", s: "" } }, flows: [{ f: "cook", to: "list", m: "tap(\"M1\")", on: "void tap(", out: 5 }, { f: "list", to: "chef", m: "tapped(\"M1\")", on: "void tap(" }, { f: "chef", to: "model", m: "advance(\"M1\")", set: { model: { f: [["M1", "xong"], ["M2", "chờ nấu"]] } } }, { f: "model", to: "list", m: "draw()", c: "ok", on: "void draw()", set: { list: { f: [["M1", "xong"], ["M2", "chờ nấu"]], s: "good" } }, out: 6 }, { f: "model", to: "count", m: "draw()", c: "ok", set: { count: { f: [["còn", "1 món"]], s: "good" } }, out: 7 }] },
    { p: 2, b: "tree", wide: true, h: "Mẫu thứ ba nằm bên trong màn hình: Composite", t: "Màn hình chứa khung, khung chứa nút và chữ. Gọi vẽ ở ngoài cùng là **cả cây** được vẽ. Ví dụ này dùng màn hình chữ nên không cần tới, nhưng thư viện giao diện nào cũng có." },
    { p: 3, b: "wall", h: "Màn hình treo tường: vẫn lớp cũ, chỉ cắm controller khác", t: "`ReadOnlyController` không cần model, nên chạm vào M2 thì M2 vẫn nguyên. Lớp `ListScreen` không có câu `if` nào hỏi đây là màn hình nào.", code: "java/Main.java#controller", keep: ["model"], flows: [{ f: "staff", to: "wall", m: "tap(\"M2\")", out: 8 }, { f: "wall", to: "ro", m: "tapped(\"M2\")", c: "alt", on: "Màn hình này chỉ để xem", set: { ro: { v: "in ra: chỉ để xem" } }, out: 9 }] },
    { p: 3, b: "cmp", wide: true, h: "Thêm hai màn hình mà model không đổi dòng nào", t: "Ô đếm chỉ là một người nghe mới. Màn hình treo tường chỉ là một controller mới. Dữ liệu và luật vẫn ở **một nơi**." },
    { p: 4, b: "end", wide: true, h: "Giữ luật trong model, và để view chỉ đọc", t: "Hai lỗi hay gặp: luật bị viết vào controller vì tiện tay, và view lén gọi thẳng `advance`. Khi đó màn hình chỉ xem không còn là chỉ xem nữa." },
    { p: 4, b: "end", wide: true, h: "Nhiều mẫu đứng cạnh nhau chưa chắc là mẫu kết hợp", t: "Đừng đếm số mẫu. Hãy hỏi mỗi mẫu đang gỡ khó khăn nào. Mẫu kết hợp là cả nhóm cùng giải quyết **một** vấn đề hay gặp lại.", set: { kin: { hide: false } } },
  ],
};
