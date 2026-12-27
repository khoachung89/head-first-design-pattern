// Món Tới: dựng một đơn có nhiều phần tùy chọn bằng Builder. Chạy: rustc main.rs && ./main
use std::fmt;

struct Line {
    dish: String,
    price: i32,
    qty: i32,
}

struct Order {
    address: String,
    lines: Vec<Line>,
    note: Option<String>,
    time: Option<String>,
    voucher: Option<String>,
    gift_to: Option<String>,
    utensils: bool,
}

// [builder]
/// Giữ một đơn còn dở dang. Chỉ `build` mới giao đơn ra ngoài.
struct OrderBuilder(Order);

impl OrderBuilder {
    fn to(address: &str) -> Self {
        OrderBuilder(Order {
            address: address.into(),
            lines: vec![],
            note: None,
            time: None,
            voucher: None,
            gift_to: None,
            utensils: false,
        })
    }
    // Nhận `self` rồi trả lại: builder cũ đã bị chuyển đi, không ai dùng nhầm được.
    fn dish(mut self, name: &str, price: i32, qty: i32) -> Self {
        self.0.lines.push(Line { dish: name.into(), price, qty });
        self
    }
    fn note(mut self, text: &str) -> Self {
        self.0.note = Some(text.into());
        self
    }
    fn at(mut self, hour: &str) -> Self {
        self.0.time = Some(hour.into());
        self
    }
    fn voucher(mut self, code: &str) -> Self {
        self.0.voucher = Some(code.into());
        self
    }
    fn gift_to(mut self, name: &str) -> Self {
        self.0.gift_to = Some(name.into());
        self
    }
    fn utensils(mut self) -> Self {
        self.0.utensils = true;
        self
    }

    /// Đơn hỏng là chuyện có thể xảy ra, nên trả về Result thay vì panic.
    fn build(self) -> Result<Order, String> {
        let order = self.0;
        if order.lines.is_empty() {
            return Err("đơn chưa có món nào".into());
        }
        match &order.voucher {
            Some(v) if order.subtotal() < 100_000 => Err(format!("mã {v} cần đơn từ 100000đ")),
            _ => Ok(order),
        }
    }
}
// [/builder]

impl Order {
    fn subtotal(&self) -> i32 {
        self.lines.iter().map(|l| l.price * l.qty).sum()
    }
    fn to_pay(&self) -> i32 {
        self.subtotal() - if self.voucher.is_some() { 20_000 } else { 0 }
    }
}

impl fmt::Display for Order {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let mut parts: Vec<String> =
            self.lines.iter().map(|l| format!("{} x {}", l.qty, l.dish)).collect();
        parts.extend(self.note.iter().map(|n| format!("ghi chú: {n}")));
        parts.extend(self.time.iter().map(|t| format!("giao lúc {t}")));
        parts.extend(self.utensils.then(|| "có dụng cụ".to_string()));
        parts.extend(self.gift_to.iter().map(|g| format!("quà cho {g}")));
        write!(f, "{} | giao tới {} | trả {}đ", parts.join(", "), self.address, self.to_pay())
    }
}

/// Công thức dựng sẵn. Trả về builder nên nơi gọi vẫn thêm bớt được.
fn office_lunch(address: &str, people: i32) -> OrderBuilder {
    OrderBuilder::to(address).dish("Cơm gà", 45_000, people).at("11:30").utensils()
}

fn show(name: &str, made: Result<Order, String>) {
    match made {
        Ok(order) => println!("{name}: {order}"),
        Err(why) => println!("{name}: không tạo được, {why}"),
    }
}

fn main() {
    show("Đơn gọn", OrderBuilder::to("12 Lê Lợi").dish("Phở bò", 60_000, 2).build());

    let full = OrderBuilder::to("12 Lê Lợi")
        .voucher("GIAM20")
        .dish("Phở bò", 60_000, 2)
        .dish("Trà đá", 5_000, 1)
        .note("Ít hành")
        .at("18:30")
        .utensils()
        .gift_to("Lan");
    show("Đơn đủ thứ", full.build());

    show("Cơm trưa", office_lunch("99 Hai Bà Trưng", 10).note("Để ở lễ tân").build());

    show("Quên món", OrderBuilder::to("12 Lê Lợi").note("Ít hành").build());
    let small = OrderBuilder::to("12 Lê Lợi").voucher("GIAM20").dish("Trà đá", 5_000, 1);
    show("Đơn nhỏ", small.build());
}
