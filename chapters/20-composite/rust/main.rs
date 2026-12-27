// Món Tới: doanh thu theo khu vực bằng Composite. Chạy: rustc main.rs && ./main

// [kieu]
/// Một khu vực là quán, hoặc là nhóm các khu vực.
enum Area {
    Shop { name: &'static str, sold: i64 },
    Group { name: &'static str, children: Vec<Area> }, // nhóm sở hữu phần tử con
}

impl Area {
    fn name(&self) -> &str {
        match self {
            Area::Shop { name, .. } | Area::Group { name, .. } => name,
        }
    }

    fn revenue(&self) -> i64 {
        match self {
            Area::Shop { sold, .. } => *sold,
            Area::Group { children, .. } => children.iter().map(Area::revenue).sum(),
        }
    }

    fn shop_count(&self) -> usize {
        match self {
            Area::Shop { .. } => 1,
            Area::Group { children, .. } => children.iter().map(Area::shop_count).sum(),
        }
    }
}
// [/kieu]

fn print(a: &Area, indent: &str) {
    println!("{indent}{}: {}đ", a.name(), a.revenue());
    if let Area::Group { children, .. } = a {
        for child in children {
            print(child, &format!("{indent}  "));
        }
    }
}

fn shop(name: &'static str, sold: i64) -> Area {
    Area::Shop { name, sold }
}

fn group(name: &'static str, children: Vec<Area>) -> Area {
    Area::Group { name, children }
}

/// Nhận quán hay nhóm đều được.
fn report(a: &Area) {
    println!("Báo cáo {}: {}đ, {} quán", a.name(), a.revenue(), a.shop_count());
}

fn main() {
    let market = group(
        "Chợ đêm",
        vec![shop("Chè Bà Tư", 1_500_000), shop("Bánh tráng Chị Năm", 2_500_000)],
    );
    let q1 = group(
        "Quận 1",
        vec![
            shop("Cơm tấm Dì Sáu", 4_000_000),
            shop("Phở Cô Hạnh", 2_500_000),
            market, // nhóm nằm trong nhóm; từ đây market thuộc về Quận 1
        ],
    );
    let city = group("TP.HCM", vec![q1, group("Quận 3", vec![shop("Bún chả Anh Ba", 3_000_000)])]);

    print(&city, "");

    report(find(&city, "Bún chả Anh Ba").unwrap()); // một quán
    report(find(&city, "Chợ đêm").unwrap()); // một khu chợ
    // thêm hẳn một cấp ở trên
    let da_nang = group("Đà Nẵng", vec![shop("Mì Quảng Cô Ba", 2_000_000)]);
    report(&group("Cả nước", vec![city, da_nang]));
}

/// Cây đã sở hữu các phần tử con, nên muốn xem một nhánh thì tìm trong cây.
fn find<'a>(a: &'a Area, wanted: &str) -> Option<&'a Area> {
    if a.name() == wanted {
        return Some(a);
    }
    match a {
        Area::Shop { .. } => None,
        Area::Group { children, .. } => children.iter().find_map(|c| find(c, wanted)),
    }
}
