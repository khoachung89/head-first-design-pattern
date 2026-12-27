// Món Tới, bản đầu tiên: nơi gửi tin tự tạo kênh. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        Notifier notifier = new Notifier();
        System.out.println("Đơn D-30:");
        notifier.send("sms", "Món còn khoảng 5 phút nữa tới.");
        System.out.println("Đơn D-31, đúng lúc đường truyền bận:");
        notifier.send("sms", "Món còn khoảng 5 phút nữa tới.");
    }
}

// [gui]
class Notifier {
    void send(String kind, String text) {
        Channel channel;
        if (kind.equals("sms")) channel = new SmsChannel("MONTOI");
        else channel = new EmailChannel("donhang@montoi.example");
        if (channel.deliver(text)) return;

        // Gửi hỏng thì mở kênh mới, thử thêm một lần. Thêm vào tuần trước.
        if (kind.equals("sms")) channel = new SmsChannel();
        else channel = new EmailChannel("donhang@montoi.example");
        channel.deliver(text);
    }
}
// [/gui]

interface Channel {
    boolean deliver(String text);
}

class SmsChannel implements Channel {
    private static int opened = 0;
    private final int line = ++opened;
    private final String sender;

    SmsChannel() { this("một đầu số lạ"); }             // không khai tên thì nhà mạng chọn số
    SmsChannel(String sender) { this.sender = sender; }

    public boolean deliver(String text) {
        if (line == 2) {                                // giả lập: đường truyền thứ hai bận
            System.out.println("  SMS đường " + line + ": bận");
            return false;
        }
        System.out.println("  SMS từ " + sender + ": " + text);
        return true;
    }
}

record EmailChannel(String from) implements Channel {
    public boolean deliver(String text) {
        System.out.println("  Email từ " + from + ": " + text);
        return true;
    }
}
