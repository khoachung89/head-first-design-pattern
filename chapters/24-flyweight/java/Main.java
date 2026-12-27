import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Món Tới: mười nghìn ghim, bốn biểu tượng dùng chung. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        String[] kinds = {"Cơm", "Phở", "Bánh mì", "Chay"};
        IconShelf shelf = new IconShelf();

        List<Pin> pins = new ArrayList<>();
        for (int i = 0; i < 10_000; i++) {
            pins.add(new Pin("Quán " + i, i, 2 * i, shelf.get(kinds[i % 4])));
        }

        System.out.println("Số ghim: " + pins.size());
        System.out.println("Số biểu tượng: " + shelf.size());
        System.out.println("Điểm màu trong bộ nhớ: " + shelf.dots());

        System.out.println(pins.get(1).draw(false));
        System.out.println(pins.get(5).draw(true));     // khách đang chạm vào ghim này
        System.out.println(pins.get(9).draw(false));
        boolean shared = pins.get(1).icon() == pins.get(5).icon();
        System.out.println("Ghim 1 và ghim 5 chung biểu tượng: " + (shared ? "có" : "không"));
    }
    // [/dung]
}

// [bieu-tuong]
/** Phần dùng chung. Hàng nghìn ghim cùng cầm nó, nên không có hàm nào sửa được nó. */
final class Icon {
    private final String kind;
    private final int[] dots = new int[32 * 32];

    Icon(String kind) { this.kind = kind; }     // thật ra thì tải hình ở đây

    int size() { return dots.length; }

    /** Vị trí và viền là chuyện của từng ghim, nên đưa vào lúc vẽ, không cất ở đây. */
    String drawAt(int x, int y, boolean selected) {
        String border = selected ? ", viền đậm" : "";
        return "biểu tượng " + kind + " tại (" + x + ", " + y + ")" + border;
    }
}
// [/bieu-tuong]

// [ke]
/** Nơi duy nhất tạo biểu tượng. Loại nào có rồi thì đưa lại cái cũ. */
class IconShelf {
    private final Map<String, Icon> icons = new HashMap<>();

    Icon get(String kind) { return icons.computeIfAbsent(kind, Icon::new); }

    int size() { return icons.size(); }
    int dots() { return icons.values().stream().mapToInt(Icon::size).sum(); }
}
// [/ke]

// [ghim]
/** Phần riêng: tên, vị trí. Biểu tượng chỉ là một địa chỉ trỏ tới phần chung. */
record Pin(String name, int x, int y, Icon icon) {
    String draw(boolean selected) { return name + ": " + icon.drawAt(x, y, selected); }
}
// [/ghim]
