// Món Tới, bản đầu tiên: luật khuyến mãi nằm trong code. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        Order order = new Order(180_000, "Q1", "thường");

        // Nhân viên vừa hạ mức từ 200.000đ xuống 150.000đ trên trang quản trị.
        Campaign lunch = new Campaign("TRUA-Q1", "tổng >= 150000 và khu = Q1");

        System.out.println("Trang quản trị ghi: " + lunch.description());
        System.out.println("Đơn " + order.total() + "đ ở " + order.area() + ": "
            + (Promotions.applies(lunch, order) ? "được giảm" : "không được giảm"));
    }
}

record Order(int total, String area, String rank) {}

/** description chỉ là chữ cho người đọc. Chương trình không hiểu nó. */
record Campaign(String code, String description) {}

// [luat]
class Promotions {
    static boolean applies(Campaign c, Order o) {
        return switch (c.code()) {
            case "TRUA-Q1" -> o.total() >= 200_000 && o.area().equals("Q1");
            case "HANG-VANG" -> o.rank().equals("vàng");
            default -> false;
        };
    }
}
// [/luat]
