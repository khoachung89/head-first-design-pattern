// Món Tới ở hai nước: mỗi nước một bộ đồ đi cùng nhau. Chạy: rustc main.rs && ./main

struct Address {
    street: &'static str,
    area: &'static str,
    city: &'static str,
    postcode: &'static str,
}

// [bo]
trait Payment {
    fn ask(&self, amount: u32) -> String;
}

trait Invoice {
    fn add(&mut self, price: u32);
    fn total(&self) -> u32;
    fn text(&self) -> String;
}

/// Mỗi nước khai báo rõ kiểu của từng thành phần, nên cả bộ được chốt lúc biên dịch.
trait CountryKit {
    type Payment: Payment;
    type Invoice: Invoice;

    fn payment(&self) -> Self::Payment;
    fn new_invoice(&self, code: &str) -> Self::Invoice;
    fn format_address(&self, a: &Address) -> String;
}

/// Không biết đây là nước nào, chỉ dùng đồ trong bộ.
fn place<K: CountryKit>(kit: &K, code: &str, to: &Address, prices: &[u32]) {
    let mut invoice = kit.new_invoice(code);
    for &price in prices {
        invoice.add(price);
    }
    println!("Giao tới {}", kit.format_address(to));
    println!("  {}", kit.payment().ask(invoice.total()));
    println!("  {}", invoice.text());
}
// [/bo]

struct VietnamKit;
impl CountryKit for VietnamKit {
    type Payment = VietQr;
    type Invoice = VietnamInvoice;

    fn payment(&self) -> VietQr {
        VietQr
    }
    fn new_invoice(&self, code: &str) -> VietnamInvoice {
        VietnamInvoice { code: code.into(), prices: vec![] }
    }
    fn format_address(&self, a: &Address) -> String {
        format!("{}, {}, {}", a.street, a.area, a.city)
    }
}

struct VietQr;
impl Payment for VietQr {
    fn ask(&self, amount: u32) -> String {
        format!("Quét VietQR {amount}đ")
    }
}

struct VietnamInvoice {
    code: String,
    prices: Vec<u32>,
}
impl Invoice for VietnamInvoice {
    fn add(&mut self, price: u32) {
        self.prices.push(price);
    }
    fn total(&self) -> u32 {
        self.prices.iter().sum()
    }
    fn text(&self) -> String {
        format!("Hóa đơn {}: {} món, tổng {}đ", self.code, self.prices.len(), self.total())
    }
}

struct ThailandKit;
impl CountryKit for ThailandKit {
    type Payment = PromptPay;
    type Invoice = ThaiInvoice;

    fn payment(&self) -> PromptPay {
        PromptPay
    }
    fn new_invoice(&self, code: &str) -> ThaiInvoice {
        ThaiInvoice { code: code.into(), prices: vec![] }
    }
    fn format_address(&self, a: &Address) -> String {
        format!("{}, {}, {} {}", a.street, a.area, a.city, a.postcode)
    }
}

struct PromptPay;
impl Payment for PromptPay {
    fn ask(&self, amount: u32) -> String {
        format!("Quét PromptPay {amount} THB")
    }
}

struct ThaiInvoice {
    code: String,
    prices: Vec<u32>,
}
impl Invoice for ThaiInvoice {
    fn add(&mut self, price: u32) {
        self.prices.push(price);
    }
    fn total(&self) -> u32 {
        self.prices.iter().sum()
    }
    fn text(&self) -> String {
        format!("Receipt {}: {} items, total {} THB", self.code, self.prices.len(), self.total())
    }
}

fn main() {
    let lan =
        Address { street: "12 Lê Lợi", area: "phường Bến Thành", city: "TP.HCM", postcode: "" };
    place(&VietnamKit, "D-41", &lan, &[65_000, 55_000]);

    let somchai = Address {
        street: "99 Sukhumvit Rd",
        area: "Khlong Toei",
        city: "Bangkok",
        postcode: "10110",
    };
    place(&ThailandKit, "D-42", &somchai, &[120, 60]);
}
