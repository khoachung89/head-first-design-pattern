// Món Tới: loại tin và kênh gửi nối nhau bằng Bridge. Chạy: rustc main.rs && ./main
use std::cell::Cell;

/// Phía kênh: đưa một dòng chữ đi, và báo lại đã tới hay chưa.
trait Channel {
    fn deliver(&self, line: &str) -> bool;
}

struct Sms;
impl Channel for Sms {
    fn deliver(&self, line: &str) -> bool {
        println!("  SMS: {line}");
        true
    }
}

struct Email;
impl Channel for Email {
    fn deliver(&self, line: &str) -> bool {
        println!("  Email: {line}");
        true
    }
}

/// Giả lập máy khách hay ngủ: ba lần gửi mới tới một lần.
struct App {
    count: Cell<u32>,
}
impl Channel for App {
    fn deliver(&self, line: &str) -> bool {
        self.count.set(self.count.get() + 1);
        let arrived = self.count.get() % 3 == 0;
        println!("  Ứng dụng: {line}{}", if arrived { "" } else { " (chưa tới)" });
        arrived
    }
}

// [tin]
/// Phía loại tin: quyết định nói gì và gửi thế nào.
trait Notice {
    fn send(&self, text: &str);
}

/// Gửi một lần, trượt thì thôi.
struct PlainNotice<'a>(&'a dyn Channel);
impl Notice for PlainNotice<'_> {
    fn send(&self, text: &str) {
        self.0.deliver(text);
    }
}

/// Ghi chữ KHẨN, và gửi lại tới khi khách nhận được, tối đa ba lần.
struct UrgentNotice<'a>(&'a dyn Channel);
impl Notice for UrgentNotice<'_> {
    fn send(&self, text: &str) {
        for _ in 0..3 {
            if self.0.deliver(&format!("KHẨN, {text}")) {
                return;
            }
        }
    }
}
// [/tin]

fn main() {
    let app = App { count: Cell::new(0) };
    let channels: [&dyn Channel; 3] = [&Sms, &Email, &app];

    println!("Tin thường qua ba kênh");
    for c in channels {
        PlainNotice(c).send("tài xế đang tới");
    }

    println!("Tin khẩn qua ba kênh");
    for c in channels {
        UrgentNotice(c).send("quán hết món");
    }
}
