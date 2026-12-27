// Món Tới, bản đầu tiên: mỗi chỗ tự hỏi đang ở nước nào. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        System.out.println("Đơn D-42 ở Bangkok:");
        System.out.println("  " + Checkout.askPayment("TH", 180));
        System.out.println("  " + InvoicePrinter.print("D-42", 2, 180));
    }
}

// [thu-tien]
class Checkout {
    static String askPayment(String country, int amount) {
        if (country.equals("TH")) return "Quét PromptPay " + amount + " THB";   // mới thêm
        return "Quét VietQR " + amount + "đ";
    }
}
// [/thu-tien]

// [hoa-don]
class InvoicePrinter {
    static String print(String code, int items, int total) {
        return "Hóa đơn " + code + ": " + items + " món, tổng " + total + "đ";
    }
}
// [/hoa-don]
