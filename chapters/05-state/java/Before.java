import java.util.ArrayList;
import java.util.List;

// Món Tới, bản đầu tiên: trạng thái đơn là mấy cái cờ. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        Order order = new Order(120_000);
        order.accept();
        order.handOver();
        show("Tài xế đang trên đường", order);

        order.cancel();                         // khách bấm hủy lúc món sắp tới
        show("Khách bấm hủy", order);

        order.complete();                       // tài xế không biết, vẫn giao
        show("Tài xế bấm hoàn tất", order);
    }

    static void show(String label, Order o) {
        List<String> on = new ArrayList<>();    // những cờ đang bật
        if (o.cooking) on.add("đang nấu");
        if (o.delivering) on.add("đang giao");
        if (o.done) on.add("hoàn tất");
        if (o.cancelled) on.add("đã hủy");
        System.out.println(label + ": " + on + ", hoàn tiền " + o.refunded + "đ");
    }
}

// [co]
class Order {
    final int total;
    boolean cooking, delivering, done, cancelled;
    int refunded;

    Order(int total) { this.total = total; }

    void accept()   { cooking = true; }
    void handOver() { cooking = false; delivering = true; }     // thêm sau
    void complete() { delivering = false; done = true; }        // thêm sau

    void cancel() {
        // Viết từ hồi đơn chỉ có hai kiểu: đang nấu và chưa nấu.
        refunded = cooking ? total / 2 : total;
        cancelled = true;
    }
}
// [/co]
