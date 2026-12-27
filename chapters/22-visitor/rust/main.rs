// Món Tới: tính thuế và in nhãn bếp, dùng match thay cho Visitor. Chạy: rustc main.rs && ./main

// [viec]
/// Danh sách loại dòng khép kín ngay tại đây.
enum Line {
    Dish { name: &'static str, price: i32 },
    Drink { name: &'static str, price: i32 },
    Combo { name: &'static str, parts: Vec<Line> },
}

/// Món ăn 8%, đồ uống 10%, combo tính theo từng phần bên trong.
/// Thiếu một nhánh thì chương trình không biên dịch được.
fn tax(line: &Line) -> i32 {
    match line {
        Line::Dish { price, .. } => price * 8 / 100,
        Line::Drink { price, .. } => price * 10 / 100,
        Line::Combo { parts, .. } => parts.iter().map(tax).sum(),
    }
}

/// Nhãn dán lên món: ai phải làm gì.
fn kitchen_label(line: &Line) -> String {
    match line {
        Line::Dish { name, .. } => format!("bếp nấu {name}"),
        Line::Drink { name, .. } => format!("quầy pha {name}"),
        Line::Combo { parts, .. } => {
            parts.iter().map(kitchen_label).collect::<Vec<_>>().join(" + ")
        }
    }
}
// [/viec]

fn portions(line: &Line) -> i32 {
    match line {
        Line::Dish { .. } | Line::Drink { .. } => 1,
        Line::Combo { parts, .. } => parts.iter().map(portions).sum(),
    }
}

fn name(line: &Line) -> &str {
    match line {
        Line::Dish { name, .. } | Line::Drink { name, .. } | Line::Combo { name, .. } => name,
    }
}

fn main() {
    let order = [
        Line::Dish { name: "Cơm tấm", price: 50_000 },
        Line::Drink { name: "Trà đào", price: 30_000 },
        Line::Combo {
            name: "Combo trưa",
            parts: vec![
                Line::Dish { name: "Phở bò", price: 60_000 },
                Line::Drink { name: "Trà đá", price: 10_000 },
            ],
        },
    ];

    for line in &order {
        println!("{}: thuế {}đ, nhãn: {}", name(line), tax(line), kitchen_label(line));
    }
    println!("Tổng thuế: {}đ", order.iter().map(tax).sum::<i32>());
    println!("Số phần phải làm: {}", order.iter().map(portions).sum::<i32>());
}
