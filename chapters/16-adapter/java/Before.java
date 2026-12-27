// Món Tới, bản đầu tiên: gọi thẳng thư viện của cổng thanh toán. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        SaoPayClient saoPay = new SaoPayClient();
        new Checkout(saoPay).pay("A1", 150_000);
        new CancelScreen(saoPay).cancel("A1", 150_000);
    }
}

// [thu-tien]
class Checkout {
    private final SaoPayClient saoPay;
    Checkout(SaoPayClient saoPay) { this.saoPay = saoPay; }

    void pay(String order, int amount) {
        // SaoPay nhận tiền dạng chữ, đã nhân 100. Mã 0 là thành công.
        int code = saoPay.createTxn(order, String.valueOf(amount * 100L));
        System.out.println(code == 0 ? "Đã thu tiền đơn " + order : "Chưa thu được");
    }
}
// [/thu-tien]

// [huy-don]
class CancelScreen {
    private final SaoPayClient saoPay;
    CancelScreen(SaoPayClient saoPay) { this.saoPay = saoPay; }

    void cancel(String order, int amount) {
        int code = saoPay.reverseTxn(order, String.valueOf(amount));    // quên nhân 100
        System.out.println(code == 0 ? "Đã hoàn tiền đơn " + order : "Chưa hoàn được");
    }
}
// [/huy-don]

/** Thư viện của SaoPay, giả lập. Món Tới không được sửa file này. */
class SaoPayClient {
    int createTxn(String ref, String amount) {
        System.out.println("  SaoPay: thu " + Long.parseLong(amount) / 100 + "đ");
        return 0;
    }

    int reverseTxn(String ref, String amount) {
        System.out.println("  SaoPay: trả lại " + Long.parseLong(amount) / 100 + "đ");
        return 0;
    }
}
