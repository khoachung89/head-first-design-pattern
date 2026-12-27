import java.util.ArrayList;
import java.util.List;

// Món Tới: đặt lại đơn cũ bằng Prototype. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Dish bun = new Dish("Bún bò", 55_000);
        Dish com = new Dish("Cơm gà", 45_000);
        Dish tra = new Dish("Trà đá", 5_000);
        Dish cam = new Dish("Nước cam", 20_000);

        Order old = new Order(101, "đã giao", List.of(
                new DishLine(bun, 2, "ít cay"),
                new ComboLine("Combo trưa", 65_000, List.of(com, tra))));
        System.out.println("Đơn cũ, trước: " + old);

        Order again = old.reorder(205);
        DishLine first = (DishLine) again.line(0);
        first.setQty(5);
        first.addNote("nhiều bún");
        ((ComboLine) again.line(1)).swap(1, cam);

        System.out.println("Đơn mới: " + again);
        System.out.println("Đơn cũ, sau: " + old);
        boolean shared = first.dish() == ((DishLine) old.line(0)).dish();
        System.out.println("Hai đơn dùng chung món trong thực đơn: " + (shared ? "có" : "không"));
    }
    // [/dung]
}

// [hop-dong]
/** Dòng nào cũng phải tự biết chép chính mình. */
interface Line {
    int total();
    Line copy();
}
// [/hop-dong]

/** Món trong thực đơn không bao giờ đổi, nên các đơn cứ dùng chung. */
record Dish(String name, int price) {}

// [dong]
class DishLine implements Line {
    private final Dish dish;
    private int qty;
    private final List<String> notes;

    DishLine(Dish dish, int qty, String... notes) {
        this.dish = dish;
        this.qty = qty;
        this.notes = new ArrayList<>(List.of(notes));
    }

    private DishLine(DishLine from) {           // constructor sao chép
        dish = from.dish;                       // không đổi được: dùng chung
        qty = from.qty;
        notes = new ArrayList<>(from.notes);    // đổi được: phải có bản riêng
    }

    public DishLine copy() { return new DishLine(this); }
    // [/dong]

    Dish dish() { return dish; }
    void setQty(int qty) { this.qty = qty; }
    void addNote(String note) { notes.add(note); }
    public int total() { return dish.price() * qty; }
    @Override public String toString() {
        return qty + " x " + dish.name() + " (" + String.join(", ", notes) + ")";
    }
}

class ComboLine implements Line {
    private final String name;
    private final int price;
    private final List<Dish> picks;             // khách đổi được món trong combo

    ComboLine(String name, int price, List<Dish> picks) {
        this.name = name;
        this.price = price;
        this.picks = new ArrayList<>(picks);
    }

    public ComboLine copy() { return new ComboLine(name, price, picks); }

    void swap(int i, Dish dish) { picks.set(i, dish); }
    public int total() { return price; }
    @Override public String toString() {
        return name + " (" + String.join(" + ", picks.stream().map(Dish::name).toList()) + ")";
    }
}

// [don]
class Order {
    private final int id;
    private final String status;
    private final List<Line> lines;

    Order(int id, String status, List<Line> lines) {
        this.id = id;
        this.status = status;
        this.lines = lines;
    }

    /** Chép các dòng, nhưng số đơn và trạng thái là chuyện của đơn mới. */
    Order reorder(int newId) {
        return new Order(newId, "mới", lines.stream().map(Line::copy).toList());
    }
    // [/don]

    Line line(int i) { return lines.get(i); }
    @Override public String toString() {
        int total = lines.stream().mapToInt(Line::total).sum();
        return "số " + id + ", " + status + ", "
                + String.join(", ", lines.stream().map(Line::toString).toList())
                + ", tổng " + total + "đ";
    }
}
