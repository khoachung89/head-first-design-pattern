import java.util.List;

// Món Tới, bản đầu tiên: mỗi cấp khu vực một vòng lặp. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        District q1 = new District("Quận 1",
            List.of(new Shop("Cơm tấm Dì Sáu", 4_000_000), new Shop("Phở Cô Hạnh", 2_500_000)),
            List.of(new Market("Chợ đêm", List.of(
                new Shop("Chè Bà Tư", 1_500_000), new Shop("Bánh tráng Chị Năm", 2_500_000)))));
        District q3 = new District("Quận 3",
            List.of(new Shop("Bún chả Anh Ba", 3_000_000)), List.of());

        List<District> city = List.of(q1, q3);
        System.out.println("Đầu trang, doanh thu TP.HCM: " + Header.total(city) + "đ");
        Table.print(city);
    }
}

record Shop(String name, long revenue) {}
record Market(String name, List<Shop> shops) {}
record District(String name, List<Shop> shops, List<Market> markets) {}     // chợ: mới thêm

// [bang]
class Table {
    static void print(List<District> city) {
        long all = 0;
        for (District d : city) {
            long sum = 0;
            for (Shop s : d.shops()) sum += s.revenue();
            for (Market m : d.markets())                    // thêm tuần trước
                for (Shop s : m.shops()) sum += s.revenue();
            System.out.println("  " + d.name() + ": " + sum + "đ");
            all += sum;
        }
        System.out.println("Cuối bảng, cộng các quận: " + all + "đ");
    }
}
// [/bang]

// [dau-trang]
class Header {
    static long total(List<District> city) {
        long sum = 0;
        for (District d : city)
            for (Shop s : d.shops()) sum += s.revenue();    // không biết có chợ
        return sum;
    }
}
// [/dau-trang]
