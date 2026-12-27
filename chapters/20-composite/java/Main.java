import java.util.ArrayList;
import java.util.List;

// Món Tới: doanh thu theo khu vực bằng Composite. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Group market = new Group("Chợ đêm")
            .add(new Shop("Chè Bà Tư", 1_500_000))
            .add(new Shop("Bánh tráng Chị Năm", 2_500_000));
        Group q1 = new Group("Quận 1")
            .add(new Shop("Cơm tấm Dì Sáu", 4_000_000))
            .add(new Shop("Phở Cô Hạnh", 2_500_000))
            .add(market);                               // nhóm nằm trong nhóm
        Shop bunCha = new Shop("Bún chả Anh Ba", 3_000_000);
        Group city = new Group("TP.HCM").add(q1).add(new Group("Quận 3").add(bunCha));

        city.print("");

        report(bunCha);                                 // một quán
        report(market);                                 // một khu chợ
        report(new Group("Cả nước")                     // thêm hẳn một cấp ở trên
            .add(city)
            .add(new Group("Đà Nẵng").add(new Shop("Mì Quảng Cô Ba", 2_000_000))));
    }

    /** Nhận quán hay nhóm đều được, vì chỉ dùng hợp đồng chung. */
    static void report(Area a) {
        System.out.println("Báo cáo " + a.name() + ": " + a.revenue() + "đ, "
            + a.shopCount() + " quán");
    }
    // [/dung]
}

// [hop-dong]
interface Area {
    String name();
    long revenue();
    int shopCount();
    void print(String indent);
}
// [/hop-dong]

// [la]
/** Lá: không chứa ai, tự trả lời bằng số liệu của mình. */
record Shop(String name, long revenue) implements Area {
    public int shopCount() { return 1; }

    public void print(String indent) {
        System.out.println(indent + name + ": " + revenue + "đ");
    }
}
// [/la]

// [nhom]
/** Nhóm: chứa quán hoặc nhóm khác, và không cần biết là loại nào. */
class Group implements Area {
    private final String name;
    private final List<Area> children = new ArrayList<>();

    Group(String name) { this.name = name; }

    Group add(Area child) {
        children.add(child);
        return this;
    }

    public String name() { return name; }

    public long revenue() {
        long sum = 0;
        for (Area child : children) sum += child.revenue();     // hỏi lại đúng câu đó
        return sum;
    }

    public int shopCount() {
        int count = 0;
        for (Area child : children) count += child.shopCount();
        return count;
    }

    public void print(String indent) {
        System.out.println(indent + name + ": " + revenue() + "đ");
        for (Area child : children) child.print(indent + "  ");
    }
}
// [/nhom]
