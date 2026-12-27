import java.util.ArrayList;
import java.util.List;

// Món Tới: báo tin đổi trạng thái đơn bằng Observer. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Order order = new Order("DH01", 120_000);
        CustomerApp app = new CustomerApp();
        LoyaltyPoints points = new LoyaltyPoints();

        order.subscribe(app);
        // Bếp chỉ có một dòng nên viết lambda. Giữ lại thứ dùng để thôi nghe.
        Runnable kitchenLeaves = order.subscribe((o, status) ->
            System.out.println("  Màn hình bếp: " + status));
        order.subscribe(points);

        order.setStatus("đang nấu");
        order.setStatus("đang giao");

        System.out.println("Bếp xong việc, thôi nghe");
        kitchenLeaves.run();

        app.online = false;                     // điện thoại khách mất mạng
        order.setStatus("hoàn tất");
        System.out.println("Tổng điểm: " + points.total);
    }
    // [/dung]
}

// [hop-dong]
/** Ai muốn nghe tin thì có hàm này. Lời báo mang theo đơn và trạng thái mới. */
interface StatusListener {
    void onChange(Order order, String status);
}
// [/hop-dong]

// [don]
class Order {
    private final String code;
    private final int total;
    private String status = "mới";
    private final List<StatusListener> listeners = new ArrayList<>();

    Order(String code, int total) {
        this.code = code;
        this.total = total;
    }

    /** Trả về một việc: gọi nó thì thôi nghe. */
    Runnable subscribe(StatusListener listener) {
        listeners.add(listener);
        return () -> listeners.remove(listener);
    }

    void setStatus(String status) {
        if (status.equals(this.status)) return;             // không có gì mới thì im lặng
        this.status = status;
        System.out.println(code + ": " + status);
        for (StatusListener l : List.copyOf(listeners)) {   // có người thôi nghe giữa chừng
            try {
                l.onChange(this, status);
            } catch (RuntimeException e) {                  // một người hỏng, người khác vẫn nghe
                System.out.println("  Ghi lỗi: " + e.getMessage());
            }
        }
    }

    int total() { return total; }
}
// [/don]

// [nguoi-nghe]
class CustomerApp implements StatusListener {
    boolean online = true;

    public void onChange(Order order, String status) {
        if (!online) throw new IllegalStateException("app khách mất kết nối");
        System.out.println("  App khách: " + status);
    }
}

/** Mỗi 10.000đ được 1 điểm, chỉ cộng khi đơn hoàn tất. */
class LoyaltyPoints implements StatusListener {
    int total;

    public void onChange(Order order, String status) {
        if (!status.equals("hoàn tất")) return;
        int earned = order.total() / 10_000;    // cần thêm số tiền thì hỏi lại đơn
        total += earned;
        System.out.println("  Điểm thưởng: +" + earned);
    }
}
// [/nguoi-nghe]
