// Món Tới: tính phí giao bằng Strategy. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Order order = new Order(120_000, 4, new ByDistance());
        print("Theo quãng đường", order);

        order.setFee(new FlatFee(15_000));      // khu mới mở: đồng giá
        print("Đồng giá", order);

        order.setFee(new MemberFee());          // khách là hội viên
        print("Hội viên", order);

        order.setFee(o -> 8_000 * o.km());      // trời mưa: chỉ một dòng thì viết lambda
        print("Trời mưa", order);
    }
    // [/dung]

    static void print(String name, Order o) {
        System.out.println(name + ": phí " + o.fee() + "đ, khách trả " + o.toPay() + "đ");
    }
}

// [hop-dong]
interface ShippingFee {
    int of(Order order);
}
// [/hop-dong]

// [cach-tinh]
/** 12.000đ cho 2 km đầu, mỗi km sau đó thêm 5.000đ. */
class ByDistance implements ShippingFee {
    public int of(Order order) {
        return 12_000 + 5_000 * Math.max(0, order.km() - 2);
    }
}

/** Một giá cho mọi quãng đường. */
class FlatFee implements ShippingFee {
    private final int amount;
    FlatFee(int amount) { this.amount = amount; }
    public int of(Order order) { return amount; }
}

/** Miễn phí khi đơn từ 100.000đ, còn lại 10.000đ. */
class MemberFee implements ShippingFee {
    public int of(Order order) {
        return order.total() >= 100_000 ? 0 : 10_000;
    }
}
// [/cach-tinh]

// [don]
class Order {
    private final int total, km;
    private ShippingFee fee;                    // đơn chỉ biết hợp đồng

    Order(int total, int km, ShippingFee fee) {
        this.total = total;
        this.km = km;
        this.fee = fee;
    }

    void setFee(ShippingFee fee) { this.fee = fee; }

    int total() { return total; }
    int km() { return km; }
    int fee() { return fee.of(this); }          // giao việc tính cho đối tượng kia
    int toPay() { return total + fee(); }
}
// [/don]
