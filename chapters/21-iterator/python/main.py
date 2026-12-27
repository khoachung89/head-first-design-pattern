# Món Tới: đọc đơn từ ba nguồn bằng một vòng lặp. Chạy: python main.py
from collections.abc import Iterable, Iterator
from typing import NamedTuple


class Order(NamedTuple):
    code: str
    total: int


class Page(NamedTuple):
    orders: list[Order]
    next: int | None                    # None nếu đây là trang cuối


PAGES = {
    1: Page([Order("D1", 80_000), Order("D2", 95_000)], 2),
    2: Page([Order("D3", 210_000), Order("D4", 55_000)], 3),
    3: Page([Order("D5", 70_000)], None),
}


def fetch(number: int) -> Page:
    """Giả lập API của đối tác. In ra để thấy lúc nào trang được tải."""
    print(f"  tải trang {number}")
    return PAGES[number]


# [bo-duyet]
class PartnerOrders:
    """Tập đơn của đối tác. Mỗi vòng for gọi __iter__ và nhận một bộ duyệt mới."""

    def __iter__(self) -> Iterator[Order]:
        number: int | None = 1
        while number is not None:
            page = fetch(number)
            yield from page.orders      # đưa ra từng đơn, rồi tạm dừng ở đây
            number = page.next
# [/bo-duyet]


def report(name: str, orders: Iterable[Order]) -> None:
    """Một vòng lặp cho mọi nguồn đơn."""
    count = total = 0
    for order in orders:
        count += 1
        total += order.total
    print(f"{name}: {count} đơn, {total}đ")


if __name__ == "__main__":
    counter = [Order("T1", 90_000), Order("T2", 75_000)]
    app = {"A1": Order("A1", 120_000), "A2": Order("A2", 60_000)}
    partner = PartnerOrders()

    report("Tại quầy", counter)
    report("Trên app", app.values())
    report("Đối tác", partner)

    print("Tìm đơn đầu tiên từ 200000đ của đối tác")
    # next chỉ lấy một phần tử, trang sau không bị tải
    print("Thấy", next(o for o in partner if o.total >= 200_000).code)
