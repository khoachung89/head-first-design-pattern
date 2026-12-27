// Món Tới: khách, quán và tài xế nói chuyện qua bàn điều phối. Chạy: java Main.java
import java.util.ArrayDeque;
import java.util.List;
import java.util.Queue;

public class Main {
    // [dung]
    public static void main(String[] args) {
        DispatchDesk desk = new DispatchDesk();
        Customer lan = new Customer("Khách Lan", desk);
        Restaurant coBa = new Restaurant("Quán Cô Ba", desk);
        Driver nam = new Driver("Tài xế Nam", desk);
        Driver ha = new Driver("Tài xế Hà", desk);
        desk.connect(lan, coBa, List.of(nam, ha));

        lan.order("bún bò");
        nam.breakDown();
        coBa.outOfStock();

        lan.order("cơm tấm");
        lan.cancel();
    }
    // [/dung]
}

// [hop-dong]
/** Những việc một bên được phép báo. Chỉ báo chuyện của mình, không bảo ai phải làm gì. */
interface Dispatch {
    void placed(String dish);
    void driverLost(Driver from);
    void cancelled(Party from);
}

abstract class Party {
    protected final String name;
    protected final Dispatch desk;                      // người quen duy nhất

    Party(String name, Dispatch desk) { this.name = name; this.desk = desk; }

    abstract void orderCancelled();
    protected void does(String what) { System.out.println("  " + name + ": " + what); }
}
// [/hop-dong]

// [cac-ben]
class Customer extends Party {
    Customer(String name, Dispatch desk) { super(name, desk); }

    void order(String dish) {
        System.out.println(name + " đặt " + dish);
        desk.placed(dish);
    }
    void cancel() {
        System.out.println(name + " hủy đơn");
        desk.cancelled(this);
    }
    void driverChanged(String driver) { does("người giao mới: " + driver); }
    void orderCancelled() { does("được hoàn tiền"); }
}

class Restaurant extends Party {
    Restaurant(String name, Dispatch desk) { super(name, desk); }

    void outOfStock() {
        System.out.println(name + " báo hết món");
        desk.cancelled(this);                           // không cần nhớ ai phải biết
    }
    void cook(String dish) { does("bắt đầu nấu " + dish); }
    void orderCancelled() { does("ngừng nấu"); }
}
// [/cac-ben]

class Driver extends Party {
    Driver(String name, Dispatch desk) { super(name, desk); }

    void breakDown() {
        System.out.println(name + " báo hỏng xe");
        desk.driverLost(this);
    }
    void pickUp() { does("tới quán lấy món"); }
    void orderCancelled() { does("quay về, chờ đơn khác"); }
}

// [ban]
/** Nơi duy nhất biết đủ mọi bên và luật phối hợp. Để ngắn, mỗi lúc chỉ lo một đơn. */
class DispatchDesk implements Dispatch {
    private final Queue<Driver> free = new ArrayDeque<>();
    private Customer customer;
    private Restaurant restaurant;
    private Driver driver;                              // null khi chưa tìm được ai

    void connect(Customer c, Restaurant r, List<Driver> drivers) {
        customer = c;
        restaurant = r;
        free.addAll(drivers);
    }

    public void placed(String dish) {
        restaurant.cook(dish);
        assignDriver();
    }

    public void driverLost(Driver from) {
        if (from != driver) return;                     // người này không giữ đơn nào
        assignDriver();
        if (driver != null) customer.driverChanged(driver.name);
    }

    public void cancelled(Party from) {
        if (from != customer) customer.orderCancelled();
        if (from != restaurant) restaurant.orderCancelled();
        if (driver == null) return;
        driver.orderCancelled();
        free.add(driver);
        driver = null;
    }

    private void assignDriver() {
        driver = free.poll();
        if (driver != null) driver.pickUp();
    }
}
// [/ban]
