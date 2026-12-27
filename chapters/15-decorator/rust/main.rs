// Món Tới: chồng ưu đãi lên giá bằng Decorator. Chạy: rustc main.rs && ./main

/// Hợp đồng chung cho giá gốc và mọi lớp bọc.
trait Price {
    fn amount(&self) -> i32; // số tiền phải trả
    fn note(&self) -> String; // giải thích cho khách vì sao ra số đó
}

/// Giá gốc, nằm trong cùng. Không bọc ai cả.
struct MenuPrice(i32);
impl Price for MenuPrice {
    fn amount(&self) -> i32 {
        self.0
    }
    fn note(&self) -> String {
        "Giá món".to_string()
    }
}

// [lop-boc]
/// Giảm theo phần trăm của số tiền bên trong. Lớp bọc sở hữu thứ nó bọc.
struct PercentOff(Box<dyn Price>, i32);
impl Price for PercentOff {
    fn amount(&self) -> i32 {
        self.0.amount() * (100 - self.1) / 100
    }
    fn note(&self) -> String {
        format!("{}, giảm {}%", self.0.note(), self.1)
    }
}
// [/lop-boc]

/// Trừ một số tiền cố định, không bao giờ xuống dưới 0.
struct AmountOff(Box<dyn Price>, i32);
impl Price for AmountOff {
    fn amount(&self) -> i32 {
        (self.0.amount() - self.1).max(0)
    }
    fn note(&self) -> String {
        format!("{}, trừ {}đ", self.0.note(), self.1)
    }
}

/// Cộng phí dịch vụ.
struct ServiceFee(Box<dyn Price>, i32);
impl Price for ServiceFee {
    fn amount(&self) -> i32 {
        self.0.amount() + self.1
    }
    fn note(&self) -> String {
        format!("{}, phí dịch vụ {}đ", self.0.note(), self.1)
    }
}

fn show(p: &dyn Price) {
    println!("{}: {}đ", p.note(), p.amount());
}

fn menu() -> Box<dyn Price> {
    Box::new(MenuPrice(200_000))
}

fn main() {
    show(&*menu());

    // Cùng hai ưu đãi, khác thứ tự bọc. Lớp trong cùng được tính trước.
    show(&AmountOff(Box::new(PercentOff(menu(), 10)), 20_000));
    show(&PercentOff(Box::new(AmountOff(menu(), 20_000)), 10));

    // Hai phiếu là hai lớp bọc cùng loại, thêm phí dịch vụ ở ngoài cùng.
    let mut price = menu();
    for voucher in [20_000, 10_000] {
        price = Box::new(AmountOff(price, voucher));
    }
    show(&ServiceFee(price, 5_000));
}
