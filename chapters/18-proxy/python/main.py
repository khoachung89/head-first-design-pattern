# Món Tới: ba kiểu Proxy cho ảnh món và doanh thu. Chạy: python main.py
from functools import cached_property
from typing import Protocol


class Photo(Protocol):
    def show(self) -> None: ...


class RealPhoto:
    """Ảnh thật. Tạo ra là phải tải, nên tốn."""

    def __init__(self, dish: str) -> None:
        self._dish = dish
        print(f"  tải ảnh {dish}")

    def show(self) -> None:
        print(f"  hiện ảnh {self._dish}")


# [anh]
class LazyPhoto:
    """Đứng thay ảnh thật, tới lúc có người xem mới tải."""

    def __init__(self, dish: str) -> None:
        self._dish = dish

    @cached_property
    def _real(self) -> RealPhoto:       # chạy một lần, lần sau lấy lại kết quả cũ
        return RealPhoto(self._dish)

    def show(self) -> None:
        self._real.show()
# [/anh]


class Revenue(Protocol):
    def of(self, month: int) -> int: ...


class RevenueTable:
    """Đối tượng thật: cộng sổ mỗi lần được hỏi."""

    def of(self, month: int) -> int:
        print(f"  cộng sổ tháng {month}")
        return 84_000_000


class CachedRevenue:
    """Đã hỏi tháng nào thì nhớ tháng đó."""

    def __init__(self, real: Revenue) -> None:
        self._real = real
        self._known: dict[int, int] = {}

    def of(self, month: int) -> int:
        if month not in self._known:
            self._known[month] = self._real.of(month)
        return self._known[month]


class GuardedRevenue:
    """Canh cửa: không phải chủ quán thì dừng ở đây."""

    def __init__(self, real: Revenue, role: str) -> None:
        self._real = real
        self._role = role

    def of(self, month: int) -> int:
        if self._role != "chủ quán":
            raise PermissionError("không có quyền")
        return self._real.of(month)


def show(who: str, revenue: Revenue) -> None:
    try:
        print(f"{who} xem tháng 5: {revenue.of(5)}đ")
    except PermissionError as e:
        print(f"{who} xem tháng 5: {e}")


if __name__ == "__main__":
    print("Khách mở thực đơn ba món")
    menu: list[Photo] = [LazyPhoto("cơm tấm"), LazyPhoto("bún bò"), LazyPhoto("chè")]
    print("Khách bấm vào bún bò, hai lần")
    menu[1].show()
    menu[1].show()

    shared = CachedRevenue(RevenueTable())      # cả hai người dùng chung
    show("chủ quán", GuardedRevenue(shared, "chủ quán"))
    show("chủ quán", GuardedRevenue(shared, "chủ quán"))
    show("tài xế", GuardedRevenue(shared, "tài xế"))
