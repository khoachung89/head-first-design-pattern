// Món Tới, bản đầu tiên: đơn hàng tự gọi từng nơi cần biết tin. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        CustomerApp app = new CustomerApp();
        KitchenScreen kitchen = new KitchenScreen();
        LoyaltyPoints points = new LoyaltyPoints();
        Order order = new Order("DH01", 120_000, app, kitchen, points);

        order.setStatus("đang nấu");

        app.online = false;                     // điện thoại khách mất mạng
        try {
            order.setStatus("hoàn tất");
        } catch (IllegalStateException e) {
            System.out.println("Lỗi: " + e.getMessage());
        }
        System.out.println("Đơn: " + order.status);
        System.out.println("Màn hình bếp: " + kitchen.showing);
        System.out.println("Điểm thưởng: " + points.total);
    }
}

// [don]
class Order {
    final String code;
    final int total;
    String status = "mới";
    private final CustomerApp app;
    private final KitchenScreen kitchen;
    private final LoyaltyPoints points;         // thêm tháng trước

    Order(String code, int total, CustomerApp app, KitchenScreen kitchen, LoyaltyPoints points) {
        this.code = code;
        this.total = total;
        this.app = app;
        this.kitchen = kitchen;
        this.points = points;
    }

    void setStatus(String status) {
        this.status = status;
        app.push(code + " " + status);          // hỏng ở đây thì hai dòng dưới không chạy
        kitchen.show(status);
        if (status.equals("hoàn tất")) points.add(total / 10_000);
    }
}
// [/don]

class CustomerApp {
    boolean online = true;
    void push(String text) {
        if (!online) throw new IllegalStateException("app khách mất kết nối");
        System.out.println("App khách nhận: " + text);
    }
}

class KitchenScreen {
    String showing = "";
    void show(String status) { showing = status; }
}

class LoyaltyPoints {
    int total;
    void add(int n) { total += n; }
}
