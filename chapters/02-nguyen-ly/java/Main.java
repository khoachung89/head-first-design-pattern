import java.util.ArrayList;
import java.util.List;

// Món Tới: các nguyên lý thiết kế qua những ví dụ nhỏ. Chạy: java Main.java
public class Main {
    public static void main(String[] args) {
        Dish pho = new Dish("Phở bò", 50_000)
                .with(new Option("thêm thịt", 20_000))
                .with(new Option("thêm trứng", 8_000));
        System.out.println(pho.label() + ": " + pho.price() + "đ");

        DailyReport report = new DailyReport(new MemoryStore(List.of(142_000, 78_000)));
        System.out.println("Doanh thu: " + report.revenue() + "đ");

        Order order = new Order(new Customer(new Address(4)));
        System.out.println("Hỏi xuyên qua ba lớp: " + Receipt.feeFar(order) + "đ");
        System.out.println("Hỏi thẳng đơn hàng: " + Receipt.feeNear(order) + "đ");

        new Screen(() -> System.out.println("Đã bấm nút Đặt hàng")).userTaps();
    }
}

// [ghep]
record Option(String name, int price) {}

class Dish {
    private final String name;
    private final int base;
    private final List<Option> options = new ArrayList<>();

    Dish(String name, int base) { this.name = name; this.base = base; }

    Dish with(Option option) { options.add(option); return this; }

    int price() { return base + options.stream().mapToInt(Option::price).sum(); }
// [/ghep]
    String label() {
        return name + options.stream().map(o -> ", " + o.name()).reduce("", String::concat);
    }
}

// [hop-dong]
interface OrderStore {
    List<Integer> totalsToday();
}

class DailyReport {
    private final OrderStore store;             // không biết dữ liệu nằm ở đâu

    DailyReport(OrderStore store) { this.store = store; }

    int revenue() {
        return store.totalsToday().stream().mapToInt(Integer::intValue).sum();
    }
}

/** Dùng khi kiểm thử. Bản chạy thật là một lớp khác, đọc từ cơ sở dữ liệu. */
record MemoryStore(List<Integer> totalsToday) implements OrderStore {}
// [/hop-dong]

record Address(int km) {}
record Customer(Address address) {}

class Order {
    private final Customer customer;
    Order(Customer customer) { this.customer = customer; }
    Customer customer() { return customer; }
    int deliveryFee() { return 5_000 * distance(); }
    private int distance() { return customer.address().km(); }
}

class Receipt {
    // [xa]
    static int feeFar(Order order) {
        return 5_000 * order.customer().address().km();     // biết cả ba lớp bên trong
    }
    // [/xa]

    // [gan]
    static int feeNear(Order order) {
        return order.deliveryFee();                         // chỉ biết đơn hàng
    }
    // [/gan]
}

// [goi-lai]
class Screen {
    private final Runnable onOrder;
    Screen(Runnable onOrder) { this.onOrder = onOrder; }

    void userTaps() { onOrder.run(); }          // màn hình gọi code của bạn, đúng lúc
}
// [/goi-lai]
