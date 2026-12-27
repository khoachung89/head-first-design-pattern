// Món Tới: vòng đời đơn hàng bằng State. Chạy: rustc main.rs && ./main
use std::fmt;

// [trang-thai]
/// Danh sách trạng thái đã biết trước và cố định, nên enum hợp hơn trait.
enum State {
    New,
    Cooking,
    Delivering { driver: String }, // chỉ lúc đang giao mới có tài xế
    Done,
    Cancelled,
}

enum Action {
    Accept,
    HandOver(String),
    Complete,
    Cancel,
}

struct Order {
    total: i32,
    refunded: i32,
    state: State, // luôn có đúng một trạng thái
}

impl Order {
    /// Cả bảng chuyển trạng thái nằm trong một match.
    fn apply(&mut self, action: Action) -> Result<(), String> {
        self.state = match (&self.state, action) {
            (State::New, Action::Accept) => State::Cooking,
            (State::New, Action::Cancel) => {
                self.refunded += self.total; // chưa nấu gì: trả đủ
                State::Cancelled
            }
            (State::Cooking, Action::HandOver(driver)) => State::Delivering { driver },
            (State::Cooking, Action::Cancel) => {
                self.refunded += self.total / 2; // quán đã tốn nguyên liệu
                State::Cancelled
            }
            (State::Delivering { .. }, Action::Complete) => State::Done,
            (now, action) => return Err(format!("đơn {now} thì không thể {action}")),
        };
        Ok(())
    }
}
// [/trang-thai]

impl fmt::Display for State {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            State::New => write!(f, "mới"),
            State::Cooking => write!(f, "đang nấu"),
            State::Delivering { driver } => write!(f, "đang giao ({driver})"),
            State::Done => write!(f, "hoàn tất"),
            State::Cancelled => write!(f, "đã hủy"),
        }
    }
}

impl fmt::Display for Action {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.write_str(match self {
            Action::Accept => "nhận",
            Action::HandOver(_) => "giao tài xế",
            Action::Complete => "hoàn tất",
            Action::Cancel => "hủy",
        })
    }
}

impl fmt::Display for Order {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}", self.state)?;
        if self.refunded > 0 { write!(f, ", hoàn lại {}đ", self.refunded) } else { Ok(()) }
    }
}

fn new_order(total: i32) -> Order {
    Order { total, refunded: 0, state: State::New }
}

fn step(label: &str, order: &mut Order, action: Action) {
    match order.apply(action) {
        Ok(()) => println!("  {label}: {order}"),
        Err(why) => println!("  {label}: từ chối, {why}"),
    }
}

fn main() {
    let mut first = new_order(120_000);
    println!("Đơn 1: {first}");
    step("Nhận đơn", &mut first, Action::Accept);
    step("Giao tài xế", &mut first, Action::HandOver("Tú".to_string()));
    step("Hủy", &mut first, Action::Cancel);
    step("Hoàn tất", &mut first, Action::Complete);

    let mut second = new_order(120_000);
    println!("Đơn 2: {second}");
    step("Nhận đơn", &mut second, Action::Accept);
    step("Hủy", &mut second, Action::Cancel);
    step("Hoàn tất", &mut second, Action::Complete);
}
