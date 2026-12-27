import java.util.List;

// Món Tới, bản đầu tiên: ai dùng cũng phải tự nhớ. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        System.out.println("Khách mở thực đơn, chỉ xem ảnh bún bò:");
        List<Photo> menu = List.of(
                new Photo("cơm tấm"), new Photo("bún bò"), new Photo("chè"));
        menu.get(1).show();

        System.out.println("Tài xế mở phần doanh thu:");
        new ReportScreen().open("tài xế");
        new ExportButton().click("tài xế");
    }
}

// [anh]
class Photo {
    private final String dish;

    Photo(String dish) {
        this.dish = dish;
        System.out.println("  tải ảnh " + dish);     // tạo ra là tải ngay
    }

    void show() { System.out.println("  hiện ảnh " + dish); }
}
// [/anh]

class RevenueTable {
    int of(int month) { return 84_000_000; }
}

// [doanh-thu]
class ReportScreen {
    void open(String role) {
        if (!role.equals("chủ quán")) {
            System.out.println("  màn hình báo cáo: không có quyền xem");
            return;
        }
        System.out.println("  màn hình báo cáo: " + new RevenueTable().of(5) + "đ");
    }
}

class ExportButton {
    void click(String role) {       // viết sau, quên hỏi quyền
        System.out.println("  nút xuất file: " + new RevenueTable().of(5) + "đ");
    }
}
// [/doanh-thu]
