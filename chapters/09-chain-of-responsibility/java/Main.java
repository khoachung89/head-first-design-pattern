// Món Tới: kiểm tra đơn bằng một chuỗi bước. Chạy: java Main.java
import java.util.HashSet;
import java.util.Set;

public class Main {
    // [dung]
    public static void main(String[] args) {
        Set<String> live = new HashSet<>(Set.of("GIAM20"));     // voucher còn dùng được

        Step delivery = Step.chain(new Log(), new NotEmpty(), new RestaurantOpen(7, 22),
                new InArea(Set.of("Quận 1", "Quận 3")), new UseVoucher(live));
        delivery.handle(new Order("D-21", 0, 12, "Quận 1", ""));
        delivery.handle(new Order("D-22", 2, 23, "Quận 1", ""));
        delivery.handle(new Order("D-23", 2, 12, "Thủ Đức", "GIAM20"));
        delivery.handle(new Order("D-23", 2, 12, "Quận 3", "GIAM20"));   // sửa địa chỉ
        delivery.handle(new Order("D-24", 2, 12, "Quận 1", "TET"));

        // Khách tự tới lấy: cùng các bước, chỉ bỏ vùng giao.
        Step pickup = Step.chain(new Log(), new NotEmpty(), new RestaurantOpen(7, 22),
                new UseVoucher(live));
        pickup.handle(new Order("D-25", 1, 12, "Thủ Đức", ""));
    }
    // [/dung]
}

record Order(String code, int items, int hour, String area, String voucher) {}

record Reply(boolean ok, String text) {
    static final Reply ACCEPTED = new Reply(true, "nhận đơn");
    static Reply no(String why) { return new Reply(false, "từ chối, " + why); }
}

// [hop-dong]
abstract class Step {
    private Step next;

    /** Trả lời luôn, hoặc gọi pass để bước sau trả lời. */
    abstract Reply handle(Order order);

    protected final Reply pass(Order order) {
        return next == null ? Reply.ACCEPTED : next.handle(order);   // hết chuỗi: nhận đơn
    }

    /** Nối các bước theo đúng thứ tự viết ra, trả về bước đầu. */
    static Step chain(Step... steps) {
        for (int i = 0; i < steps.length - 1; i++) steps[i].next = steps[i + 1];
        return steps[0];
    }
}
// [/hop-dong]

// [kiem-tra]
class NotEmpty extends Step {
    Reply handle(Order o) {
        if (o.items() == 0) return Reply.no("giỏ đang trống");
        return pass(o);
    }
}

class RestaurantOpen extends Step {
    private final int from, to;
    RestaurantOpen(int from, int to) { this.from = from; this.to = to; }

    Reply handle(Order o) {
        if (o.hour() < from || o.hour() >= to) return Reply.no("quán đã đóng cửa");
        return pass(o);
    }
}

class InArea extends Step {
    private final Set<String> areas;
    InArea(Set<String> areas) { this.areas = areas; }

    Reply handle(Order o) {
        if (!areas.contains(o.area())) return Reply.no("ngoài vùng giao");
        return pass(o);
    }
}
// [/kiem-tra]

// [truoc-sau]
class UseVoucher extends Step {
    private final Set<String> live;
    UseVoucher(Set<String> live) { this.live = live; }

    Reply handle(Order o) {
        if (o.voucher().isEmpty()) return pass(o);
        if (!live.contains(o.voucher()))
            return Reply.no("voucher " + o.voucher() + " không còn dùng được");
        Reply reply = pass(o);
        if (reply.ok()) live.remove(o.voucher());       // chỉ trừ khi đơn thật sự được nhận
        return reply;
    }
}

/** Không chặn ai. Đứng đầu chuỗi nên thấy câu trả lời cuối cùng của mọi đơn. */
class Log extends Step {
    Reply handle(Order o) {
        Reply reply = pass(o);
        System.out.println(o.code() + ": " + reply.text());
        return reply;
    }
}
// [/truoc-sau]
