// Món Tới: bộ đếm số đơn và cấu hình, mỗi thứ một bản duy nhất. Chạy: rustc main.rs && ./main
use std::collections::HashSet;
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};
use std::sync::{LazyLock, OnceLock};
use std::thread;

// [hai-cach]
static COUNTERS_MADE: AtomicI32 = AtomicI32::new(0);
static CONFIG_READS: AtomicI32 = AtomicI32::new(0);

struct OrderNumbers {
    last: AtomicI32,
}

impl OrderNumbers {
    /// Cộng nguyên khối, nên hai luồng không bao giờ nhận cùng một số.
    fn next(&self) -> i32 {
        self.last.fetch_add(1, Relaxed) + 1
    }
}

/// LazyLock: khai báo luôn cách tạo, lần dùng đầu tiên mới chạy.
static NUMBERS: LazyLock<OrderNumbers> = LazyLock::new(|| {
    COUNTERS_MADE.fetch_add(1, Relaxed);
    OrderNumbers { last: AtomicI32::new(1000) }
});

struct AppConfig {
    open_hour: i32,
}

/// OnceLock: một ô trống, ai tới trước thì điền, sau đó chỉ đọc.
fn config() -> &'static AppConfig {
    static CONFIG: OnceLock<AppConfig> = OnceLock::new();
    CONFIG.get_or_init(|| {
        CONFIG_READS.fetch_add(1, Relaxed);
        AppConfig { open_hour: 7 } // thật ra thì đọc từ file
    })
}
// [/hai-cach]

/// Chỉ cần một hàm cho ra số, không cần biết số đến từ đâu.
struct Checkout<F: Fn() -> i32> {
    next_number: F,
}

impl<F: Fn() -> i32> Checkout<F> {
    fn place_order(&self) -> String {
        format!("số {}", (self.next_number)())
    }
}

fn take_numbers() -> Vec<i32> {
    config();
    (0..250).map(|_| NUMBERS.next()).collect()
}

fn main() {
    // app, web, tổng đài, quầy
    let places: Vec<_> = (0..4).map(|_| thread::spawn(take_numbers)).collect();
    let numbers: HashSet<i32> = places.into_iter().flat_map(|t| t.join().unwrap()).collect();

    println!("Số bộ đếm đã tạo: {}", COUNTERS_MADE.load(Relaxed));
    println!("4 nơi nhận đơn lấy 1000 số, khác nhau: {}", numbers.len());
    let open_hour = config().open_hour;
    println!("Cấu hình đọc {} lần, mở cửa lúc {open_hour} giờ", CONFIG_READS.load(Relaxed));

    let real = Checkout { next_number: || NUMBERS.next() }; // chỉ một nơi biết tới NUMBERS
    println!("Đơn của khách: {}", real.place_order());

    let test = Checkout { next_number: || 7 }; // kiểm thử: đưa số giả vào
    println!("Đơn trong bài kiểm thử: {}", test.place_order());
}
