// Món Tới: nối cổng thanh toán ViDuPay bằng Adapter. Chạy: rustc main.rs && ./main

/// Thư viện của ViDuPay, giả lập. Món Tới không được sửa phần này.
mod vidupay {
    #[derive(Default)]
    pub struct Client {
        paid: Vec<String>,
    }

    impl Client {
        pub fn create_txn(&mut self, reference: &str, amount: &str) -> i32 {
            // Thẻ thử chỉ có 500.000đ.
            let enough = amount.parse::<i64>().is_ok_and(|v| v <= 50_000_000);
            if enough {
                self.paid.push(reference.to_string());
            }
            log("createTxn", reference, amount, if enough { 0 } else { 51 })
        }

        pub fn reverse_txn(&mut self, reference: &str, amount: &str) -> i32 {
            let known = self.paid.iter().any(|p| p == reference);
            log("reverseTxn", reference, amount, if known { 0 } else { 91 })
        }
    }

    fn log(name: &str, reference: &str, amount: &str, code: i32) -> i32 {
        println!("  ViDuPay {name}({reference}, \"{amount}\") = {code}");
        code
    }
}

enum PayResult {
    Ok,
    NotEnough,
    Failed,
}

/// Hợp đồng do Món Tới viết: tiền là số nguyên đồng, kết quả có tên rõ ràng.
trait PaymentGateway {
    fn charge(&mut self, order: &str, amount: i64) -> PayResult;
    fn refund(&mut self, order: &str, amount: i64) -> PayResult;
}

// [adapter]
/// Trait là của Món Tới, nên gắn thẳng được lên kiểu của ViDuPay, khỏi cần lớp bọc.
impl PaymentGateway for vidupay::Client {
    fn charge(&mut self, order: &str, amount: i64) -> PayResult {
        pay_result(self.create_txn(order, &money(amount)))
    }
    fn refund(&mut self, order: &str, amount: i64) -> PayResult {
        pay_result(self.reverse_txn(order, &money(amount)))
    }
}

/// ViDuPay muốn số tiền dạng chữ, đã nhân 100. Cả ứng dụng chỉ có dòng này biết.
fn money(amount: i64) -> String {
    (amount * 100).to_string()
}

fn pay_result(code: i32) -> PayResult {
    match code {
        0 => PayResult::Ok,
        51 => PayResult::NotEnough,
        _ => PayResult::Failed, // mã lạ thì không bao giờ coi là thành công
    }
}
// [/adapter]

/// Tiền mặt do Món Tới tự viết, nên khớp hợp đồng ngay từ đầu.
struct CashOnDelivery;
impl PaymentGateway for CashOnDelivery {
    fn charge(&mut self, _: &str, _: i64) -> PayResult {
        PayResult::Ok
    }
    fn refund(&mut self, _: &str, _: i64) -> PayResult {
        PayResult::Ok
    }
}

fn show(what: &str, result: PayResult) {
    let text = match result {
        PayResult::Ok => "thành công",
        PayResult::NotEnough => "không đủ tiền",
        PayResult::Failed => "thất bại",
    };
    println!("{what}: {text}");
}

fn main() {
    let mut gateway: Box<dyn PaymentGateway> = Box::new(vidupay::Client::default());
    show("Thu đơn A1", gateway.charge("A1", 150_000));
    show("Thu đơn A2", gateway.charge("A2", 900_000));
    show("Hoàn đơn A1", gateway.refund("A1", 150_000));
    show("Hoàn đơn A9", gateway.refund("A9", 80_000));

    gateway = Box::new(CashOnDelivery); // khớp sẵn hợp đồng, không cần adapter
    show("Thu đơn A3", gateway.charge("A3", 60_000));
}
