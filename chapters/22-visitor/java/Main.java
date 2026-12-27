import java.util.List;
import java.util.stream.Collectors;

// Món Tới: tính thuế và in nhãn bếp bằng Visitor. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        List<Line> order = List.of(
            new Dish("Cơm tấm", 50_000),
            new Drink("Trà đào", 30_000),
            new Combo("Combo trưa",
                List.of(new Dish("Phở bò", 60_000), new Drink("Trà đá", 10_000))));

        Tax tax = new Tax();
        KitchenLabel label = new KitchenLabel();
        int sum = 0, portions = 0;
        for (Line line : order) {
            int t = line.accept(tax);
            System.out.println(line.name() + ": thuế " + t + "đ, nhãn: " + line.accept(label));
            sum += t;
            portions += Portions.of(line);
        }
        System.out.println("Tổng thuế: " + sum + "đ");
        System.out.println("Số phần phải làm: " + portions);
    }
    // [/dung]
}

// [hop-dong]
/** Một việc làm trên các dòng đơn. Mỗi loại dòng có một hàm riêng. */
interface Visitor<R> {
    R visitDish(Dish dish);
    R visitDrink(Drink drink);
    R visitCombo(Combo combo);
}
// [/hop-dong]

// [dong-don]
sealed interface Line permits Dish, Drink, Combo {
    String name();
    <R> R accept(Visitor<R> v);             // mở cửa cho khách, chỉ một lần này
}

record Dish(String name, int price) implements Line {
    public <R> R accept(Visitor<R> v) { return v.visitDish(this); }
}

record Drink(String name, int price) implements Line {
    public <R> R accept(Visitor<R> v) { return v.visitDrink(this); }
}

record Combo(String name, List<Line> parts) implements Line {
    public <R> R accept(Visitor<R> v) { return v.visitCombo(this); }
}
// [/dong-don]

// [viec]
/** Món ăn 8%, đồ uống 10%, combo tính theo từng phần bên trong. */
class Tax implements Visitor<Integer> {
    public Integer visitDish(Dish d) { return d.price() * 8 / 100; }
    public Integer visitDrink(Drink d) { return d.price() * 10 / 100; }
    public Integer visitCombo(Combo c) {
        int sum = 0;
        for (Line part : c.parts()) sum += part.accept(this);
        return sum;
    }
}

/** Nhãn dán lên món: ai phải làm gì. */
class KitchenLabel implements Visitor<String> {
    public String visitDish(Dish d) { return "bếp nấu " + d.name(); }
    public String visitDrink(Drink d) { return "quầy pha " + d.name(); }
    public String visitCombo(Combo c) {
        return c.parts().stream().map(p -> p.accept(this)).collect(Collectors.joining(" + "));
    }
}
// [/viec]

// [khop-mau]
/** Việc thứ ba viết theo lối mới: Line là sealed nên switch không cần default. */
class Portions {
    static int of(Line line) {
        return switch (line) {
            case Dish d -> 1;
            case Drink d -> 1;
            case Combo c -> c.parts().stream().mapToInt(Portions::of).sum();
        };
    }
}
// [/khop-mau]
