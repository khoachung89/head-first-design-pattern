// Món Tới: ba kiểu Proxy cho ảnh món và doanh thu. Chạy: rustc main.rs && ./main
use std::cell::{OnceCell, RefCell};
use std::collections::HashMap;

trait Photo {
    fn show(&self);
}

/// Ảnh thật. Tạo ra là phải tải, nên tốn.
struct RealPhoto(&'static str);
impl RealPhoto {
    fn load(dish: &'static str) -> Self {
        println!("  tải ảnh {dish}");
        RealPhoto(dish)
    }
}
impl Photo for RealPhoto {
    fn show(&self) {
        println!("  hiện ảnh {}", self.0);
    }
}

// [anh]
/// Đứng thay ảnh thật. OnceCell cho phép điền giá trị đúng một lần qua &self.
struct LazyPhoto {
    dish: &'static str,
    real: OnceCell<RealPhoto>,
}
impl LazyPhoto {
    fn new(dish: &'static str) -> Self {
        LazyPhoto { dish, real: OnceCell::new() }
    }
}
impl Photo for LazyPhoto {
    fn show(&self) {
        self.real.get_or_init(|| RealPhoto::load(self.dish)).show();
    }
}
// [/anh]

/// Trả về Result, vì cửa có thể đóng.
trait Revenue {
    fn of(&self, month: u32) -> Result<i32, &'static str>;
}

/// Đối tượng thật: cộng sổ mỗi lần được hỏi.
struct RevenueTable;
impl Revenue for RevenueTable {
    fn of(&self, month: u32) -> Result<i32, &'static str> {
        println!("  cộng sổ tháng {month}");
        Ok(84_000_000)
    }
}

/// Đã hỏi tháng nào thì nhớ tháng đó.
struct CachedRevenue<R> {
    real: R,
    known: RefCell<HashMap<u32, i32>>,
}
impl<R: Revenue> Revenue for CachedRevenue<R> {
    fn of(&self, month: u32) -> Result<i32, &'static str> {
        if let Some(&amount) = self.known.borrow().get(&month) {
            return Ok(amount);
        }
        let amount = self.real.of(month)?; // lỗi thì trả ra luôn, không nhớ
        self.known.borrow_mut().insert(month, amount);
        Ok(amount)
    }
}

/// Canh cửa: không phải chủ quán thì dừng ở đây.
struct GuardedRevenue<'a> {
    real: &'a dyn Revenue, // mượn, vì bộ nhớ đệm được dùng chung
    role: &'a str,
}
impl Revenue for GuardedRevenue<'_> {
    fn of(&self, month: u32) -> Result<i32, &'static str> {
        if self.role != "chủ quán" {
            return Err("không có quyền");
        }
        self.real.of(month)
    }
}

fn show(real: &dyn Revenue, role: &str) {
    match (GuardedRevenue { real, role }).of(5) {
        Ok(amount) => println!("{role} xem tháng 5: {amount}đ"),
        Err(why) => println!("{role} xem tháng 5: {why}"),
    }
}

fn main() {
    println!("Khách mở thực đơn ba món");
    let menu = [LazyPhoto::new("cơm tấm"), LazyPhoto::new("bún bò"), LazyPhoto::new("chè")];
    println!("Khách bấm vào bún bò, hai lần");
    menu[1].show();
    menu[1].show();

    let shared = CachedRevenue { real: RevenueTable, known: RefCell::default() };
    show(&shared, "chủ quán");
    show(&shared, "chủ quán");
    show(&shared, "tài xế");
}
