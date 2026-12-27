// Món Tới: kiểm tra đơn bằng một chuỗi bước. Chạy: rustc main.rs && ./main
use std::cell::RefCell;
use std::collections::HashSet;

struct Order {
    code: &'static str,
    items: u32,
    hour: u32,
    area: &'static str,
    voucher: Option<&'static str>,
}

/// Err mang theo lý do từ chối.
type Reply = Result<(), String>;

// [chuoi]
trait Step {
    fn handle(&self, order: &Order, next: Next) -> Reply;
}

/// Phần chuỗi chưa chạy. `pass` tiêu thụ nó, nên không bước nào gọi tiếp được hai lần.
struct Next<'a>(&'a [Box<dyn Step + 'a>]);

impl Next<'_> {
    fn pass(self, order: &Order) -> Reply {
        match self.0 {
            [] => Ok(()), // hết chuỗi: nhận đơn
            [first, rest @ ..] => first.handle(order, Next(rest)),
        }
    }
}
// [/chuoi]

struct NotEmpty;
impl Step for NotEmpty {
    fn handle(&self, o: &Order, next: Next) -> Reply {
        if o.items == 0 {
            return Err("giỏ đang trống".into());
        }
        next.pass(o)
    }
}

struct RestaurantOpen(std::ops::Range<u32>);
impl Step for RestaurantOpen {
    fn handle(&self, o: &Order, next: Next) -> Reply {
        if !self.0.contains(&o.hour) {
            return Err("quán đã đóng cửa".into());
        }
        next.pass(o)
    }
}

struct InArea(&'static [&'static str]);
impl Step for InArea {
    fn handle(&self, o: &Order, next: Next) -> Reply {
        if !self.0.contains(&o.area) {
            return Err("ngoài vùng giao".into());
        }
        next.pass(o)
    }
}

/// Hai chuỗi dùng chung một tập voucher, nên giữ tham chiếu tới RefCell.
struct UseVoucher<'a>(&'a RefCell<HashSet<&'static str>>);
impl Step for UseVoucher<'_> {
    fn handle(&self, o: &Order, next: Next) -> Reply {
        let Some(voucher) = o.voucher else { return next.pass(o) };
        if !self.0.borrow().contains(voucher) {
            return Err(format!("voucher {voucher} không còn dùng được"));
        }
        next.pass(o)?; // bị từ chối thì dừng ở đây, voucher còn nguyên
        self.0.borrow_mut().remove(voucher);
        Ok(())
    }
}

/// Không chặn ai. Đứng đầu chuỗi nên thấy câu trả lời cuối cùng của mọi đơn.
struct Log;
impl Step for Log {
    fn handle(&self, o: &Order, next: Next) -> Reply {
        let reply = next.pass(o);
        match &reply {
            Ok(()) => println!("{}: nhận đơn", o.code),
            Err(why) => println!("{}: từ chối, {why}", o.code),
        }
        reply
    }
}

fn main() {
    let live = RefCell::new(HashSet::from(["GIAM20"])); // voucher còn dùng được
    let order = |code, items, hour, area, voucher| Order { code, items, hour, area, voucher };

    let delivery: Vec<Box<dyn Step + '_>> = vec![
        Box::new(Log),
        Box::new(NotEmpty),
        Box::new(RestaurantOpen(7..22)),
        Box::new(InArea(&["Quận 1", "Quận 3"])),
        Box::new(UseVoucher(&live)),
    ];
    for o in [
        order("D-21", 0, 12, "Quận 1", None),
        order("D-22", 2, 23, "Quận 1", None),
        order("D-23", 2, 12, "Thủ Đức", Some("GIAM20")),
        order("D-23", 2, 12, "Quận 3", Some("GIAM20")), // sửa địa chỉ
        order("D-24", 2, 12, "Quận 1", Some("TET")),
    ] {
        let _ = Next(&delivery).pass(&o); // Log đã in câu trả lời
    }

    // Khách tự tới lấy: cùng các bước, chỉ bỏ vùng giao.
    let pickup: Vec<Box<dyn Step + '_>> = vec![
        Box::new(Log),
        Box::new(NotEmpty),
        Box::new(RestaurantOpen(7..22)),
        Box::new(UseVoucher(&live)),
    ];
    let _ = Next(&pickup).pass(&order("D-25", 1, 12, "Thủ Đức", None));
}
