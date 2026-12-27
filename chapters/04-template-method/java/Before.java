import java.util.List;

// Món Tới, bản đầu tiên: mỗi định dạng một lớp chép từ lớp trước. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        List<Order> orders = List.of(
            new Order("DH01", 120_000, false),
            new Order("DH02", 85_000, true),        // khách đã hủy
            new Order("DH03", 64_000, false));

        System.out.println(new TextReport().export(orders));
        System.out.println();
        System.out.println(new CsvReport().export(orders));
    }
}

record Order(String code, int total, boolean cancelled) {}

// [chu]
class TextReport {
    String export(List<Order> orders) {
        String out = "Báo cáo cuối ngày\n";
        int sum = 0;
        for (Order o : orders) {
            if (o.cancelled()) continue;            // thêm tháng trước
            out += o.code() + "  " + o.total() + "đ\n";
            sum += o.total();
        }
        return out + "Tổng: " + sum + "đ";
    }
}
// [/chu]

// [csv]
class CsvReport {
    String export(List<Order> orders) {
        String out = "ma,tien\n";
        int sum = 0;
        for (Order o : orders) {                    // chép từ trước khi có luật bỏ đơn hủy
            out += o.code() + "," + o.total() + "\n";
            sum += o.total();
        }
        return out + "tong," + sum;
    }
}
// [/csv]
