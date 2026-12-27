// Món Tới: báo cáo cuối ngày bằng Template Method. Chạy: rustc main.rs && ./main

struct Order {
    code: &'static str,
    total: i32,
    cancelled: bool,
}

// [khung]
trait DailyReport {
    // Ba bước bắt buộc: không có thân hàm.
    fn header(&self) -> String;
    fn row(&self, o: &Order) -> String;
    fn total(&self, sum: i32) -> String;

    /// Bước tùy chọn: mặc định không ghi chú gì.
    fn note(&self, _cancelled: usize) -> Option<String> {
        None
    }

    /// Trình tự chung, viết sẵn trong trait.
    fn export(&self, orders: &[Order]) -> String {
        let sold: Vec<&Order> = orders.iter().filter(|o| !o.cancelled).collect();
        let mut lines = vec![self.header()];
        lines.extend(sold.iter().map(|o| self.row(o)));
        lines.push(self.total(sold.iter().map(|o| o.total).sum()));
        lines.extend(self.note(orders.len() - sold.len()));
        lines.join("\n")
    }
}
// [/khung]

/// Tin nhắn cho chủ quán đọc, nên nói rõ có đơn hủy.
struct TextReport;
impl DailyReport for TextReport {
    fn header(&self) -> String {
        "Báo cáo cuối ngày".into()
    }
    fn row(&self, o: &Order) -> String {
        format!("{}  {}đ", o.code, o.total)
    }
    fn total(&self, sum: i32) -> String {
        format!("Tổng: {sum}đ")
    }
    fn note(&self, cancelled: usize) -> Option<String> {
        (cancelled > 0).then(|| format!("Không tính {cancelled} đơn hủy"))
    }
}

/// File cho phần mềm kế toán, thêm một dòng lạ là đọc lỗi, nên không ghi chú.
struct CsvReport;
impl DailyReport for CsvReport {
    fn header(&self) -> String {
        "ma,tien".into()
    }
    fn row(&self, o: &Order) -> String {
        format!("{},{}", o.code, o.total)
    }
    fn total(&self, sum: i32) -> String {
        format!("tong,{sum}")
    }
}

/// Bảng trên trang quản lý, thêm sau cùng.
struct HtmlReport;
impl DailyReport for HtmlReport {
    fn header(&self) -> String {
        "<table>".into()
    }
    fn row(&self, o: &Order) -> String {
        format!("<tr><td>{}</td><td>{}đ</td></tr>", o.code, o.total)
    }
    fn total(&self, sum: i32) -> String {
        format!("<tr><th>Tổng</th><th>{sum}đ</th></tr></table>")
    }
}

fn main() {
    let orders = [
        Order { code: "DH01", total: 120_000, cancelled: false },
        Order { code: "DH02", total: 85_000, cancelled: true }, // khách đã hủy
        Order { code: "DH03", total: 64_000, cancelled: false },
    ];
    let reports: [&dyn DailyReport; 3] = [&TextReport, &CsvReport, &HtmlReport];
    for report in reports {
        println!("{}", report.export(&orders));
        println!("---");
    }
}
