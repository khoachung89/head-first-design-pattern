import java.util.HashSet;
import java.util.Set;

// Món Tới: nối cổng thanh toán ViDuPay bằng Adapter. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        PaymentGateway gateway = new ViDuPayAdapter(new ViDuPayClient());
        print("Thu đơn A1", gateway.charge("A1", 150_000));
        print("Thu đơn A2", gateway.charge("A2", 900_000));
        print("Hoàn đơn A1", gateway.refund("A1", 150_000));
        print("Hoàn đơn A9", gateway.refund("A9", 80_000));

        gateway = new CashOnDelivery();     // khớp sẵn hợp đồng, không cần adapter
        print("Thu đơn A3", gateway.charge("A3", 60_000));
    }
    // [/dung]

    static void print(String what, PayResult result) {
        System.out.println(what + ": " + result.text);
    }
}

// [hop-dong]
/** Hợp đồng do Món Tới viết: tiền là số nguyên đồng, kết quả có tên rõ ràng. */
interface PaymentGateway {
    PayResult charge(String order, int amount);
    PayResult refund(String order, int amount);
}

enum PayResult {
    OK("thành công"), NOT_ENOUGH("không đủ tiền"), FAILED("thất bại");

    final String text;
    PayResult(String text) { this.text = text; }
}
// [/hop-dong]

// [adapter]
class ViDuPayAdapter implements PaymentGateway {
    private final ViDuPayClient client;
    ViDuPayAdapter(ViDuPayClient client) { this.client = client; }

    public PayResult charge(String order, int amount) {
        return result(client.createTxn(order, money(amount)));
    }

    public PayResult refund(String order, int amount) {
        return result(client.reverseTxn(order, money(amount)));
    }

    /** ViDuPay muốn số tiền dạng chữ, đã nhân 100. Cả ứng dụng chỉ có dòng này biết. */
    private static String money(int amount) { return String.valueOf(amount * 100L); }

    private static PayResult result(int code) {
        return switch (code) {
            case 0 -> PayResult.OK;
            case 51 -> PayResult.NOT_ENOUGH;
            default -> PayResult.FAILED;    // mã lạ thì không bao giờ coi là thành công
        };
    }
}
// [/adapter]

/** Tiền mặt do Món Tới tự viết, nên khớp hợp đồng ngay từ đầu. */
class CashOnDelivery implements PaymentGateway {
    public PayResult charge(String order, int amount) { return PayResult.OK; }
    public PayResult refund(String order, int amount) { return PayResult.OK; }
}

// [thu-vien]
/** Thư viện của ViDuPay, giả lập. Món Tới không được sửa file này. */
class ViDuPayClient {
    private final Set<String> paid = new HashSet<>();

    int createTxn(String ref, String amount) {
        int code = Long.parseLong(amount) > 50_000_000 ? 51 : 0;    // thẻ thử có 500.000đ
        if (code == 0) paid.add(ref);
        return log("createTxn", ref, amount, code);
    }

    int reverseTxn(String ref, String amount) {
        return log("reverseTxn", ref, amount, paid.contains(ref) ? 0 : 91);
    }

    private int log(String name, String ref, String amount, int code) {
        System.out.println("  ViDuPay " + name + "(" + ref + ", \"" + amount + "\") = " + code);
        return code;
    }
}
// [/thu-vien]
