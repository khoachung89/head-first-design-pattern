# Món Tới: bộ đếm số đơn và cấu hình, mỗi thứ một bản duy nhất. Chạy: python main.py
from collections.abc import Callable
from threading import Lock, Thread


# [module]
class OrderNumbers:
    made = 0

    def __init__(self, last: int) -> None:
        OrderNumbers.made += 1
        self._last = last
        self._lock = Lock()

    def next(self) -> int:
        with self._lock:                # đọc, cộng, ghi là ba việc, nên phải khóa
            self._last += 1
            return self._last


# Python chỉ chạy nội dung một module ở lần import đầu tiên. Trong dự án thật,
# phần này nằm ở file riêng, nơi nào import cũng nhận đúng một đối tượng.
order_numbers = OrderNumbers(1000)
# [/module]


# [tao-tre]
class AppConfig:
    reads = 0

    def __init__(self) -> None:
        AppConfig.reads += 1
        self.open_hour = 7              # thật ra thì đọc từ file


_config: AppConfig | None = None
_config_lock = Lock()


def get_config() -> AppConfig:
    """Chỉ đọc cấu hình khi có người cần. Khóa để hai luồng không cùng tạo."""
    global _config
    with _config_lock:
        if _config is None:
            _config = AppConfig()
        return _config
# [/tao-tre]


class Checkout:
    def __init__(self, next_number: Callable[[], int]) -> None:
        self._next_number = next_number

    def place_order(self) -> str:
        return f"số {self._next_number()}"


def take_numbers(out: list[int]) -> None:
    get_config()
    out.extend(order_numbers.next() for _ in range(250))


if __name__ == "__main__":
    taken: list[list[int]] = [[], [], [], []]       # app, web, tổng đài, quầy
    places = [Thread(target=take_numbers, args=(out,)) for out in taken]
    for t in places:
        t.start()
    for t in places:
        t.join()

    print(f"Số bộ đếm đã tạo: {OrderNumbers.made}")
    print(f"4 nơi nhận đơn lấy 1000 số, khác nhau: {len(set(sum(taken, [])))}")
    print(f"Cấu hình đọc {AppConfig.reads} lần, mở cửa lúc {get_config().open_hour} giờ")

    real = Checkout(order_numbers.next)             # chỉ một nơi biết tới biến chung
    print(f"Đơn của khách: {real.place_order()}")

    test = Checkout(lambda: 7)                      # kiểm thử: đưa số giả vào
    print(f"Đơn trong bài kiểm thử: {test.place_order()}")
