// Món Tới: vòng đời đơn hàng bằng State. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Order first = new Order(120_000);
        System.out.println("Đơn 1: " + first.describe());
        step("Nhận đơn", first, first::accept);
        step("Giao tài xế", first, () -> first.handOver("Tú"));
        step("Hủy", first, first::cancel);
        step("Hoàn tất", first, first::complete);

        Order second = new Order(120_000);
        System.out.println("Đơn 2: " + second.describe());
        step("Nhận đơn", second, second::accept);
        step("Hủy", second, second::cancel);
        step("Hoàn tất", second, second::complete);
    }
    // [/dung]

    static void step(String label, Order order, Runnable action) {
        try {
            action.run();
            System.out.println("  " + label + ": " + order.describe());
        } catch (IllegalStateException e) {
            System.out.println("  " + label + ": từ chối, " + e.getMessage());
        }
    }
}

// [hop-dong]
/** Mỗi hàm trả về trạng thái kế tiếp. Không ghi đè nghĩa là không cho phép. */
interface OrderState {
    String name();

    default OrderState accept()                { throw refuse("nhận"); }
    default OrderState handOver(String driver) { throw refuse("giao tài xế"); }
    default OrderState complete()              { throw refuse("hoàn tất"); }
    default OrderState cancel(Order order)     { throw refuse("hủy"); }

    private IllegalStateException refuse(String action) {
        return new IllegalStateException("đơn " + name() + " thì không thể " + action);
    }
}
// [/hop-dong]

// [trang-thai]
class New implements OrderState {
    public String name() { return "mới"; }
    public OrderState accept() { return new Cooking(); }
    public OrderState cancel(Order order) {
        order.refund(order.total());            // chưa nấu gì: trả đủ
        return new Cancelled();
    }
}

class Cooking implements OrderState {
    public String name() { return "đang nấu"; }
    public OrderState handOver(String driver) { return new Delivering(driver); }
    public OrderState cancel(Order order) {
        order.refund(order.total() / 2);        // quán đã tốn nguyên liệu
        return new Cancelled();
    }
}

/** Chỉ lúc đang giao mới có tài xế, nên tên tài xế nằm ở đây. */
class Delivering implements OrderState {
    private final String driver;
    Delivering(String driver) { this.driver = driver; }
    public String name() { return "đang giao (" + driver + ")"; }
    public OrderState complete() { return new Done(); }
}

class Done implements OrderState {
    public String name() { return "hoàn tất"; }
}

class Cancelled implements OrderState {
    public String name() { return "đã hủy"; }
}
// [/trang-thai]

// [don]
class Order {
    private final int total;
    private int refunded;
    private OrderState state = new New();       // luôn có đúng một trạng thái

    Order(int total) { this.total = total; }

    void accept()                { state = state.accept(); }
    void handOver(String driver) { state = state.handOver(driver); }
    void complete()              { state = state.complete(); }
    void cancel()                { state = state.cancel(this); }

    int total() { return total; }
    void refund(int amount) { refunded += amount; }
    String describe() {
        return state.name() + (refunded > 0 ? ", hoàn lại " + refunded + "đ" : "");
    }
}
// [/don]
