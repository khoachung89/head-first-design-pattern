// Món Tới, bản đầu tiên: mọi bước kiểm tra lồng trong một hàm. Chạy: java Before.java
import java.util.HashSet;
import java.util.Set;

public class Before {
    public static void main(String[] args) {
        // Lan có voucher GIAM20. Lần đầu nhập nhầm địa chỉ, lần sau sửa lại.
        show(new Order("D-23", 2, 12, "Thủ Đức", "GIAM20"));
        show(new Order("D-23", 2, 12, "Quận 3", "GIAM20"));
    }

    static void show(Order o) {
        System.out.println(o.code() + " giao tới " + o.area() + ": " + Intake.accept(o));
    }
}

record Order(String code, int items, int hour, String area, String voucher) {}

class Intake {
    static final Set<String> AREAS = Set.of("Quận 1", "Quận 3");
    static final Set<String> LIVE = new HashSet<>(Set.of("GIAM20"));   // voucher còn dùng được

    // [nhan]
    static String accept(Order o) {
        if (o.items() > 0) {
            if (o.hour() >= 7 && o.hour() < 22) {
                // remove trả về true khi voucher có trong tập
                if (o.voucher().isEmpty() || LIVE.remove(o.voucher())) {
                    if (AREAS.contains(o.area())) {
                        return "nhận đơn";
                    } else {
                        return "từ chối, ngoài vùng giao";
                    }
                } else {
                    return "từ chối, voucher " + o.voucher() + " không còn dùng được";
                }
            } else {
                return "từ chối, quán đã đóng cửa";
            }
        } else {
            return "từ chối, giỏ đang trống";
        }
    }
    // [/nhan]
}
