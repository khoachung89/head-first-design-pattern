// Món Tới, bản đầu tiên: khách, quán và tài xế gọi thẳng cho nhau. Chạy: java Before.java
public class Before {
    public static void main(String[] args) {
        Customer lan = new Customer();
        Restaurant coBa = new Restaurant();
        Driver nam = new Driver();
        lan.restaurant = coBa;                          // năm mối nối cho một đơn hàng
        lan.driver = nam;
        coBa.customer = lan;
        nam.customer = lan;
        nam.restaurant = coBa;

        System.out.println("Đơn D-17, khách hủy:");
        nam.goToRestaurant();
        lan.cancel();
        System.out.println("  Lúc này tài xế " + nam.status);

        System.out.println("Đơn D-18, quán báo hết món:");
        nam.goToRestaurant();
        coBa.outOfStock();
        System.out.println("  Lúc này tài xế " + nam.status);
    }
}

// [khach]
class Customer {
    Restaurant restaurant;
    Driver driver;

    void cancel() {
        restaurant.stopCooking();
        driver.goBack();
    }
    void refund() { System.out.println("  Khách được hoàn tiền"); }
}
// [/khach]

// [quan]
class Restaurant {
    Customer customer;                                  // không có tài xế ở đây

    void outOfStock() { customer.refund(); }
    void stopCooking() { System.out.println("  Quán ngừng nấu"); }
}
// [/quan]

class Driver {
    Customer customer;                                  // để gọi khi tới nơi
    Restaurant restaurant;                              // để hỏi món xong chưa
    String status = "đang rảnh";

    void goToRestaurant() { status = "đang chạy tới quán"; }
    void goBack() { status = "đang rảnh"; }
}
