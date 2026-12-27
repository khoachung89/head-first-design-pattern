import java.util.ArrayList;
import java.util.List;

// Món Tới, bản đầu tiên: màn hình tự chép giỏ hàng ra ngoài. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        Cart cart = new Cart();
        cart.items.add(new Item("Cơm tấm", 50_000));
        cart.items.add(new Item("Trà đào", 30_000));
        cart.note = "ít cay";
        cart.voucher = new Voucher("TRUA20", 20_000);
        System.out.println("Lúc lưu nháp:  " + cart);

        DraftScreen screen = new DraftScreen();
        screen.save(cart);
        cart.items.add(new Item("Lẩu bò", 250_000));
        cart.voucher = null;                            // khách gỡ mã
        System.out.println("Sửa lung tung: " + cart);

        screen.back(cart);
        System.out.println("Quay lại nháp: " + cart);
    }
}

// [man-hinh]
class DraftScreen {
    private List<Item> items;
    private String note;

    void save(Cart cart) {
        items = new ArrayList<>(cart.items);
        note = cart.note;
    }

    void back(Cart cart) {
        cart.items = new ArrayList<>(items);
        cart.note = note;
    }
}
// [/man-hinh]

// [gio]
class Cart {
    List<Item> items = new ArrayList<>();       // phải mở ra thì màn hình mới chép được
    String note = "";
    Voucher voucher;                            // thêm sau, màn hình chưa biết

    int toPay() {
        int sum = items.stream().mapToInt(Item::price).sum();
        return Math.max(0, sum - (voucher == null ? 0 : voucher.amount()));
    }

    @Override public String toString() {
        return String.join(", ", items.stream().map(Item::name).toList())
            + " | " + note + " | " + (voucher == null ? "không mã" : voucher.code())
            + " | " + toPay() + "đ";
    }
}
// [/gio]

record Item(String name, int price) {}
record Voucher(String code, int amount) {}
