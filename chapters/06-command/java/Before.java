import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

// Món Tới, bản đầu tiên: chỉ nhớ việc gần nhất để hoàn tác. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        Editor editor = new Editor();
        editor.add("Phở", 2);
        editor.add("Trà đá", 3);
        editor.add("Trà đá", 2);                // khách gọi thêm
        show("Đơn đang có", editor);

        editor.undo();
        show("Hoàn tác lần 1", editor);
        editor.undo();
        show("Hoàn tác lần 2", editor);
    }

    static void show(String label, Editor e) {
        System.out.println(label + ": " + e.dishes.entrySet().stream()
            .map(d -> d.getKey() + " " + d.getValue()).collect(Collectors.joining(", ")));
    }
}

// [sua-don]
class Editor {
    final Map<String, Integer> dishes = new LinkedHashMap<>();
    private String lastAction = "", lastDish;   // chỉ nhớ một việc
    private int lastQty;

    void add(String dish, int qty) {
        lastAction = "them"; lastDish = dish; lastQty = qty;
        dishes.merge(dish, qty, Integer::sum);
    }

    void setQuantity(String dish, int qty) {
        lastAction = "doi"; lastDish = dish; lastQty = dishes.getOrDefault(dish, 0);
        dishes.put(dish, qty);
    }

    void undo() {
        if (lastAction.equals("them")) dishes.merge(lastDish, -lastQty, Integer::sum);
        if (lastAction.equals("doi")) dishes.put(lastDish, lastQty);
    }
}
// [/sua-don]
