# Món Tới: đơn nhiều phần tùy chọn, Python dùng tham số có tên. Chạy: python main.py
from collections.abc import Callable
from dataclasses import dataclass


@dataclass(frozen=True)
class Line:
    dish: str
    price: int
    qty: int


# [don]
@dataclass(frozen=True, kw_only=True)       # kw_only: nơi gọi buộc phải viết tên
class Order:
    address: str
    lines: tuple[Line, ...]
    note: str | None = None
    time: str | None = None
    voucher: str | None = None
    utensils: bool = False
    gift_to: str | None = None

    def __post_init__(self) -> None:        # chạy ngay sau khi mọi trường đã có giá trị
        if not self.lines:
            raise ValueError("đơn chưa có món nào")
        if self.voucher and self.subtotal < 100_000:
            raise ValueError(f"mã {self.voucher} cần đơn từ 100000đ")
    # [/don]

    @property
    def subtotal(self) -> int:
        return sum(line.price * line.qty for line in self.lines)

    @property
    def to_pay(self) -> int:
        return self.subtotal - (20_000 if self.voucher else 0)

    def __str__(self) -> str:
        parts = [f"{line.qty} x {line.dish}" for line in self.lines]
        if self.note:
            parts.append(f"ghi chú: {self.note}")
        if self.time:
            parts.append(f"giao lúc {self.time}")
        if self.utensils:
            parts.append("có dụng cụ")
        if self.gift_to:
            parts.append(f"quà cho {self.gift_to}")
        return f"{', '.join(parts)} | giao tới {self.address} | trả {self.to_pay}đ"


def office_lunch(address: str, people: int, **extra) -> Order:
    """Công thức dựng sẵn chỉ là một hàm. Phần thêm bớt đi qua extra."""
    lines = (Line("Cơm gà", 45_000, people),)
    return Order(**{"address": address, "lines": lines, "time": "11:30", "utensils": True} | extra)


def show(name: str, make: Callable[[], Order]) -> None:
    try:
        print(f"{name}: {make()}")
    except ValueError as e:
        print(f"{name}: không tạo được, {e}")


if __name__ == "__main__":
    pho, tra = Line("Phở bò", 60_000, 2), Line("Trà đá", 5_000, 1)

    show("Đơn gọn", lambda: Order(address="12 Lê Lợi", lines=(pho,)))

    # [dung]
    show("Đơn đủ thứ", lambda: Order(
        address="12 Lê Lợi",
        lines=(pho, tra),
        voucher="GIAM20",
        note="Ít hành",
        time="18:30",
        utensils=True,
        gift_to="Lan",
    ))
    # [/dung]

    show("Cơm trưa", lambda: office_lunch("99 Hai Bà Trưng", 10, note="Để ở lễ tân"))

    show("Quên món", lambda: Order(address="12 Lê Lợi", lines=(), note="Ít hành"))
    show("Đơn nhỏ", lambda: Order(address="12 Lê Lợi", lines=(tra,), voucher="GIAM20"))
