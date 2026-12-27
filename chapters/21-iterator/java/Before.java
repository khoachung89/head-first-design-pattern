import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

// Món Tới, bản đầu tiên: mỗi nguồn đơn một kiểu vòng lặp. Chạy: java Before.java
public class Before {
    // [ba-vong-lap]
    public static void main(String[] args) {
        // Nguồn 1: máy tính bảng ở quầy trả về một mảng.
        Order[] counter = { new Order("T1", 90_000), new Order("T2", 75_000) };
        int sum = 0;
        for (int i = 0; i < counter.length; i++) sum += counter[i].total();
        System.out.println("Tại quầy: " + counter.length + " đơn, " + sum + "đ");

        // Nguồn 2: đơn trên app nằm trong một bảng tra theo mã.
        Map<String, Order> app = new LinkedHashMap<>();
        app.put("A1", new Order("A1", 120_000));
        app.put("A2", new Order("A2", 60_000));
        sum = 0;
        for (Map.Entry<String, Order> e : app.entrySet()) sum += e.getValue().total();
        System.out.println("Trên app: " + app.size() + " đơn, " + sum + "đ");

        // Nguồn 3: đối tác trả từng trang, hỏi tiếp cho tới khi hết.
        int count = 0;
        sum = 0;
        Page page = PartnerApi.fetch(1);
        while (page.next() != 0) {
            for (Order o : page.orders()) { count++; sum += o.total(); }
            page = PartnerApi.fetch(page.next());
        }
        System.out.println("Đối tác: " + count + " đơn, " + sum + "đ");
        System.out.println("Đối tác tự báo cáo: 5 đơn, 510000đ");
    }
    // [/ba-vong-lap]
}

record Order(String code, int total) {}

/** next là số trang kế tiếp, bằng 0 nếu đây là trang cuối. */
record Page(List<Order> orders, int next) {}

class PartnerApi {
    static Page fetch(int number) {
        return switch (number) {
            case 1 -> new Page(List.of(new Order("D1", 80_000), new Order("D2", 95_000)), 2);
            case 2 -> new Page(List.of(new Order("D3", 210_000), new Order("D4", 55_000)), 3);
            default -> new Page(List.of(new Order("D5", 70_000)), 0);
        };
    }
}
