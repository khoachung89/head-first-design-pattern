// Món Tới: lưu nháp giỏ hàng và quay lại bằng Memento. Chạy: rustc main.rs && ./main
use std::collections::VecDeque;

// [gio]
mod cart {
    use std::fmt;

    #[derive(Clone)]
    pub struct Item {
        pub name: &'static str,
        pub price: i32,
    }

    #[derive(Clone)]
    pub struct Voucher {
        pub code: &'static str,
        pub amount: i32,
    }

    #[derive(Clone, Default)]
    pub struct Cart {
        items: Vec<Item>,
        note: String,
        voucher: Option<Voucher>,
    }

    /// Bản ghi nhớ. Trường bên trong không pub, nên ngoài mod này không ai đọc được.
    pub struct Draft(Cart);

    impl Cart {
        /// clone chép đủ mọi trường, kể cả trường sẽ thêm sau này.
        pub fn save(&self) -> Draft {
            Draft(self.clone())
        }

        /// Nhận hẳn bản nháp chứ không mượn: dùng xong là hết.
        pub fn restore(&mut self, draft: Draft) {
            *self = draft.0;
        }
        // [/gio]

        pub fn add(&mut self, name: &'static str, price: i32) {
            self.items.push(Item { name, price });
        }
        pub fn remove(&mut self, name: &str) {
            self.items.retain(|i| i.name != name);
        }
        pub fn set_note(&mut self, note: &str) {
            self.note = note.to_string();
        }
        pub fn set_voucher(&mut self, voucher: Option<Voucher>) {
            self.voucher = voucher;
        }
        pub fn to_pay(&self) -> i32 {
            let sum: i32 = self.items.iter().map(|i| i.price).sum();
            (sum - self.voucher.as_ref().map_or(0, |v| v.amount)).max(0)
        }
    }

    impl fmt::Display for Cart {
        fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
            let names: Vec<_> = self.items.iter().map(|i| i.name).collect();
            let code = self.voucher.as_ref().map_or("không mã", |v| v.code);
            write!(f, "{} | {} | {code} | {}đ", names.join(", "), self.note, self.to_pay())
        }
    }
}

use cart::{Cart, Draft, Voucher};

/// Người giữ: cất và trả lại đúng thứ tự, không biết bên trong bản nháp có gì.
struct Drafts {
    stack: VecDeque<Draft>,
    max: usize,
}

impl Drafts {
    fn push(&mut self, draft: Draft) {
        if self.stack.len() == self.max {
            self.stack.pop_front(); // đầy thì bỏ bản cũ nhất
        }
        self.stack.push_back(draft);
    }
    fn pop(&mut self) -> Option<Draft> {
        self.stack.pop_back()
    }
}

fn main() {
    let mut cart = Cart::default();
    let mut drafts = Drafts { stack: VecDeque::new(), max: 20 };
    cart.add("Cơm tấm", 50_000);
    cart.add("Trà đào", 30_000);
    cart.set_note("ít cay");
    cart.set_voucher(Some(Voucher { code: "TRUA20", amount: 20_000 }));
    println!("Ban đầu:   {cart}");

    drafts.push(cart.save());
    cart.add("Lẩu bò", 250_000);
    println!("Sửa lần 1: {cart}");

    drafts.push(cart.save());
    cart.remove("Trà đào");
    cart.set_voucher(None);
    println!("Sửa lần 2: {cart}");

    while let Some(draft) = drafts.pop() {
        cart.restore(draft);
        println!("Quay lại:  {cart}");
    }
}
