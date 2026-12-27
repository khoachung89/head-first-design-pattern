// Món Tới ở hai nước: mỗi nước một bộ đồ đi cùng nhau. Chạy: java Main.java
import java.util.List;

public class Main {
    // [dung]
    public static void main(String[] args) {
        Checkout vietnam = new Checkout(kitFor("VN"));
        vietnam.place("D-41", new Address("12 Lê Lợi", "phường Bến Thành", "TP.HCM", ""),
                List.of(65_000, 55_000));

        Checkout thailand = new Checkout(kitFor("TH"));
        thailand.place("D-42", new Address("99 Sukhumvit Rd", "Khlong Toei", "Bangkok", "10110"),
                List.of(120, 60));
    }

    /** Nơi duy nhất hỏi đang ở nước nào. */
    static CountryKit kitFor(String country) {
        return switch (country) {
            case "VN" -> new VietnamKit();
            case "TH" -> new ThailandKit();
            default -> throw new IllegalArgumentException("Chưa mở ở " + country);
        };
    }
    // [/dung]
}

record Address(String street, String area, String city, String postcode) {}

// [hop-dong]
interface Payment {
    String ask(int amount);
}

interface AddressFormat {
    String format(Address address);
}

interface Invoice {
    void add(int price);
    int total();
    String text();
}

/** Nhà máy trừu tượng: một lần hỏi, đủ bộ cho một nước. */
interface CountryKit {
    Payment payment();
    AddressFormat addressFormat();
    Invoice newInvoice(String code);                    // mỗi đơn một hóa đơn mới
}
// [/hop-dong]

// [noi-dung]
class Checkout {
    private final CountryKit kit;                       // không biết đây là nước nào
    Checkout(CountryKit kit) { this.kit = kit; }

    void place(String code, Address to, List<Integer> prices) {
        Invoice invoice = kit.newInvoice(code);
        for (int price : prices) invoice.add(price);

        System.out.println("Giao tới " + kit.addressFormat().format(to));
        System.out.println("  " + kit.payment().ask(invoice.total()));
        System.out.println("  " + invoice.text());
    }
}
// [/noi-dung]

// [thai-lan]
class ThailandKit implements CountryKit {
    public Payment payment() { return amount -> "Quét PromptPay " + amount + " THB"; }

    public AddressFormat addressFormat() {
        return a -> a.street() + ", " + a.area() + ", " + a.city() + " " + a.postcode();
    }

    public Invoice newInvoice(String code) { return new ThaiInvoice(code); }
}

class ThaiInvoice implements Invoice {
    private final String code;
    private int items, total;
    ThaiInvoice(String code) { this.code = code; }

    public void add(int price) { items++; total += price; }
    public int total() { return total; }
    public String text() {
        return "Receipt " + code + ": " + items + " items, total " + total + " THB";
    }
}
// [/thai-lan]

class VietnamKit implements CountryKit {
    public Payment payment() { return amount -> "Quét VietQR " + amount + "đ"; }

    public AddressFormat addressFormat() {
        return a -> a.street() + ", " + a.area() + ", " + a.city();
    }

    public Invoice newInvoice(String code) { return new VietnamInvoice(code); }
}

class VietnamInvoice implements Invoice {
    private final String code;
    private int items, total;
    VietnamInvoice(String code) { this.code = code; }

    public void add(int price) { items++; total += price; }
    public int total() { return total; }
    public String text() {
        return "Hóa đơn " + code + ": " + items + " món, tổng " + total + "đ";
    }
}
