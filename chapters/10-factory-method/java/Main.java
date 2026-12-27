// Món Tới: gửi tin bằng Factory Method. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        String text = "Đơn D-31 còn khoảng 5 phút nữa tới. "
                + "Tài xế Nam sẽ chờ ở sảnh tòa B, bạn xuống nhận giúp nhé.";
        for (String choice : new String[] {"sms", "email", "app"}) {
            System.out.println("Khách chọn " + choice);
            notifierFor(choice).send(text);
        }
    }

    /** Đây là simple factory: một hàm gom việc chọn lớp vào một chỗ. */
    static Notifier notifierFor(String choice) {
        return switch (choice) {
            case "sms" -> new SmsNotifier();
            case "email" -> new EmailNotifier();
            case "app" -> new AppNotifier();
            default -> throw new IllegalArgumentException("Không có kênh " + choice);
        };
    }
    // [/dung]
}

// [kenh]
interface Channel {
    int limit();                                        // số ký tự tối đa của một tin
    boolean deliver(String text);                       // false khi gửi hỏng
}
// [/kenh]

// [luong]
abstract class Notifier {
    /** Factory method: lớp cha gọi, lớp con quyết định tạo kênh nào. */
    protected abstract Channel createChannel();

    final void send(String text) {
        for (int attempt = 1; attempt <= 2; attempt++) {
            Channel channel = createChannel();          // kênh hỏng thì bỏ, mỗi lần một kênh mới
            if (channel.deliver(shorten(text, channel.limit()))) return;
        }
        System.out.println("  Không gửi được, chuyển cho tổng đài");
    }

    private static String shorten(String text, int limit) {
        return text.length() <= limit ? text : text.substring(0, limit - 3) + "...";
    }
}
// [/luong]

// [lop-con]
class SmsNotifier extends Notifier {
    private int opened = 0;

    protected Channel createChannel() {
        return new SmsChannel("MONTOI", ++opened);      // nơi duy nhất biết cách mở kênh SMS
    }
}

class EmailNotifier extends Notifier {
    protected Channel createChannel() { return new EmailChannel("donhang@montoi.example"); }
}

class AppNotifier extends Notifier {
    protected Channel createChannel() { return new AppChannel(); }
}
// [/lop-con]

record SmsChannel(String sender, int line) implements Channel {
    public int limit() { return 70; }                   // một tin SMS có dấu dài tối đa 70 ký tự

    public boolean deliver(String text) {
        if (line == 1) {                                // giả lập: đường truyền đầu tiên bận
            System.out.println("  SMS đường 1: bận");
            return false;
        }
        System.out.println("  SMS từ " + sender + ": " + text);
        return true;
    }
}

record EmailChannel(String from) implements Channel {
    public int limit() { return 10_000; }

    public boolean deliver(String text) {
        System.out.println("  Email từ " + from + ": " + text);
        return true;
    }
}

record AppChannel() implements Channel {
    public int limit() { return 45; }                   // vừa một dòng trên màn hình khóa

    public boolean deliver(String text) {
        System.out.println("  Thông báo trên app: " + text);
        return true;
    }
}
