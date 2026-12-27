// Món Tới, bản đầu tiên: mỗi màn hình tự gọi từng bộ phận. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        System.out.println("Khách đặt trên ứng dụng, quán vừa đóng cửa:");
        new AppScreen().order("Bún Chú Tư", 2);
        System.out.println("Khách đặt trên web, cũng quán đó:");
        new WebPage().order("Bún Chú Tư", 2);
    }
}

// [ung-dung]
class AppScreen {
    void order(String shop, int portions) {
        if (!new Kitchen().isOpen(shop)) {
            System.out.println("  báo khách: quán đã đóng cửa");
            return;
        }
        int total = new Pricing().total(portions);
        new Payment().charge(total);
        new Delivery().findDriver();
        new Notice().send("Đã nhận đơn " + total + "đ");
    }
}
// [/ung-dung]

// [web]
class WebPage {
    void order(String shop, int portions) {
        int total = new Pricing().total(portions);
        new Payment().charge(total);            // thu tiền trước
        if (!new Kitchen().isOpen(shop)) {      // rồi mới hỏi quán
            System.out.println("  báo khách: quán đã đóng cửa");
            return;                             // và quên hoàn tiền
        }
        new Delivery().findDriver();
        new Notice().send("Đã nhận đơn " + total + "đ");
    }
}
// [/web]

class Kitchen {
    boolean isOpen(String shop) { return shop.equals("Cơm Cô Ba"); }
}

class Pricing {
    int total(int portions) { return portions * 50_000 + 15_000; }
}

class Payment {
    void charge(int amount) { System.out.println("  thanh toán: thu " + amount + "đ"); }
}

class Delivery {
    void findDriver() { System.out.println("  giao hàng: đã có tài xế"); }
}

class Notice {
    void send(String text) { System.out.println("  tin nhắn: " + text); }
}
