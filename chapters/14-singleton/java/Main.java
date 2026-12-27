import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

// Món Tới: bộ đếm số đơn và cấu hình, mỗi thứ một bản duy nhất. Chạy: java Main.java
public class Main {
    static final AtomicInteger countersMade = new AtomicInteger();
    static final AtomicInteger configReads = new AtomicInteger();

    public static void main(String[] args) throws InterruptedException {
        // [bon-luong]
        Set<Integer> numbers = ConcurrentHashMap.newKeySet();
        Thread[] places = new Thread[4];        // app, web, tổng đài, quầy
        for (int i = 0; i < places.length; i++) {
            places[i] = new Thread(() -> {
                AppConfig.get();
                for (int k = 0; k < 250; k++) numbers.add(OrderNumbers.get().next());
            });
            places[i].start();
        }
        for (Thread t : places) t.join();
        // [/bon-luong]

        System.out.println("Số bộ đếm đã tạo: " + countersMade);
        System.out.println("4 nơi nhận đơn lấy 1000 số, khác nhau: " + numbers.size());
        int openHour = AppConfig.get().openHour;
        System.out.println("Cấu hình đọc " + configReads + " lần, mở cửa lúc "
                + openHour + " giờ");

        // [truyen-vao]
        Checkout real = new Checkout(OrderNumbers.get());   // chỉ một nơi biết tới get()
        System.out.println("Đơn của khách: " + real.placeOrder());

        Checkout test = new Checkout(() -> 7);              // kiểm thử: đưa số giả vào
        System.out.println("Đơn trong bài kiểm thử: " + test.placeOrder());
        // [/truyen-vao]
    }
}

// [checkout]
interface NumberSource {
    int next();
}

class Checkout {
    private final NumberSource numbers;         // nhìn vào đây là biết lớp này cần gì
    Checkout(NumberSource numbers) { this.numbers = numbers; }
    String placeOrder() { return "số " + numbers.next(); }
}
// [/checkout]

// [holder]
class OrderNumbers implements NumberSource {
    private final AtomicInteger last = new AtomicInteger(1000);

    private OrderNumbers() { Main.countersMade.incrementAndGet(); }

    /** Java chỉ khởi tạo lớp này khi get() đụng tới nó, và chỉ một luồng được làm. */
    private static class Holder {
        static final OrderNumbers INSTANCE = new OrderNumbers();
    }

    static OrderNumbers get() { return Holder.INSTANCE; }

    /** Một đối tượng duy nhất vẫn bị nhiều luồng gọi cùng lúc, nên hàm này phải tự an toàn. */
    public int next() { return last.incrementAndGet(); }
}
// [/holder]

// [kiem-tra-hai-lan]
class AppConfig {
    private static volatile AppConfig instance;     // thiếu volatile là sai
    int openHour;                                   // không final, vì sau này còn nạp lại

    private AppConfig() {
        Main.configReads.incrementAndGet();
        openHour = 7;                               // thật ra thì đọc từ file
    }

    static AppConfig get() {
        AppConfig seen = instance;                  // lần xem thứ nhất, không khóa
        if (seen == null) {
            synchronized (AppConfig.class) {
                seen = instance;                    // lần xem thứ hai, đã giữ khóa
                if (seen == null) {
                    seen = new AppConfig();         // dựng xong hẳn
                    instance = seen;                // rồi mới cho luồng khác thấy
                }
            }
        }
        return seen;
    }
}
// [/kiem-tra-hai-lan]
