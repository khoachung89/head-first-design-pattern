// Món Tới: bảng bếp viết theo MVC. Chạy: rustc main.rs && ./main

const STEPS: [&str; 3] = ["chờ nấu", "đang nấu", "xong"];

struct Ticket {
    code: &'static str,
    step: usize,
}

impl Ticket {
    fn status(&self) -> &'static str {
        STEPS[self.step]
    }
    fn done(&self) -> bool {
        self.step == STEPS.len() - 1
    }
}

/// Model: giữ dữ liệu và luật. Không biết có màn hình nào.
struct KitchenModel {
    tickets: Vec<Ticket>,
}

impl KitchenModel {
    fn new(codes: &[&'static str]) -> Self {
        let tickets = codes.iter().map(|&code| Ticket { code, step: 0 }).collect();
        Self { tickets }
    }
    fn advance(&mut self, code: &str) {
        if let Some(t) = self.tickets.iter_mut().find(|t| t.code == code && !t.done()) {
            t.step += 1;
        }
    }
}

// [vong-lap]
/// Người dùng không sửa model trực tiếp, họ gửi một tin nhắn.
enum Message {
    Advance(String),
    Refused,
}

/// View chỉ đọc model rồi vẽ, không giữ tham chiếu lâu dài.
type View = fn(&KitchenModel);

/// Controller: dịch một lần chạm thành tin nhắn.
type Controller = fn(&str) -> Message;

struct App {
    model: KitchenModel, // chỉ một chủ sở hữu, nên không cần Rc hay RefCell
    views: Vec<View>,
}

impl App {
    fn tap(&mut self, controller: Controller, code: &str) {
        match controller(code) {
            Message::Advance(code) => {
                self.model.advance(&code);
                self.views.iter().for_each(|draw| draw(&self.model));
            }
            Message::Refused => println!("Màn hình này chỉ để xem"),
        }
    }
}
// [/vong-lap]

fn list_view(m: &KitchenModel) {
    let parts: Vec<_> = m.tickets.iter().map(|t| format!("{}: {}", t.code, t.status())).collect();
    println!("[Danh sách] {}", parts.join(" | "));
}

fn count_view(m: &KitchenModel) {
    println!("[Đếm] còn {} món", m.tickets.iter().filter(|t| !t.done()).count());
}

fn main() {
    let chef: Controller = |code| Message::Advance(code.to_string());
    let read_only: Controller = |_| Message::Refused;
    let model = KitchenModel::new(&["M1", "M2"]);
    let mut app = App { model, views: vec![list_view, count_view] };

    list_view(&app.model);
    println!("-- đầu bếp chạm M1");
    app.tap(chef, "M1");
    println!("-- đầu bếp chạm M1 lần nữa");
    app.tap(chef, "M1");
    println!("-- chạm M2 trên màn hình treo tường");
    app.tap(read_only, "M2");
}
