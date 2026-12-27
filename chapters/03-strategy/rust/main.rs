// Món Tới: tính phí giao bằng Strategy. Chạy: rustc main.rs && ./main

// [hop-dong]
/// Hợp đồng: nhận một đơn, trả về phí.
trait ShippingFee {
    fn of(&self, order: &Order) -> i32;
}

/// Mọi hàm hoặc closure có dạng này cũng là một ShippingFee.
impl<F: Fn(&Order) -> i32> ShippingFee for F {
    fn of(&self, order: &Order) -> i32 {
        self(order)
    }
}

struct Order {
    total: i32,
    km: i32,
    rule: Box<dyn ShippingFee>, // đơn sở hữu chiến lược, chọn lúc chạy
}
// [/hop-dong]

impl Order {
    fn fee(&self) -> i32 {
        self.rule.of(self) // giao việc tính cho chiến lược
    }
    fn to_pay(&self) -> i32 {
        self.total + self.fee()
    }
}

/// 12.000đ cho 2 km đầu, mỗi km sau đó thêm 5.000đ.
struct ByDistance;
impl ShippingFee for ByDistance {
    fn of(&self, order: &Order) -> i32 {
        12_000 + 5_000 * (order.km - 2).max(0)
    }
}

/// Một giá cho mọi quãng đường.
struct FlatFee(i32);
impl ShippingFee for FlatFee {
    fn of(&self, _: &Order) -> i32 {
        self.0
    }
}

/// Miễn phí khi đơn từ 100.000đ, còn lại 10.000đ.
struct MemberFee;
impl ShippingFee for MemberFee {
    fn of(&self, order: &Order) -> i32 {
        if order.total >= 100_000 { 0 } else { 10_000 }
    }
}

fn show(name: &str, o: &Order) {
    println!("{name}: phí {}đ, khách trả {}đ", o.fee(), o.to_pay());
}

fn main() {
    let mut order = Order { total: 120_000, km: 4, rule: Box::new(ByDistance) };
    show("Theo quãng đường", &order);

    order.rule = Box::new(FlatFee(15_000)); // khu mới mở: đồng giá
    show("Đồng giá", &order);

    order.rule = Box::new(MemberFee); // khách là hội viên
    show("Hội viên", &order);

    order.rule = Box::new(|o: &Order| 8_000 * o.km); // trời mưa
    show("Trời mưa", &order);
}
