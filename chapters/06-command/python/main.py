# Món Tới: sửa đơn có hoàn tác và làm lại bằng Command. Chạy: python main.py
from collections.abc import Callable
from dataclasses import dataclass, field


@dataclass
class Order:
    """Nơi làm thật: đơn hàng không biết gì về mệnh lệnh hay lịch sử."""

    dishes: dict[str, int] = field(default_factory=dict)  # số 0 là không có món
    note: str = ""

    def __str__(self) -> str:
        text = ", ".join(f"{d} {n}" for d, n in self.dishes.items() if n > 0)
        return f"{text} ({self.note})" if self.note else text


# [menh-lenh]
Undo = Callable[[], None]


@dataclass(frozen=True)
class Command:
    """Hàm run làm việc rồi trả về đúng cái hàm để quay lại."""

    name: str
    run: Callable[[], Undo]


def set_quantity(order: Order, dish: str, qty: int) -> Command:
    def run() -> Undo:
        old = order.dishes.get(dish, 0)     # hàm undo bên dưới nhớ giúp số cũ
        order.dishes[dish] = qty

        def undo() -> None:
            order.dishes[dish] = old
        return undo
    return Command(f"đổi {dish} thành {qty}", run)


def add_dish(order: Order, dish: str, qty: int) -> Command:
    def run() -> Undo:
        return set_quantity(order, dish, order.dishes.get(dish, 0) + qty).run()
    return Command(f"thêm {qty} {dish}", run)


def set_note(order: Order, note: str) -> Command:
    def run() -> Undo:
        old, order.note = order.note, note

        def undo() -> None:
            order.note = old
        return undo
    return Command(f"ghi chú: {note}", run)


def macro(name: str, *steps: Command) -> Command:
    """Nhiều mệnh lệnh gộp thành một, nên hoàn tác một lần là hết."""
    def run() -> Undo:
        undos = [step.run() for step in steps]

        def undo() -> None:
            for u in reversed(undos):       # lùi từ việc cuối
                u()
        return undo
    return Command(name, run)
# [/menh-lenh]


class History:
    """Nơi bấm nút. Nó không biết mệnh lệnh nào làm việc gì."""

    def __init__(self) -> None:
        self._done: list[tuple[Command, Undo]] = []
        self._undone: list[Command] = []

    def run(self, command: Command) -> None:
        self._done.append((command, command.run()))
        self._undone.clear()                # đã rẽ sang hướng khác, hết đường làm lại

    def undo(self) -> None:
        if self._done:
            command, undo = self._done.pop()
            undo()
            self._undone.append(command)

    def redo(self) -> None:
        if self._undone:
            command = self._undone.pop()
            self._done.append((command, command.run()))

    def __str__(self) -> str:
        return " | ".join(command.name for command, _ in self._done)


if __name__ == "__main__":
    order, history = Order(), History()

    history.run(add_dish(order, "Phở", 2))
    history.run(add_dish(order, "Trà đá", 3))
    history.run(set_quantity(order, "Trà đá", 5))
    print(f"Sau 3 lần sửa: {order}")

    history.undo()
    print(f"Hoàn tác: {order}")
    history.undo()
    print(f"Hoàn tác: {order}")
    history.redo()
    print(f"Làm lại: {order}")

    history.run(macro("Suất gia đình",      # một nút, ba việc
                      add_dish(order, "Cơm gà", 4),
                      add_dish(order, "Canh chua", 1),
                      set_note(order, "thêm 4 chén")))
    print(f"Suất gia đình: {order}")
    history.undo()
    print(f"Hoàn tác: {order}")
    print(f"Nhật ký: {history}")
