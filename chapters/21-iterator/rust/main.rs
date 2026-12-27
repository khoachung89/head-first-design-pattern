// Món Tới: đọc đơn từ ba nguồn bằng một vòng lặp. Chạy: rustc main.rs && ./main
use std::collections::BTreeMap;

struct Order {
    code: &'static str,
    total: i32,
}

/// next là số trang kế tiếp, None nếu đây là trang cuối.
struct Page {
    orders: Vec<Order>,
    next: Option<u32>,
}

fn order(code: &'static str, total: i32) -> Order {
    Order { code, total }
}

/// Giả lập API của đối tác. In ra mỗi lần bị gọi để thấy lúc nào trang được tải.
fn fetch(number: u32) -> Page {
    println!("  tải trang {number}");
    match number {
        1 => Page { orders: vec![order("D1", 80_000), order("D2", 95_000)], next: Some(2) },
        2 => Page { orders: vec![order("D3", 210_000), order("D4", 55_000)], next: Some(3) },
        _ => Page { orders: vec![order("D5", 70_000)], next: None },
    }
}

// [bo-duyet]
/// Bộ duyệt: nhớ các đơn còn lại của trang hiện tại, và trang sẽ tải tiếp.
struct PartnerOrders {
    current: std::vec::IntoIter<Order>,
    next_page: Option<u32>,
}

impl PartnerOrders {
    fn new() -> Self {
        Self { current: Vec::new().into_iter(), next_page: Some(1) }
    }
}

impl Iterator for PartnerOrders {
    type Item = Order;

    /// Một hàm vừa hỏi "còn không" vừa lấy phần tử: hết thì trả về None.
    fn next(&mut self) -> Option<Order> {
        loop {
            if let Some(order) = self.current.next() {
                return Some(order);
            }
            let page = fetch(self.next_page?); // hết trang thì ? trả về None
            self.current = page.orders.into_iter();
            self.next_page = page.next;
        }
    }
}
// [/bo-duyet]

/// Một vòng lặp cho mọi nguồn đơn.
fn report(name: &str, orders: impl IntoIterator<Item = Order>) {
    let (mut count, mut sum) = (0, 0);
    for order in orders {
        count += 1;
        sum += order.total;
    }
    println!("{name}: {count} đơn, {sum}đ");
}

fn main() {
    let counter = [order("T1", 90_000), order("T2", 75_000)];
    let app = BTreeMap::from([("A1", order("A1", 120_000)), ("A2", order("A2", 60_000))]);

    report("Tại quầy", counter);
    report("Trên app", app.into_values());
    report("Đối tác", PartnerOrders::new());

    println!("Tìm đơn đầu tiên từ 200000đ của đối tác");
    // find dừng ngay khi thấy, trang sau không bị tải
    if let Some(found) = PartnerOrders::new().find(|o| o.total >= 200_000) {
        println!("Thấy {}", found.code);
    }
}
