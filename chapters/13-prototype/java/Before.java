import java.util.ArrayList;
import java.util.List;

// Món Tới, bản đầu tiên: "Đặt lại" bằng clone() có sẵn của Java. Chạy: java Before.java
public class Before {
    // [dat-lai]
    public static void main(String[] args) {
        Order old = new Order(101, "đã giao");
        old.lines.add(new Line("Bún bò", 55_000, 2));
        System.out.println("Đơn cũ, trước:  " + old);

        Order again = old.clone();              // khách bấm "Đặt lại"
        again.lines.get(0).qty = 5;             // rồi tăng lên 5 phần
        System.out.println("Đơn mới:        " + again);
        System.out.println("Đơn cũ, sau:    " + old);
    }
    // [/dat-lai]
}

class Line {
    String dish;
    int price, qty;
    Line(String dish, int price, int qty) { this.dish = dish; this.price = price; this.qty = qty; }
}

// [don]
class Order implements Cloneable {
    int id;
    String status;
    List<Line> lines = new ArrayList<>();

    Order(int id, String status) { this.id = id; this.status = status; }

    @Override public Order clone() {
        try {
            return (Order) super.clone();       // chép từng thuộc tính, y nguyên
        } catch (CloneNotSupportedException e) {
            throw new AssertionError(e);
        }
    }
    // [/don]

    @Override public String toString() {
        StringBuilder s = new StringBuilder("số " + id + ", " + status);
        int total = 0;
        for (Line l : lines) {
            s.append(", ").append(l.qty).append(" x ").append(l.dish);
            total += l.price * l.qty;
        }
        return s + ", tổng " + total + "đ";
    }
}
