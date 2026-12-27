// Món Tới, bản đầu tiên: mỗi ưu đãi là một ô trong cùng một lớp. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        // [hai-phieu]
        // Khách có hai phiếu: 20.000đ mừng khu mới, 10.000đ xin lỗi vì lần trước giao trễ.
        OrderPrice price = new OrderPrice(200_000);
        price.setVoucher(20_000);
        price.setVoucher(10_000);
        System.out.println("Khách có hai phiếu, phải trả: " + price.amount() + "đ");
        // [/hai-phieu]

        // Chiến dịch mới ghi rõ: trừ phiếu 20.000đ trước, rồi mới giảm 10%.
        OrderPrice campaign = new OrderPrice(200_000);
        campaign.setVoucher(20_000);
        campaign.setPercentOff(10);
        System.out.println("Trừ phiếu trước, giảm 10% sau: " + campaign.amount() + "đ");
    }
}

// [gia]
class OrderPrice {
    private final int base;
    private int percentOff, voucher, serviceFee;

    OrderPrice(int base) { this.base = base; }

    void setPercentOff(int percent) { percentOff = percent; }
    void setVoucher(int amount) { voucher = amount; }
    void setServiceFee(int amount) { serviceFee = amount; }

    int amount() {
        int result = base * (100 - percentOff) / 100;   // luôn giảm phần trăm trước
        result = Math.max(0, result - voucher);         // rồi mới trừ phiếu
        return result + serviceFee;
    }
}
// [/gia]
