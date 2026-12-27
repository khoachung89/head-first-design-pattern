import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

// Món Tới: lưu nháp giỏ hàng và quay lại bằng Memento. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Cart cart = new Cart();
        Drafts drafts = new Drafts(20);
        cart.add(new Item("Cơm tấm", 50_000));
        cart.add(new Item("Trà đào", 30_000));
        cart.setNote("ít cay");
        cart.setVoucher(new Voucher("TRUA20", 20_000));
        System.out.println("Ban đầu:   " + cart);

        drafts.push(cart.save());
        cart.add(new Item("Lẩu bò", 250_000));
        System.out.println("Sửa lần 1: " + cart);

        drafts.push(cart.save());
        cart.remove("Trà đào");
        cart.setVoucher(null);
        System.out.println("Sửa lần 2: " + cart);

        while (!drafts.isEmpty()) {
            cart.restore(drafts.pop());
            System.out.println("Quay lại:  " + cart);
        }
    }
    // [/dung]
}

record Item(String name, int price) {}
record Voucher(String code, int amount) {}

// [gio]
class Cart {
    private final List<Item> items = new ArrayList<>();
    private String note = "";
    private Voucher voucher;                    // null nếu không dùng mã

    /** Bản ghi nhớ. Mọi thứ bên trong là private: chỉ Cart đọc được. */
    static final class Draft {
        private final List<Item> items;
        private final String note;
        private final Voucher voucher;

        private Draft(Cart c) {
            items = List.copyOf(c.items);       // chép danh sách, không giữ chung
            note = c.note;
            voucher = c.voucher;
        }
    }

    Draft save() { return new Draft(this); }

    void restore(Draft d) {
        items.clear();
        items.addAll(d.items);
        note = d.note;
        voucher = d.voucher;
    }
    // [/gio]

    void add(Item item) { items.add(item); }
    void remove(String name) { items.removeIf(i -> i.name().equals(name)); }
    void setNote(String note) { this.note = note; }
    void setVoucher(Voucher voucher) { this.voucher = voucher; }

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

// [nguoi-giu]
/** Người giữ: cất và trả lại đúng thứ tự, không biết bên trong bản nháp có gì. */
class Drafts {
    private final Deque<Cart.Draft> stack = new ArrayDeque<>();
    private final int max;

    Drafts(int max) { this.max = max; }

    void push(Cart.Draft draft) {
        if (stack.size() == max) stack.removeLast();        // đầy thì bỏ bản cũ nhất
        stack.push(draft);
    }

    Cart.Draft pop() { return stack.pop(); }
    boolean isEmpty() { return stack.isEmpty(); }
}
// [/nguoi-giu]
