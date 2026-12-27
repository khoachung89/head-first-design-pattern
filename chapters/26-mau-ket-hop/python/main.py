# Món Tới: bảng bếp viết theo MVC. Chạy: python main.py
from collections.abc import Callable
from dataclasses import dataclass

STEPS = ["chờ nấu", "đang nấu", "xong"]


@dataclass
class Ticket:
    code: str
    step: int = 0

    @property
    def status(self) -> str:
        return STEPS[self.step]

    @property
    def done(self) -> bool:
        return self.step == len(STEPS) - 1


class KitchenModel:
    """Model: giữ dữ liệu và luật. Không biết có màn hình nào."""

    def __init__(self, *codes: str) -> None:
        self.tickets = [Ticket(c) for c in codes]
        self._watchers: list[Callable[[], None]] = []

    def watch(self, watcher: Callable[[], None]) -> None:
        self._watchers.append(watcher)

    def advance(self, code: str) -> None:
        for t in self.tickets:
            if t.code == code and not t.done:
                t.step += 1
        for watcher in self._watchers:      # Observer: báo là có thay đổi
            watcher()


# Controller ở đây chỉ có một việc, nên là một hàm nhận mã phiếu.
Controller = Callable[[str], None]


def read_only(code: str) -> None:
    print("Màn hình này chỉ để xem")


class ListScreen:
    """View: vẽ model lên màn hình, chuyển thao tác cho controller."""

    def __init__(self, model: KitchenModel, controller: Controller) -> None:
        self._model, self._controller = model, controller

    def draw(self) -> None:
        print("[Danh sách]", " | ".join(f"{t.code}: {t.status}" for t in self._model.tickets))

    def tap(self, code: str) -> None:
        self._controller(code)


class CountScreen:
    def __init__(self, model: KitchenModel) -> None:
        self._model = model

    def draw(self) -> None:
        print(f"[Đếm] còn {sum(not t.done for t in self._model.tickets)} món")


if __name__ == "__main__":
    model = KitchenModel("M1", "M2")
    chef_screen = ListScreen(model, model.advance)  # đầu bếp: chạm là chuyển bước
    wall_screen = ListScreen(model, read_only)
    model.watch(chef_screen.draw)
    model.watch(CountScreen(model).draw)

    chef_screen.draw()
    print("-- đầu bếp chạm M1")
    chef_screen.tap("M1")
    print("-- đầu bếp chạm M1 lần nữa")
    chef_screen.tap("M1")
    print("-- chạm M2 trên màn hình treo tường")
    wall_screen.tap("M2")
