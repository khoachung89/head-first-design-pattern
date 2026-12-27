// Món Tới: chồng ưu đãi lên giá bằng Decorator. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Price menu = new MenuPrice(200_000);
        print(menu);

        // Cùng hai ưu đãi, khác thứ tự bọc. Lớp trong cùng được tính trước.
        print(new AmountOff(new PercentOff(menu, 10), 20_000));
        print(new PercentOff(new AmountOff(menu, 20_000), 10));

        // Hai phiếu là hai lớp bọc cùng loại, thêm phí dịch vụ ở ngoài cùng.
        Price price = menu;
        for (int voucher : new int[] {20_000, 10_000}) price = new AmountOff(price, voucher);
        print(new ServiceFee(price, 5_000));
    }
    // [/dung]

    static void print(Price p) {
        System.out.println(p.note() + ": " + p.amount() + "đ");
    }
}

// [hop-dong]
interface Price {
    int amount();       // số tiền phải trả
    String note();      // giải thích cho khách vì sao ra số đó
}
// [/hop-dong]

// [loi]
/** Giá gốc, nằm trong cùng. Không bọc ai cả. */
record MenuPrice(int amount) implements Price {
    public String note() { return "Giá món"; }
}
// [/loi]

// [lop-boc]
/** Giảm theo phần trăm của số tiền bên trong. */
record PercentOff(Price inner, int percent) implements Price {
    public int amount() { return inner.amount() * (100 - percent) / 100; }
    public String note() { return inner.note() + ", giảm " + percent + "%"; }
}

/** Trừ một số tiền cố định, không bao giờ xuống dưới 0. */
record AmountOff(Price inner, int off) implements Price {
    public int amount() { return Math.max(0, inner.amount() - off); }
    public String note() { return inner.note() + ", trừ " + off + "đ"; }
}

/** Cộng phí dịch vụ. */
record ServiceFee(Price inner, int fee) implements Price {
    public int amount() { return inner.amount() + fee; }
    public String note() { return inner.note() + ", phí dịch vụ " + fee + "đ"; }
}
// [/lop-boc]
