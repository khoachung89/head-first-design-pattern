import java.util.*;
import java.util.stream.Collectors;

// Món Tới: sửa đơn có hoàn tác và làm lại bằng Command. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Order order = new Order();
        History history = new History();

        history.run(new AddDish(order, "Phở", 2));
        history.run(new AddDish(order, "Trà đá", 3));
        history.run(new SetQuantity(order, "Trà đá", 5));
        System.out.println("Sau 3 lần sửa: " + order);

        history.undo();
        System.out.println("Hoàn tác: " + order);
        history.undo();
        System.out.println("Hoàn tác: " + order);
        history.redo();
        System.out.println("Làm lại: " + order);

        history.run(new Macro("Suất gia đình", List.of(     // một nút, ba việc
            new AddDish(order, "Cơm gà", 4),
            new AddDish(order, "Canh chua", 1),
            new SetNote(order, "thêm 4 chén"))));
        System.out.println("Suất gia đình: " + order);
        history.undo();
        System.out.println("Hoàn tác: " + order);
        System.out.println("Nhật ký: " + history);
    }
    // [/dung]
}

// [hop-dong]
interface Command {
    void run();
    void undo();
    String name();
}
// [/hop-dong]

// [menh-lenh]
/** Mỗi mệnh lệnh tự nhớ điều nó cần để quay lại. */
class AddDish implements Command {
    private final Order order;
    private final String dish;
    private final int qty;

    AddDish(Order order, String dish, int qty) {
        this.order = order;
        this.dish = dish;
        this.qty = qty;
    }
    public void run()    { order.set(dish, order.quantity(dish) + qty); }
    public void undo()   { order.set(dish, order.quantity(dish) - qty); }
    public String name() { return "thêm " + qty + " " + dish; }
}

class SetQuantity implements Command {
    private final Order order;
    private final String dish;
    private final int qty;
    private int old;                            // chỉ biết được lúc chạy

    SetQuantity(Order order, String dish, int qty) {
        this.order = order;
        this.dish = dish;
        this.qty = qty;
    }
    public void run()    { old = order.quantity(dish); order.set(dish, qty); }
    public void undo()   { order.set(dish, old); }
    public String name() { return "đổi " + dish + " thành " + qty; }
}
// [/menh-lenh]

class SetNote implements Command {
    private final Order order;
    private final String note;
    private String old;

    SetNote(Order order, String note) { this.order = order; this.note = note; }
    public void run()    { old = order.note; order.note = note; }
    public void undo()   { order.note = old; }
    public String name() { return "ghi chú: " + note; }
}

// [gop]
/** Nhiều mệnh lệnh gộp thành một, nên hoàn tác một lần là hết. */
record Macro(String name, List<Command> steps) implements Command {
    public void run()  { steps.forEach(Command::run); }
    public void undo() { steps.reversed().forEach(Command::undo); }     // lùi từ việc cuối
}
// [/gop]

// [lich-su]
/** Nơi bấm nút. Nó không biết mệnh lệnh nào làm việc gì. */
class History {
    private final Deque<Command> done = new ArrayDeque<>(), undone = new ArrayDeque<>();

    void run(Command c) {
        c.run();
        done.addLast(c);
        undone.clear();                         // đã rẽ sang hướng khác, hết đường làm lại
    }
    void undo() {
        if (done.isEmpty()) return;
        Command c = done.removeLast();
        c.undo();
        undone.addLast(c);
    }
    void redo() {
        if (undone.isEmpty()) return;
        Command c = undone.removeLast();
        c.run();
        done.addLast(c);
    }
    @Override public String toString() {
        return done.stream().map(Command::name).collect(Collectors.joining(" | "));
    }
}
// [/lich-su]

/** Nơi làm thật: đơn hàng không biết gì về mệnh lệnh hay lịch sử. */
class Order {
    private final Map<String, Integer> dishes = new LinkedHashMap<>();
    String note = "";

    int quantity(String dish) { return dishes.getOrDefault(dish, 0); }
    void set(String dish, int qty) { dishes.put(dish, qty); }   // số 0 là không có món

    @Override public String toString() {
        String list = dishes.entrySet().stream().filter(e -> e.getValue() > 0)
            .map(e -> e.getKey() + " " + e.getValue()).collect(Collectors.joining(", "));
        return note.isEmpty() ? list : list + " (" + note + ")";
    }
}
