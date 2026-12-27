import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Món Tới: ba kiểu Proxy cho ảnh món và doanh thu. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        System.out.println("Khách mở thực đơn ba món");
        List<Photo> menu = List.of(
                new LazyPhoto("cơm tấm"), new LazyPhoto("bún bò"), new LazyPhoto("chè"));
        System.out.println("Khách bấm vào bún bò, hai lần");
        menu.get(1).show();
        menu.get(1).show();

        Revenue shared = new CachedRevenue(new RevenueTable());     // cả hai người dùng chung
        print("chủ quán", new GuardedRevenue(shared, "chủ quán"));
        print("chủ quán", new GuardedRevenue(shared, "chủ quán"));
        print("tài xế", new GuardedRevenue(shared, "tài xế"));
    }
    // [/dung]

    static void print(String who, Revenue revenue) {
        try {
            System.out.println(who + " xem tháng 5: " + revenue.of(5) + "đ");
        } catch (SecurityException e) {
            System.out.println(who + " xem tháng 5: " + e.getMessage());
        }
    }
}

// [anh]
interface Photo {
    void show();
}

/** Ảnh thật. Tạo ra là phải tải, nên tốn. */
class RealPhoto implements Photo {
    private final String dish;

    RealPhoto(String dish) {
        this.dish = dish;
        System.out.println("  tải ảnh " + dish);
    }

    public void show() { System.out.println("  hiện ảnh " + dish); }
}

/** Đứng thay ảnh thật, tới lúc có người xem mới tải. */
class LazyPhoto implements Photo {
    private final String dish;
    private Photo real;

    LazyPhoto(String dish) { this.dish = dish; }

    public void show() {
        if (real == null) real = new RealPhoto(dish);
        real.show();
    }
}
// [/anh]

// [doanh-thu]
interface Revenue {
    int of(int month);
}

/** Đối tượng thật: cộng sổ mỗi lần được hỏi. */
class RevenueTable implements Revenue {
    public int of(int month) {
        System.out.println("  cộng sổ tháng " + month);
        return 84_000_000;
    }
}
// [/doanh-thu]

// [dai-dien]
/** Đã hỏi tháng nào thì nhớ tháng đó. */
class CachedRevenue implements Revenue {
    private final Revenue real;
    private final Map<Integer, Integer> known = new HashMap<>();

    CachedRevenue(Revenue real) { this.real = real; }

    public int of(int month) { return known.computeIfAbsent(month, real::of); }
}

/** Canh cửa: không phải chủ quán thì dừng ở đây. */
class GuardedRevenue implements Revenue {
    private final Revenue real;
    private final String role;

    GuardedRevenue(Revenue real, String role) {
        this.real = real;
        this.role = role;
    }

    public int of(int month) {
        if (!role.equals("chủ quán")) throw new SecurityException("không có quyền");
        return real.of(month);
    }
}
// [/dai-dien]
