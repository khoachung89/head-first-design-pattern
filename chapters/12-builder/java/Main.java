import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

// Món Tới: dựng một đơn có nhiều phần tùy chọn bằng Builder. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        show("Đơn gọn", () -> Order.to("12 Lê Lợi")
                .dish("Phở bò", 60_000, 2)
                .build());

        show("Đơn đủ thứ", () -> Order.to("12 Lê Lợi")
                .voucher("GIAM20")              // gọi trước hay sau món đều được
                .dish("Phở bò", 60_000, 2)
                .dish("Trà đá", 5_000, 1)
                .note("Ít hành")
                .at("18:30")
                .utensils()
                .giftTo("Lan")
                .build());

        show("Cơm trưa", () -> officeLunch("99 Hai Bà Trưng", 10).note("Để ở lễ tân").build());

        show("Quên món", () -> Order.to("12 Lê Lợi").note("Ít hành").build());
        show("Đơn nhỏ", () -> Order.to("12 Lê Lợi")
                .voucher("GIAM20").dish("Trà đá", 5_000, 1).build());
    }
    // [/dung]

    // [cong-thuc]
    /** Một công thức dựng sẵn. Trả về builder, nên nơi gọi vẫn thêm bớt được. */
    static Order.Builder officeLunch(String address, int people) {
        return Order.to(address).dish("Cơm gà", 45_000, people).at("11:30").utensils();
    }
    // [/cong-thuc]

    static void show(String name, Supplier<Order> make) {
        try {
            System.out.println(name + ": " + make.get());
        } catch (IllegalStateException e) {
            System.out.println(name + ": không tạo được, " + e.getMessage());
        }
    }
}

record Line(String dish, int price, int qty) {}

// [don]
/** Đơn đã dựng xong thì không đổi được nữa: mọi thuộc tính đều final. */
class Order {
    private final String address, note, time, voucher, giftTo;
    private final boolean utensils;
    private final List<Line> lines;

    private Order(Builder b) {                  // chỉ Builder gọi được
        address = b.address;
        note = b.note;
        time = b.time;
        voucher = b.voucher;
        giftTo = b.giftTo;
        utensils = b.utensils;
        lines = List.copyOf(b.lines);           // bản riêng, builder dùng tiếp không ảnh hưởng
    }

    static Builder to(String address) { return new Builder(address); }
    // [/don]

    int subtotal() { return lines.stream().mapToInt(l -> l.price() * l.qty()).sum(); }
    int toPay() { return subtotal() - (voucher == null ? 0 : 20_000); }

    @Override public String toString() {
        List<String> parts = new ArrayList<>();
        for (Line l : lines) parts.add(l.qty() + " x " + l.dish());
        if (note != null) parts.add("ghi chú: " + note);
        if (time != null) parts.add("giao lúc " + time);
        if (utensils) parts.add("có dụng cụ");
        if (giftTo != null) parts.add("quà cho " + giftTo);
        return String.join(", ", parts) + " | giao tới " + address + " | trả " + toPay() + "đ";
    }

    // [builder]
    static class Builder {
        private final String address;           // bắt buộc, nên đòi ngay từ đầu
        private final List<Line> lines = new ArrayList<>();
        private String note, time, voucher, giftTo;
        private boolean utensils;

        private Builder(String address) { this.address = address; }

        Builder dish(String name, int price, int qty) {
            lines.add(new Line(name, price, qty));
            return this;                        // trả về chính mình để gọi nối tiếp
        }
        Builder note(String text) { note = text; return this; }
        Builder at(String hour) { time = hour; return this; }
        Builder voucher(String code) { voucher = code; return this; }
        Builder giftTo(String name) { giftTo = name; return this; }
        Builder utensils() { utensils = true; return this; }
        // [/builder]

        // [build]
        Order build() {
            Order order = new Order(this);
            if (order.lines.isEmpty())
                throw new IllegalStateException("đơn chưa có món nào");
            if (voucher != null && order.subtotal() < 100_000)
                throw new IllegalStateException("mã " + voucher + " cần đơn từ 100000đ");
            return order;                       // ra khỏi đây là đơn hợp lệ
        }
        // [/build]
    }
}
