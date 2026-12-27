// Món Tới, bản đầu tiên: mọi thứ của đơn đi qua constructor. Chạy: java Before.java
public class Before {
    // [goi]
    public static void main(String[] args) {
        // Khách dặn "Ít hành" và nhập mã GIAM20. Người viết nhớ nhầm thứ tự hai ô chữ.
        Order order = new Order("12 Lê Lợi", 120_000, "GIAM20", "Ít hành", null, true, null);
        order.print();
    }
    // [/goi]
}

// [don]
class Order {
    final String address, voucher, note, time, giftTo;
    final int total;
    final boolean utensils;

    Order(String address, int total) {
        this(address, total, null, null, null, false, null);
    }

    Order(String address, int total, String voucher) {
        this(address, total, null, voucher, null, false, null);
    }

    Order(String address, int total, String note, String voucher,
          String time, boolean utensils, String giftTo) {
        this.address = address;
        this.total = total;
        this.note = note;
        this.voucher = voucher;
        this.time = time;
        this.utensils = utensils;
        this.giftTo = giftTo;
    }
    // [/don]

    void print() {
        System.out.println("Bếp đọc ghi chú: " + note);
        System.out.println("Mã giảm giá: " + voucher);
        // Mã lạ thì không giảm. Chẳng dòng nào báo lỗi.
        int off = "GIAM20".equals(voucher) ? 20_000 : 0;
        System.out.println("Khách trả: " + (total - off) + "đ");
    }
}
