import java.util.List;

// Món Tới, bản đầu tiên: tính thuế bằng một chuỗi instanceof. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        List<Line> order = List.of(
            new Dish("Cơm tấm", 50_000),
            new Drink("Trà đào", 30_000),
            new Combo("Combo trưa",
                List.of(new Dish("Phở bò", 60_000), new Drink("Trà đá", 10_000))));

        int sum = 0;
        for (Line line : order) {
            int tax = Tax.of(line);
            System.out.println(line.name() + " " + line.price() + "đ: thuế " + tax + "đ");
            sum += tax;
        }
        System.out.println("Tổng thuế: " + sum + "đ");
    }
}

// [dong-don]
interface Line {
    String name();
    int price();
}

record Dish(String name, int price) implements Line {}
record Drink(String name, int price) implements Line {}

/** Mới thêm tháng này. */
record Combo(String name, List<Line> parts) implements Line {
    public int price() { return parts.stream().mapToInt(Line::price).sum(); }
}
// [/dong-don]

// [thue]
class Tax {
    static int of(Line line) {
        if (line instanceof Dish) return line.price() * 8 / 100;
        if (line instanceof Drink) return line.price() * 10 / 100;
        return 0;                       // "chắc không bao giờ tới đây"
    }
}
// [/thue]
