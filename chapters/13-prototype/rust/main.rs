// Món Tới: đặt lại đơn cũ bằng Prototype. Chạy: rustc main.rs && ./main
use std::fmt;
use std::rc::Rc;

struct Dish {
    name: String,
    price: i32,
}

// [dong]
/// `derive(Clone)` viết sẵn hàm chép: Vec được chép riêng,
/// còn Rc chỉ thêm một chủ sở hữu, nên món trong thực đơn vẫn dùng chung.
#[derive(Clone)]
enum Line {
    Dish { dish: Rc<Dish>, qty: i32, notes: Vec<String> },
    Combo { name: String, price: i32, picks: Vec<Rc<Dish>> },
}

#[derive(Clone)]
struct Order {
    id: i32,
    status: String,
    lines: Vec<Line>,
}

impl Order {
    /// Số đơn và trạng thái là chuyện của đơn mới, phần còn lại lấy từ bản chép.
    fn reorder(&self, new_id: i32) -> Order {
        Order { id: new_id, status: "mới".into(), ..self.clone() }
    }
}
// [/dong]

impl Line {
    fn total(&self) -> i32 {
        match self {
            Line::Dish { dish, qty, .. } => dish.price * qty,
            Line::Combo { price, .. } => *price,
        }
    }
}

impl fmt::Display for Line {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            Line::Dish { dish, qty, notes } => {
                write!(f, "{qty} x {} ({})", dish.name, notes.join(", "))
            }
            Line::Combo { name, picks, .. } => {
                let names: Vec<&str> = picks.iter().map(|d| d.name.as_str()).collect();
                write!(f, "{name} ({})", names.join(" + "))
            }
        }
    }
}

impl fmt::Display for Order {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let lines: Vec<String> = self.lines.iter().map(Line::to_string).collect();
        let total: i32 = self.lines.iter().map(Line::total).sum();
        write!(f, "số {}, {}, {}, tổng {total}đ", self.id, self.status, lines.join(", "))
    }
}

fn dish(name: &str, price: i32) -> Rc<Dish> {
    Rc::new(Dish { name: name.into(), price })
}

fn main() {
    let (bun, com) = (dish("Bún bò", 55_000), dish("Cơm gà", 45_000));
    let (tra, cam) = (dish("Trà đá", 5_000), dish("Nước cam", 20_000));

    let old = Order {
        id: 101,
        status: "đã giao".into(),
        lines: vec![
            Line::Dish { dish: Rc::clone(&bun), qty: 2, notes: vec!["ít cay".into()] },
            Line::Combo { name: "Combo trưa".into(), price: 65_000, picks: vec![com, tra] },
        ],
    };
    println!("Đơn cũ, trước: {old}");

    let mut again = old.reorder(205);
    let mut shared = false;
    for line in &mut again.lines {
        match line {
            Line::Dish { dish, qty, notes } => {
                *qty = 5;
                notes.push("nhiều bún".into());
                shared = Rc::ptr_eq(dish, &bun);
            }
            Line::Combo { picks, .. } => picks[1] = Rc::clone(&cam),
        }
    }

    println!("Đơn mới: {again}");
    println!("Đơn cũ, sau: {old}");
    println!("Hai đơn dùng chung món trong thực đơn: {}", if shared { "có" } else { "không" });
}
