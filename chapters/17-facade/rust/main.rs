// Món Tới: đặt hàng qua một Facade. Chạy: rustc main.rs && ./main

mod kitchen {
    pub fn is_open(shop: &str) -> bool {
        shop == "Cơm Cô Ba"
    }
    pub fn cook(shop: &str, portions: i32) {
        println!("  bếp: {shop} nấu {portions} phần");
    }
}

mod pricing {
    pub fn total(portions: i32) -> i32 {
        portions * 50_000 + 15_000
    }
}

mod payment {
    pub fn charge(amount: i32) {
        println!("  thanh toán: thu {amount}đ");
    }
    pub fn refund(amount: i32) {
        println!("  thanh toán: hoàn {amount}đ");
    }
}

mod delivery {
    pub fn find_driver(area: &str) -> bool {
        let found = area == "Q1";
        println!("  giao hàng: {} ở {area}", if found { "có tài xế" } else { "không có ai" });
        found
    }
}

mod notice {
    pub fn send(text: &str) {
        println!("  tin nhắn: {text}");
    }
}

// [facade]
/// Mặt tiền là một module có đúng một hàm công khai và một kiểu lỗi.
mod order_desk {
    use crate::{delivery, kitchen, notice, payment, pricing};

    pub enum Refused {
        Closed,
        NoDriver,
    }

    /// Đặt một đơn và trả về số tiền đã thu.
    pub fn place(shop: &str, portions: i32, area: &str) -> Result<i32, Refused> {
        if !kitchen::is_open(shop) {
            return Err(Refused::Closed); // hỏi quán trước khi thu tiền
        }
        let total = pricing::total(portions);
        payment::charge(total);
        if !delivery::find_driver(area) {
            payment::refund(total); // hỏng giữa chừng thì trả tiền
            return Err(Refused::NoDriver);
        }
        kitchen::cook(shop, portions);
        notice::send(&format!("đơn {total}đ đang được nấu"));
        Ok(total)
    }
}
// [/facade]

use order_desk::{Refused, place};

fn show(who: &str, answer: Result<i32, Refused>) {
    match answer {
        Ok(total) => println!("{who} nhận: đã đặt, {total}đ"),
        Err(Refused::Closed) => println!("{who} nhận: quán đã đóng cửa"),
        Err(Refused::NoDriver) => println!("{who} nhận: không có tài xế, đã hoàn tiền"),
    }
}

fn main() {
    // Ứng dụng và web giờ gọi cùng một hàm.
    show("Ứng dụng", place("Cơm Cô Ba", 2, "Q1"));
    show("Web", place("Bún Chú Tư", 2, "Q1"));
    show("Web", place("Cơm Cô Ba", 1, "Q9"));

    // Trang danh sách quán chỉ cần một câu hỏi nhỏ, nên hỏi thẳng bộ phận bếp.
    let state = if kitchen::is_open("Cơm Cô Ba") { "mở cửa" } else { "đóng cửa" };
    println!("Cơm Cô Ba {state}");
}
