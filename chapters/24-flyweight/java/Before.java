import java.util.ArrayList;
import java.util.List;

// Món Tới, bản đầu tiên: ghim nào cũng giữ biểu tượng của riêng mình. Chạy: java Before.java
public class Before {
    // [ban-do]
    public static void main(String[] args) {
        show("Một quận", 50);
        show("Cả thành phố", 10_000);           // yêu cầu mới: thu nhỏ để thấy hết
    }

    static void show(String name, int count) {
        String[] kinds = {"Cơm", "Phở", "Bánh mì", "Chay"};
        Icon.made = 0;
        List<Pin> pins = new ArrayList<>();
        for (int i = 0; i < count; i++) pins.add(new Pin(i, i, kinds[i % 4]));

        long dots = 0;
        for (Pin p : pins) dots += p.icon.dots.length;
        System.out.println(name + ": " + pins.size() + " ghim, " + Icon.made
                + " biểu tượng, " + dots + " điểm màu trong bộ nhớ");
    }
    // [/ban-do]
}

// [ghim]
class Pin {
    final int x, y;
    final Icon icon;

    Pin(int x, int y, String kind) {
        this.x = x;
        this.y = y;
        this.icon = new Icon(kind);             // ghim nào cũng tự tạo biểu tượng
    }
}

class Icon {
    static int made = 0;
    final String kind;
    final int[] dots = new int[32 * 32];        // hình 32 x 32, mỗi điểm một màu

    Icon(String kind) {
        this.kind = kind;
        made++;
    }
}
// [/ghim]
