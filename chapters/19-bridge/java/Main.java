import java.util.List;

// Món Tới: loại tin và kênh gửi nối nhau bằng Bridge. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        List<Channel> channels = List.of(new Sms(), new Email(), new App());

        System.out.println("Tin thường qua ba kênh");
        for (Channel c : channels) new PlainNotice(c).send("tài xế đang tới");

        System.out.println("Tin khẩn qua ba kênh");
        for (Channel c : channels) new UrgentNotice(c).send("quán hết món");
    }
    // [/dung]
}

// [kenh]
/** Phía kênh: chỉ biết đưa một dòng chữ đi, và báo lại đã tới hay chưa. */
interface Channel {
    boolean deliver(String line);
}

class Sms implements Channel {
    public boolean deliver(String line) {
        System.out.println("  SMS: " + line);
        return true;
    }
}

class Email implements Channel {
    public boolean deliver(String line) {
        System.out.println("  Email: " + line);
        return true;
    }
}

/** Giả lập máy khách hay ngủ: ba lần gửi mới tới một lần. */
class App implements Channel {
    private int count = 0;

    public boolean deliver(String line) {
        boolean arrived = ++count % 3 == 0;
        System.out.println("  Ứng dụng: " + line + (arrived ? "" : " (chưa tới)"));
        return arrived;
    }
}
// [/kenh]

// [tin]
/** Phía loại tin: quyết định nói gì và gửi thế nào. Giữ một kênh, không biết kênh nào. */
abstract class Notice {
    protected final Channel channel;
    Notice(Channel channel) { this.channel = channel; }
    abstract void send(String text);
}

/** Gửi một lần, trượt thì thôi. */
class PlainNotice extends Notice {
    PlainNotice(Channel channel) { super(channel); }
    void send(String text) { channel.deliver(text); }
}

/** Ghi chữ KHẨN, và gửi lại tới khi khách nhận được, tối đa ba lần. */
class UrgentNotice extends Notice {
    UrgentNotice(Channel channel) { super(channel); }
    void send(String text) {
        for (int i = 0; i < 3; i++) {
            if (channel.deliver("KHẨN, " + text)) return;
        }
    }
}
// [/tin]
