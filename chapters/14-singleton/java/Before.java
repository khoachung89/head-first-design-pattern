import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.atomic.AtomicInteger;

// Món Tới, bản đầu tiên: tạo bộ đếm ở lần gọi đầu, không khóa. Chạy: java Before.java
public class Before {
    static int fromApp, fromDesk;

    // [hai-luong]
    public static void main(String[] args) throws InterruptedException {
        Thread app = new Thread(() -> fromApp = OrderNumbers.get().next());
        Thread desk = new Thread(() -> fromDesk = OrderNumbers.get().next());
        app.start();
        desk.start();
        app.join();                             // chờ cả hai xong rồi mới in
        desk.join();
        System.out.println("Khách đặt qua app: đơn số " + fromApp);
        System.out.println("Khách gọi tổng đài: đơn số " + fromDesk);
        System.out.println("Số bộ đếm đã tạo: " + OrderNumbers.created);
    }
    // [/hai-luong]
}

// [bo-dem]
class OrderNumbers {
    static final AtomicInteger created = new AtomicInteger();
    private static OrderNumbers instance;
    private int last;

    private OrderNumbers() {                    // private: bên ngoài không new được
        created.incrementAndGet();
        last = Database.lastNumber();
    }

    static OrderNumbers get() {
        if (instance != null) return instance;  // đã có thì dùng lại
        OrderNumbers fresh = new OrderNumbers();
        instance = fresh;
        return fresh;
    }

    int next() { return ++last; }
}
// [/bo-dem]

// [cham]
/** Đọc cơ sở dữ liệu mất thời gian, đủ để luồng thứ hai chen vào. */
class Database {
    private static final CyclicBarrier bothInside = new CyclicBarrier(2);

    static int lastNumber() {
        try {
            bothInside.await();     // ép hai luồng gặp nhau ở đây, để lần chạy nào cũng thấy lỗi
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
        return 1000;
    }
}
// [/cham]
