// Món Tới: báo tin đổi trạng thái đơn bằng Observer. Chạy: rustc main.rs && ./main
use std::cell::Cell;
use std::rc::{Rc, Weak};

// [don]
/// Tin báo mang đủ dữ liệu, nên người nghe không cần giữ hay hỏi lại đơn hàng.
struct StatusChanged<'a> {
    status: &'a str,
    total: i32,
}

trait StatusListener {
    fn on_change(&self, event: &StatusChanged) -> Result<(), String>;
}

struct Order {
    code: &'static str,
    total: i32,
    status: String,
    listeners: Vec<Weak<dyn StatusListener>>, // tham chiếu yếu: không giữ người nghe sống
}

impl Order {
    fn subscribe<L: StatusListener + 'static>(&mut self, listener: &Rc<L>) {
        let weak = Rc::downgrade(listener);
        self.listeners.push(weak);
    }

    fn set_status(&mut self, status: &str) {
        if status == self.status {
            return; // không có gì mới thì im lặng
        }
        self.status = status.to_string();
        println!("{}: {status}", self.code);

        self.listeners.retain(|l| l.strong_count() > 0); // dọn những người đã đi
        let event = StatusChanged { status, total: self.total };
        for listener in self.listeners.iter().filter_map(Weak::upgrade) {
            if let Err(why) = listener.on_change(&event) {
                println!("  Ghi lỗi: {why}"); // một người hỏng, người khác vẫn nghe
            }
        }
    }
}
// [/don]

struct CustomerApp {
    online: Cell<bool>, // Cell cho phép đổi giá trị dù nhiều nơi cùng giữ
}
impl StatusListener for CustomerApp {
    fn on_change(&self, event: &StatusChanged) -> Result<(), String> {
        if !self.online.get() {
            return Err("app khách mất kết nối".to_string());
        }
        println!("  App khách: {}", event.status);
        Ok(())
    }
}

struct KitchenScreen;
impl StatusListener for KitchenScreen {
    fn on_change(&self, event: &StatusChanged) -> Result<(), String> {
        println!("  Màn hình bếp: {}", event.status);
        Ok(())
    }
}

/// Mỗi 10.000đ được 1 điểm, chỉ cộng khi đơn hoàn tất.
struct LoyaltyPoints {
    total: Cell<i32>,
}
impl StatusListener for LoyaltyPoints {
    fn on_change(&self, event: &StatusChanged) -> Result<(), String> {
        if event.status == "hoàn tất" {
            let earned = event.total / 10_000;
            self.total.set(self.total.get() + earned);
            println!("  Điểm thưởng: +{earned}");
        }
        Ok(())
    }
}

fn main() {
    let mut order =
        Order { code: "DH01", total: 120_000, status: "mới".into(), listeners: vec![] };
    let app = Rc::new(CustomerApp { online: Cell::new(true) });
    let kitchen = Rc::new(KitchenScreen);
    let points = Rc::new(LoyaltyPoints { total: Cell::new(0) });

    order.subscribe(&app);
    order.subscribe(&kitchen);
    order.subscribe(&points);

    order.set_status("đang nấu");
    order.set_status("đang giao");

    println!("Bếp xong việc, thôi nghe");
    drop(kitchen); // không còn ai giữ màn hình bếp, đơn tự gạch tên nó

    app.online.set(false); // điện thoại khách mất mạng
    order.set_status("hoàn tất");
    println!("Tổng điểm: {}", points.total.get());
}
