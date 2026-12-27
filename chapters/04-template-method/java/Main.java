import java.util.ArrayList;
import java.util.List;

// Món Tới: báo cáo cuối ngày bằng Template Method. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        List<Order> orders = List.of(
            new Order("DH01", 120_000, false),
            new Order("DH02", 85_000, true),        // khách đã hủy
            new Order("DH03", 64_000, false));

        List<DailyReport> reports = List.of(new TextReport(), new CsvReport(), new HtmlReport());
        for (DailyReport report : reports) {
            System.out.println(report.export(orders));
            System.out.println("---");
        }
    }
    // [/dung]
}

record Order(String code, int total, boolean cancelled) {}

// [khung]
abstract class DailyReport {
    /** Trình tự chung. final: lớp con không được đổi thứ tự hay bỏ bước. */
    final String export(List<Order> orders) {
        List<Order> sold = orders.stream().filter(o -> !o.cancelled()).toList();
        List<String> lines = new ArrayList<>();
        int sum = 0;

        lines.add(header());
        for (Order o : sold) {
            lines.add(row(o));
            sum += o.total();
        }
        lines.add(total(sum));

        String note = note(orders.size() - sold.size());
        if (!note.isEmpty()) lines.add(note);
        return String.join("\n", lines);
    }

    // Ba bước bắt buộc: thiếu một bước là không biên dịch được.
    protected abstract String header();
    protected abstract String row(Order o);
    protected abstract String total(int sum);

    /** Bước tùy chọn: mặc định không ghi chú gì. */
    protected String note(int cancelled) { return ""; }
}
// [/khung]

// [dinh-dang]
/** Tin nhắn cho chủ quán đọc, nên nói rõ có đơn hủy. */
class TextReport extends DailyReport {
    protected String header() { return "Báo cáo cuối ngày"; }
    protected String row(Order o) { return o.code() + "  " + o.total() + "đ"; }
    protected String total(int sum) { return "Tổng: " + sum + "đ"; }

    @Override
    protected String note(int cancelled) {
        return cancelled == 0 ? "" : "Không tính " + cancelled + " đơn hủy";
    }
}

/** File cho phần mềm kế toán, thêm một dòng lạ là đọc lỗi, nên không ghi chú. */
class CsvReport extends DailyReport {
    protected String header() { return "ma,tien"; }
    protected String row(Order o) { return o.code() + "," + o.total(); }
    protected String total(int sum) { return "tong," + sum; }
}
// [/dinh-dang]

// [html]
/** Bảng trên trang quản lý, thêm sau cùng. */
class HtmlReport extends DailyReport {
    protected String header() { return "<table>"; }
    protected String row(Order o) {
        return "<tr><td>" + o.code() + "</td><td>" + o.total() + "đ</td></tr>";
    }
    protected String total(int sum) {
        return "<tr><th>Tổng</th><th>" + sum + "đ</th></tr></table>";
    }
}
// [/html]
