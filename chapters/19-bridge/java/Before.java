// Món Tới, bản đầu tiên: mỗi cặp loại tin và kênh là một lớp. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        String text = "quán hết món, mời đổi món";
        for (String channel : new String[] {"sms", "email", "app"}) {
            Notices.pick(true, channel).send(text);     // true: tin khẩn
        }
    }
}

// [chon]
class Notices {
    static Notice pick(boolean urgent, String channel) {
        if (channel.equals("sms")) return urgent ? new UrgentSmsNotice() : new SmsNotice();
        if (channel.equals("email")) return urgent ? new UrgentEmailNotice() : new EmailNotice();
        return new AppNotice();     // kênh mới thêm, chưa ai viết UrgentAppNotice
    }
}
// [/chon]

abstract class Notice {
    abstract void send(String text);
}

// [cac-lop]
class SmsNotice extends Notice {
    void send(String text) { System.out.println("SMS: " + text); }
}

class UrgentSmsNotice extends Notice {
    void send(String text) { System.out.println("SMS: KHẨN, " + text); }
}

class EmailNotice extends Notice {
    void send(String text) { System.out.println("Email: " + text); }
}

class UrgentEmailNotice extends Notice {
    void send(String text) { System.out.println("Email: KHẨN, " + text); }
}

class AppNotice extends Notice {
    void send(String text) { System.out.println("Ứng dụng: " + text); }
}
// [/cac-lop]
