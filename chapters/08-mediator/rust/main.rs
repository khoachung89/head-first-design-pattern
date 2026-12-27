// Món Tới: khách, quán và tài xế phối hợp qua bàn điều phối. Chạy: rustc main.rs && ./main
use std::collections::VecDeque;

// [ban]
/// Tin gửi tới bàn điều phối. Các bên không giữ tham chiếu tới bàn, nên không có vòng sở hữu.
enum News<'a> {
    Placed(&'a str),
    DriverLost,
    OutOfStock,
    CustomerCancelled,
}

/// Bàn sở hữu mọi bên, và là nơi duy nhất có luật phối hợp. Mỗi lúc chỉ lo một đơn.
struct DispatchDesk {
    customer: Customer,
    restaurant: Restaurant,
    driver: Option<Driver>,
    free: VecDeque<Driver>,
}

impl DispatchDesk {
    fn hear(&mut self, news: News) {
        match news {
            News::Placed(dish) => {
                println!("{} đặt {dish}", self.customer.0);
                self.restaurant.cook(dish);
                self.assign_driver();
            }
            News::DriverLost => {
                let Some(lost) = self.driver.take() else { return };
                println!("{} báo hỏng xe", lost.0);
                self.assign_driver();
                if let Some(d) = &self.driver {
                    self.customer.driver_changed(&d.0);
                }
            }
            News::OutOfStock => {
                println!("{} báo hết món", self.restaurant.0);
                self.customer.order_cancelled();
                self.release_driver();
            }
            News::CustomerCancelled => {
                println!("{} hủy đơn", self.customer.0);
                self.restaurant.order_cancelled();
                self.release_driver();
            }
        }
    }
    // [/ban]

    fn assign_driver(&mut self) {
        self.driver = self.free.pop_front();
        if let Some(d) = &self.driver {
            d.pick_up();
        }
    }

    /// Mọi đường hủy đơn đều đi qua đây, nên tài xế luôn được báo.
    fn release_driver(&mut self) {
        if let Some(d) = self.driver.take() {
            d.order_cancelled();
            self.free.push_back(d);
        }
    }
}

struct Customer(String);
impl Customer {
    fn driver_changed(&self, driver: &str) {
        does(&self.0, &format!("người giao mới: {driver}"));
    }
    fn order_cancelled(&self) {
        does(&self.0, "được hoàn tiền");
    }
}

struct Restaurant(String);
impl Restaurant {
    fn cook(&self, dish: &str) {
        does(&self.0, &format!("bắt đầu nấu {dish}"));
    }
    fn order_cancelled(&self) {
        does(&self.0, "ngừng nấu");
    }
}

struct Driver(String);
impl Driver {
    fn pick_up(&self) {
        does(&self.0, "tới quán lấy món");
    }
    fn order_cancelled(&self) {
        does(&self.0, "quay về, chờ đơn khác");
    }
}

fn does(name: &str, what: &str) {
    println!("  {name}: {what}");
}

fn main() {
    let mut desk = DispatchDesk {
        customer: Customer("Khách Lan".into()),
        restaurant: Restaurant("Quán Cô Ba".into()),
        driver: None,
        free: ["Tài xế Nam", "Tài xế Hà"].map(|n| Driver(n.into())).into(),
    };

    desk.hear(News::Placed("bún bò"));
    desk.hear(News::DriverLost);
    desk.hear(News::OutOfStock);

    desk.hear(News::Placed("cơm tấm"));
    desk.hear(News::CustomerCancelled);
}
