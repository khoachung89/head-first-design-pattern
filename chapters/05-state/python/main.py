# Món Tới: vòng đời đơn hàng bằng State. Chạy: python main.py
from collections.abc import Callable


class NotAllowed(Exception):
    """Việc này không hợp với trạng thái hiện tại của đơn."""


# [trang-thai]
class OrderState:
    """Mỗi hàm trả về trạng thái kế tiếp. Không ghi đè nghĩa là không cho phép."""

    name = ""

    def accept(self) -> "OrderState":
        raise self._refuse("nhận")

    def hand_over(self, driver: str) -> "OrderState":
        raise self._refuse("giao tài xế")

    def complete(self) -> "OrderState":
        raise self._refuse("hoàn tất")

    def cancel(self, order: "Order") -> "OrderState":
        raise self._refuse("hủy")

    def _refuse(self, action: str) -> NotAllowed:
        return NotAllowed(f"đơn {self.name} thì không thể {action}")


class New(OrderState):
    name = "mới"

    def accept(self) -> OrderState:
        return Cooking()

    def cancel(self, order: "Order") -> OrderState:
        order.refunded += order.total           # chưa nấu gì: trả đủ
        return Cancelled()


class Cooking(OrderState):
    name = "đang nấu"

    def hand_over(self, driver: str) -> OrderState:
        return Delivering(driver)

    def cancel(self, order: "Order") -> OrderState:
        order.refunded += order.total // 2      # quán đã tốn nguyên liệu
        return Cancelled()


class Delivering(OrderState):
    """Chỉ lúc đang giao mới có tài xế, nên tên tài xế nằm ở đây."""

    def __init__(self, driver: str) -> None:
        self.name = f"đang giao ({driver})"

    def complete(self) -> OrderState:
        return Done()


class Done(OrderState):
    name = "hoàn tất"


class Cancelled(OrderState):
    name = "đã hủy"
# [/trang-thai]


class Order:
    def __init__(self, total: int) -> None:
        self.total = total
        self.refunded = 0
        self._state: OrderState = New()         # luôn có đúng một trạng thái

    def accept(self) -> None:
        self._state = self._state.accept()

    def hand_over(self, driver: str) -> None:
        self._state = self._state.hand_over(driver)

    def complete(self) -> None:
        self._state = self._state.complete()

    def cancel(self) -> None:
        self._state = self._state.cancel(self)

    def __str__(self) -> str:
        refund = f", hoàn lại {self.refunded}đ" if self.refunded else ""
        return self._state.name + refund


def step(label: str, order: Order, action: Callable[[], None]) -> None:
    try:
        action()
        print(f"  {label}: {order}")
    except NotAllowed as e:
        print(f"  {label}: từ chối, {e}")


if __name__ == "__main__":
    first = Order(120_000)
    print(f"Đơn 1: {first}")
    step("Nhận đơn", first, first.accept)
    step("Giao tài xế", first, lambda: first.hand_over("Tú"))
    step("Hủy", first, first.cancel)
    step("Hoàn tất", first, first.complete)

    second = Order(120_000)
    print(f"Đơn 2: {second}")
    step("Nhận đơn", second, second.accept)
    step("Hủy", second, second.cancel)
    step("Hoàn tất", second, second.complete)
