// Món Tới: sửa đơn có hoàn tác và làm lại bằng Command. Chạy: rustc main.rs && ./main
use std::fmt;

/// Nơi làm thật: đơn hàng không biết gì về mệnh lệnh hay lịch sử.
#[derive(Default)]
struct Order {
    dishes: Vec<(&'static str, i32)>,
    note: String,
}

impl Order {
    /// Số lượng của một món, tạo dòng mới với số 0 nếu chưa có.
    fn quantity(&mut self, dish: &'static str) -> &mut i32 {
        let i = self.dishes.iter().position(|(d, _)| *d == dish).unwrap_or_else(|| {
            self.dishes.push((dish, 0));
            self.dishes.len() - 1
        });
        &mut self.dishes[i].1
    }
}

impl fmt::Display for Order {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let on = self.dishes.iter().filter(|(_, n)| *n > 0);
        let list: Vec<String> = on.map(|(d, n)| format!("{d} {n}")).collect();
        write!(f, "{}", list.join(", "))?;
        if self.note.is_empty() { Ok(()) } else { write!(f, " ({})", self.note) }
    }
}

// [menh-lenh]
/// Mệnh lệnh không giữ đơn hàng. Ai chạy nó thì cho nó mượn đơn trong chốc lát.
trait Command {
    fn name(&self) -> String;
    fn run(&mut self, order: &mut Order);
    fn undo(&mut self, order: &mut Order);
}

struct AddDish(&'static str, i32);
impl Command for AddDish {
    fn name(&self) -> String {
        format!("thêm {} {}", self.1, self.0)
    }
    fn run(&mut self, order: &mut Order) {
        *order.quantity(self.0) += self.1;
    }
    fn undo(&mut self, order: &mut Order) {
        *order.quantity(self.0) -= self.1;
    }
}

/// Sau khi chạy, `value` giữ số cũ; sau khi hoàn tác, nó lại giữ số mới.
struct SetQuantity { dish: &'static str, value: i32, name: String }
impl Command for SetQuantity {
    fn name(&self) -> String {
        self.name.clone()
    }
    fn run(&mut self, order: &mut Order) {
        std::mem::swap(order.quantity(self.dish), &mut self.value);
    }
    fn undo(&mut self, order: &mut Order) {
        self.run(order); // đổi chỗ thêm lần nữa là về như cũ
    }
}
// [/menh-lenh]

struct SetNote(String);
impl Command for SetNote {
    fn name(&self) -> String {
        "ghi chú".into()
    }
    fn run(&mut self, order: &mut Order) {
        std::mem::swap(&mut order.note, &mut self.0);
    }
    fn undo(&mut self, order: &mut Order) {
        self.run(order);
    }
}

/// Nhiều mệnh lệnh gộp thành một, nên hoàn tác một lần là hết.
struct Macro { name: &'static str, steps: Vec<Box<dyn Command>> }
impl Command for Macro {
    fn name(&self) -> String {
        self.name.into()
    }
    fn run(&mut self, order: &mut Order) {
        self.steps.iter_mut().for_each(|s| s.run(order));
    }
    fn undo(&mut self, order: &mut Order) {
        self.steps.iter_mut().rev().for_each(|s| s.undo(order)); // lùi từ việc cuối
    }
}

/// Nơi bấm nút. Nó không biết mệnh lệnh nào làm việc gì.
#[derive(Default)]
struct History { order: Order, done: Vec<Box<dyn Command>>, undone: Vec<Box<dyn Command>> }
impl History {
    fn run(&mut self, mut c: impl Command + 'static) {
        c.run(&mut self.order);
        self.done.push(Box::new(c));
        self.undone.clear(); // đã rẽ sang hướng khác, hết đường làm lại
    }
    fn undo(&mut self) {
        if let Some(mut c) = self.done.pop() {
            c.undo(&mut self.order);
            self.undone.push(c);
        }
    }
    fn redo(&mut self) {
        if let Some(mut c) = self.undone.pop() {
            c.run(&mut self.order);
            self.done.push(c);
        }
    }
}

fn set_quantity(dish: &'static str, value: i32) -> SetQuantity {
    SetQuantity { dish, value, name: format!("đổi {dish} thành {value}") }
}

fn main() {
    let mut history = History::default();
    history.run(AddDish("Phở", 2));
    history.run(AddDish("Trà đá", 3));
    history.run(set_quantity("Trà đá", 5));
    println!("Sau 3 lần sửa: {}", history.order);

    history.undo();
    println!("Hoàn tác: {}", history.order);
    history.undo();
    println!("Hoàn tác: {}", history.order);
    history.redo();
    println!("Làm lại: {}", history.order);

    let family = Macro { name: "Suất gia đình", steps: vec![ // một nút, ba việc
        Box::new(AddDish("Cơm gà", 4)),
        Box::new(AddDish("Canh chua", 1)),
        Box::new(SetNote("thêm 4 chén".into())),
    ] };
    history.run(family);
    println!("Suất gia đình: {}", history.order);
    history.undo();
    println!("Hoàn tác: {}", history.order);
    let names: Vec<String> = history.done.iter().map(|c| c.name()).collect();
    println!("Nhật ký: {}", names.join(" | "));
}
