// Món Tới: gửi tin bằng Factory Method. Chạy: rustc main.rs && ./main

trait Channel {
    fn limit(&self) -> usize; // số ký tự tối đa của một tin
    fn deliver(&self, text: &str) -> bool; // false khi gửi hỏng
}

// [luong]
trait Notifier {
    /// Factory method: hàm duy nhất mà mỗi kiểu phải tự viết.
    fn create_channel(&mut self) -> Box<dyn Channel>;

    /// Luồng gửi viết sẵn trong trait, gọi hàm ở trên khi cần một kênh mới.
    fn send(&mut self, text: &str) {
        for _ in 0..2 {
            let channel = self.create_channel(); // kênh hỏng tự được dọn ở cuối vòng lặp
            if channel.deliver(&shorten(text, channel.limit())) {
                return;
            }
        }
        println!("  Không gửi được, chuyển cho tổng đài");
    }
}
// [/luong]

/// Đếm theo char, vì len() của chuỗi đếm byte và chữ có dấu chiếm nhiều byte.
fn shorten(text: &str, limit: usize) -> String {
    if text.chars().count() <= limit {
        return text.to_string();
    }
    text.chars().take(limit - 3).collect::<String>() + "..."
}

#[derive(Default)]
struct SmsNotifier {
    opened: u32,
}
impl Notifier for SmsNotifier {
    fn create_channel(&mut self) -> Box<dyn Channel> {
        self.opened += 1;
        Box::new(SmsChannel { sender: "MONTOI", line: self.opened })
    }
}

struct EmailNotifier;
impl Notifier for EmailNotifier {
    fn create_channel(&mut self) -> Box<dyn Channel> {
        Box::new(EmailChannel("donhang@montoi.example"))
    }
}

struct AppNotifier;
impl Notifier for AppNotifier {
    fn create_channel(&mut self) -> Box<dyn Channel> {
        Box::new(AppChannel)
    }
}

struct SmsChannel {
    sender: &'static str,
    line: u32,
}
impl Channel for SmsChannel {
    fn limit(&self) -> usize {
        70 // một tin SMS có dấu dài tối đa 70 ký tự
    }
    fn deliver(&self, text: &str) -> bool {
        if self.line == 1 {
            println!("  SMS đường 1: bận"); // giả lập: đường truyền đầu tiên bận
            return false;
        }
        println!("  SMS từ {}: {text}", self.sender);
        true
    }
}

struct EmailChannel(&'static str);
impl Channel for EmailChannel {
    fn limit(&self) -> usize {
        10_000
    }
    fn deliver(&self, text: &str) -> bool {
        println!("  Email từ {}: {text}", self.0);
        true
    }
}

struct AppChannel;
impl Channel for AppChannel {
    fn limit(&self) -> usize {
        45 // vừa một dòng trên màn hình khóa
    }
    fn deliver(&self, text: &str) -> bool {
        println!("  Thông báo trên app: {text}");
        true
    }
}

/// Simple factory: một hàm gom việc chọn kiểu vào một chỗ.
fn notifier_for(choice: &str) -> Option<Box<dyn Notifier>> {
    match choice {
        "sms" => Some(Box::new(SmsNotifier::default())),
        "email" => Some(Box::new(EmailNotifier)),
        "app" => Some(Box::new(AppNotifier)),
        _ => None,
    }
}

fn main() {
    let text = "Đơn D-31 còn khoảng 5 phút nữa tới. \
                Tài xế Nam sẽ chờ ở sảnh tòa B, bạn xuống nhận giúp nhé.";
    for choice in ["sms", "email", "app"] {
        let Some(mut notifier) = notifier_for(choice) else { continue };
        println!("Khách chọn {choice}");
        notifier.send(text);
    }
}
