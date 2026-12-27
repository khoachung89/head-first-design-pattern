# Món Tới: báo tin đổi trạng thái đơn bằng Observer. Chạy: python main.py
from collections.abc import Callable

StatusListener = Callable[["Order", str], None]


# [don]
class Order:
    def __init__(self, code: str, total: int) -> None:
        self.code = code
        self.total = total
        self._status = "mới"
        self._listeners: list[StatusListener] = []

    def subscribe(self, listener: StatusListener) -> Callable[[], None]:
        """Trả về một hàm: gọi nó thì thôi nghe."""
        self._listeners.append(listener)
        return lambda: self._listeners.remove(listener)

    @property
    def status(self) -> str:
        return self._status

    @status.setter
    def status(self, new: str) -> None:
        if new == self._status:             # không có gì mới thì im lặng
            return
        self._status = new
        print(f"{self.code}: {new}")
        for listener in list(self._listeners):  # có người thôi nghe giữa chừng
            try:
                listener(self, new)
            except Exception as e:          # một người hỏng, người khác vẫn nghe
                print(f"  Ghi lỗi: {e}")
# [/don]


class CustomerApp:
    def __init__(self) -> None:
        self.online = True

    def on_change(self, order: Order, status: str) -> None:
        if not self.online:
            raise ConnectionError("app khách mất kết nối")
        print(f"  App khách: {status}")


class LoyaltyPoints:
    """Mỗi 10.000đ được 1 điểm, chỉ cộng khi đơn hoàn tất."""

    def __init__(self) -> None:
        self.total = 0

    def on_change(self, order: Order, status: str) -> None:
        if status != "hoàn tất":
            return
        earned = order.total // 10_000      # cần thêm số tiền thì hỏi lại đơn
        self.total += earned
        print(f"  Điểm thưởng: +{earned}")


if __name__ == "__main__":
    order = Order("DH01", 120_000)
    app = CustomerApp()
    points = LoyaltyPoints()

    order.subscribe(app.on_change)
    # Bếp chỉ có một dòng nên viết lambda. Giữ lại thứ dùng để thôi nghe.
    kitchen_leaves = order.subscribe(lambda o, status: print(f"  Màn hình bếp: {status}"))
    order.subscribe(points.on_change)

    order.status = "đang nấu"               # phép gán này cũng báo tin
    order.status = "đang giao"

    print("Bếp xong việc, thôi nghe")
    kitchen_leaves()

    app.online = False                      # điện thoại khách mất mạng
    order.status = "hoàn tất"
    print(f"Tổng điểm: {points.total}")
