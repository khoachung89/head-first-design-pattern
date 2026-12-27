import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

// Món Tới: đọc đơn từ ba nguồn bằng một vòng lặp. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Order[] counter = { new Order("T1", 90_000), new Order("T2", 75_000) };
        Map<String, Order> app = new LinkedHashMap<>();
        app.put("A1", new Order("A1", 120_000));
        app.put("A2", new Order("A2", 60_000));
        Iterable<Order> partner = new PartnerOrders();

        report("Tại quầy", List.of(counter));
        report("Trên app", app.values());
        report("Đối tác", partner);

        System.out.println("Tìm đơn đầu tiên từ 200000đ của đối tác");
        System.out.println("Thấy " + firstFrom(200_000, partner).code());
    }

    /** Một vòng lặp cho mọi nguồn đơn. */
    static void report(String name, Iterable<Order> orders) {
        int count = 0, sum = 0;
        for (Order o : orders) {
            count++;
            sum += o.total();
        }
        System.out.println(name + ": " + count + " đơn, " + sum + "đ");
    }

    static Order firstFrom(int min, Iterable<Order> orders) {
        for (Order o : orders)
            if (o.total() >= min) return o;         // dừng ở đây, trang sau không bị tải
        throw new NoSuchElementException("không có đơn nào từ " + min + "đ");
    }
    // [/dung]
}

record Order(String code, int total) {}

/** next là số trang kế tiếp, bằng 0 nếu đây là trang cuối. */
record Page(List<Order> orders, int next) {}

/** Giả lập API của đối tác. In ra mỗi lần bị gọi để thấy lúc nào trang được tải. */
class PartnerApi {
    static Page fetch(int number) {
        System.out.println("  tải trang " + number);
        return switch (number) {
            case 1 -> new Page(List.of(new Order("D1", 80_000), new Order("D2", 95_000)), 2);
            case 2 -> new Page(List.of(new Order("D3", 210_000), new Order("D4", 55_000)), 3);
            default -> new Page(List.of(new Order("D5", 70_000)), 0);
        };
    }
}

// [tap]
/** Tập đơn của đối tác: mỗi lần được hỏi thì đưa ra một bộ duyệt mới, đứng ở đầu. */
class PartnerOrders implements Iterable<Order> {
    public Iterator<Order> iterator() { return new PartnerIterator(); }
}
// [/tap]

// [bo-duyet]
/** Bộ duyệt: nhớ đang đứng ở đâu, và chỉ tải trang mới khi trang cũ đã đọc hết. */
class PartnerIterator implements Iterator<Order> {
    private List<Order> orders = List.of();
    private int index = 0;                      // đơn sắp đưa ra
    private int nextPage = 1;                   // trang sẽ tải tiếp, 0 là hết

    public boolean hasNext() {
        while (index == orders.size() && nextPage != 0) {
            Page page = PartnerApi.fetch(nextPage);
            orders = page.orders();
            index = 0;
            nextPage = page.next();
        }
        return index < orders.size();
    }

    public Order next() {
        if (!hasNext()) throw new NoSuchElementException();
        return orders.get(index++);
    }
}
// [/bo-duyet]
