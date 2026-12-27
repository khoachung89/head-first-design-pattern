// Món Tới, bản đầu tiên: gọi thẳng thư viện của cổng thanh toán. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        ViDuPayClient viDuPay = new ViDuPayClient();
        new Checkout(viDuPay).pay("A1", 150_000);
        new CancelScreen(viDuPay).cancel("A1", 150_000);
    }
}

// [thu-tien]
class Checkout {
    private final ViDuPayClient viDuPay;
    Checkout(ViDuPayClient viDuPay) { this.viDuPay = viDuPay; }

    void pay(String order, int amount) {
        // ViDuPay nhận tiền dạng chữ, đã nhân 100. Mã 0 là thành công.
        int code = viDuPay.createTxn(order, String.valueOf(amount * 100L));
        System.out.println(code == 0 ? "Đã thu tiền đơn " + order : "Chưa thu được");
    }
}
// [/thu-tien]

// [huy-don]
class CancelScreen {
    private final ViDuPayClient viDuPay;
    CancelScreen(ViDuPayClient viDuPay) { this.viDuPay = viDuPay; }

    void cancel(String order, int amount) {
        int code = viDuPay.reverseTxn(order, String.valueOf(amount));    // quên nhân 100
        System.out.println(code == 0 ? "Đã hoàn tiền đơn " + order : "Chưa hoàn được");
    }
}
// [/huy-don]

/** Thư viện của ViDuPay, giả lập. Món Tới không được sửa file này. */
class ViDuPayClient {
    int createTxn(String ref, String amount) {
        System.out.println("  ViDuPay: thu " + Long.parseLong(amount) / 100 + "đ");
        return 0;
    }

    int reverseTxn(String ref, String amount) {
        System.out.println("  ViDuPay: trả lại " + Long.parseLong(amount) / 100 + "đ");
        return 0;
    }
}
