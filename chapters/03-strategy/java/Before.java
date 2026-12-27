// Món Tới, bản đầu tiên: phí giao tính bằng một chuỗi if. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        // Khách xem trước phí ở giỏ hàng, rồi bấm đặt. Hôm nay trời mưa.
        System.out.println("Giỏ hàng báo phí: " + Cart.fee("mua", 120_000, 4) + "đ");
        System.out.println("Lúc trả tiền thu: " + Checkout.fee("mua", 120_000, 4) + "đ");
    }
}

// [checkout]
class Checkout {
    static int fee(String kind, int total, int km) {
        if (kind.equals("dong-gia")) return 15_000;
        if (kind.equals("hoi-vien")) return total >= 100_000 ? 0 : 10_000;
        if (kind.equals("mua")) return 8_000 * km;      // thêm tuần trước
        return 12_000 + 5_000 * Math.max(0, km - 2);
    }
}
// [/checkout]

// [cart]
class Cart {
    static int fee(String kind, int total, int km) {
        if (kind.equals("dong-gia")) return 15_000;
        if (kind.equals("hoi-vien")) return total >= 100_000 ? 0 : 10_000;
        return 12_000 + 5_000 * Math.max(0, km - 2);    // quên trời mưa
    }
}
// [/cart]
