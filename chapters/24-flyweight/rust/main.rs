// Món Tới: mười nghìn ghim, bốn biểu tượng dùng chung. Chạy: rustc main.rs && ./main
use std::collections::HashMap;
use std::rc::Rc;

/// Phần dùng chung. Đã nằm trong Rc thì mặc định chỉ đọc được.
struct Icon {
    kind: String,
    dots: Vec<u32>,
}

impl Icon {
    /// Vị trí và viền là chuyện của từng ghim, nên đưa vào lúc vẽ.
    fn draw_at(&self, x: i32, y: i32, selected: bool) -> String {
        let border = if selected { ", viền đậm" } else { "" };
        format!("biểu tượng {} tại ({x}, {y}){border}", self.kind)
    }
}

// [ke]
/// Nơi duy nhất tạo biểu tượng. Loại nào có rồi thì đưa lại cái cũ.
#[derive(Default)]
struct IconShelf {
    icons: HashMap<String, Rc<Icon>>,
}

impl IconShelf {
    fn get(&mut self, kind: &str) -> Rc<Icon> {
        let icon = self.icons.entry(kind.into()).or_insert_with(|| {
            // thật ra thì tải hình ở đây
            Rc::new(Icon { kind: kind.into(), dots: vec![0; 32 * 32] })
        });
        Rc::clone(icon) // thêm một chủ sở hữu, không chép hình
    }
}
// [/ke]

struct Pin {
    name: String,
    x: i32,
    y: i32,
    icon: Rc<Icon>,
}

impl Pin {
    fn draw(&self, selected: bool) -> String {
        format!("{}: {}", self.name, self.icon.draw_at(self.x, self.y, selected))
    }
}

fn main() {
    let kinds = ["Cơm", "Phở", "Bánh mì", "Chay"];
    let mut shelf = IconShelf::default();
    let pins: Vec<Pin> = (0..10_000)
        .map(|i| Pin {
            name: format!("Quán {i}"),
            x: i,
            y: 2 * i,
            icon: shelf.get(kinds[i as usize % 4]),
        })
        .collect();

    println!("Số ghim: {}", pins.len());
    println!("Số biểu tượng: {}", shelf.icons.len());
    let dots: usize = shelf.icons.values().map(|i| i.dots.len()).sum();
    println!("Điểm màu trong bộ nhớ: {dots}");

    println!("{}", pins[1].draw(false));
    println!("{}", pins[5].draw(true)); // khách đang chạm vào ghim này
    println!("{}", pins[9].draw(false));
    let shared = if Rc::ptr_eq(&pins[1].icon, &pins[5].icon) { "có" } else { "không" };
    println!("Ghim 1 và ghim 5 chung biểu tượng: {shared}");
}
