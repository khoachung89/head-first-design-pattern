// Món Tới: đặt hàng qua một Facade. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Kitchen kitchen = new Kitchen();
        OrderDesk desk = new OrderDesk(
                kitchen, new Pricing(), new Payment(), new Delivery(), new Notice());

        // Ứng dụng và web giờ gọi cùng một hàm.
        print("Ứng dụng", desk.place("Cơm Cô Ba", 2, "Q1"));
        print("Web", desk.place("Bún Chú Tư", 2, "Q1"));
        print("Web", desk.place("Cơm Cô Ba", 1, "Q9"));

        // Trang danh sách quán chỉ cần một câu hỏi nhỏ, nên hỏi thẳng bộ phận bếp.
        System.out.println("Cơm Cô Ba " + (kitchen.isOpen("Cơm Cô Ba") ? "mở cửa" : "đóng cửa"));
    }
    // [/dung]

    static void print(String who, String answer) {
        System.out.println(who + " nhận: " + answer);
    }
}

// [facade]
/** Mặt tiền: một câu "đặt hàng" cho năm bộ phận phía sau. */
class OrderDesk {
    private final Kitchen kitchen;
    private final Pricing pricing;
    private final Payment payment;
    private final Delivery delivery;
    private final Notice notice;

    OrderDesk(Kitchen k, Pricing pr, Payment pay, Delivery d, Notice n) {
        kitchen = k;
        pricing = pr;
        payment = pay;
        delivery = d;
        notice = n;
    }

    String place(String shop, int portions, String area) {
        if (!kitchen.isOpen(shop)) return "quán đã đóng cửa";   // hỏi quán trước khi thu tiền
        int total = pricing.total(portions);
        payment.charge(total);
        if (!delivery.findDriver(area)) {
            payment.refund(total);                              // hỏng giữa chừng thì trả tiền
            return "không có tài xế, đã hoàn tiền";
        }
        kitchen.cook(shop, portions);
        notice.send("đơn " + total + "đ đang được nấu");
        return "đã đặt, " + total + "đ";
    }
}
// [/facade]

// [bo-phan]
class Kitchen {
    boolean isOpen(String shop) { return shop.equals("Cơm Cô Ba"); }
    void cook(String shop, int portions) {
        System.out.println("  bếp: " + shop + " nấu " + portions + " phần");
    }
}

class Pricing {
    int total(int portions) { return portions * 50_000 + 15_000; }
}

class Payment {
    void charge(int amount) { System.out.println("  thanh toán: thu " + amount + "đ"); }
    void refund(int amount) { System.out.println("  thanh toán: hoàn " + amount + "đ"); }
}

class Delivery {
    boolean findDriver(String area) {
        boolean found = area.equals("Q1");
        System.out.println("  giao hàng: " + (found ? "có tài xế" : "không có ai") + " ở " + area);
        return found;
    }
}
// [/bo-phan]

class Notice {
    void send(String text) { System.out.println("  tin nhắn: " + text); }
}
