# Món Tới: chồng ưu đãi lên giá bằng Decorator. Chạy: python main.py
from dataclasses import dataclass
from typing import Protocol


class Price(Protocol):
    """Hợp đồng. Lớp nào có đủ hai hàm này là dùng được, không cần kế thừa."""

    def amount(self) -> int: ...
    def note(self) -> str: ...


@dataclass(frozen=True)
class MenuPrice:
    """Giá gốc, nằm trong cùng. Không bọc ai cả."""

    base: int

    def amount(self) -> int:
        return self.base

    def note(self) -> str:
        return "Giá món"


# [lop-boc]
@dataclass(frozen=True)
class PercentOff:
    """Giảm theo phần trăm của số tiền bên trong."""

    inner: Price
    percent: int

    def amount(self) -> int:
        return self.inner.amount() * (100 - self.percent) // 100

    def note(self) -> str:
        return f"{self.inner.note()}, giảm {self.percent}%"
# [/lop-boc]


@dataclass(frozen=True)
class AmountOff:
    """Trừ một số tiền cố định, không bao giờ xuống dưới 0."""

    inner: Price
    off: int

    def amount(self) -> int:
        return max(0, self.inner.amount() - self.off)

    def note(self) -> str:
        return f"{self.inner.note()}, trừ {self.off}đ"


@dataclass(frozen=True)
class ServiceFee:
    """Cộng phí dịch vụ."""

    inner: Price
    fee: int

    def amount(self) -> int:
        return self.inner.amount() + self.fee

    def note(self) -> str:
        return f"{self.inner.note()}, phí dịch vụ {self.fee}đ"


def show(p: Price) -> None:
    print(f"{p.note()}: {p.amount()}đ")


if __name__ == "__main__":
    menu = MenuPrice(200_000)
    show(menu)

    # Cùng hai ưu đãi, khác thứ tự bọc. Lớp trong cùng được tính trước.
    show(AmountOff(PercentOff(menu, 10), 20_000))
    show(PercentOff(AmountOff(menu, 20_000), 10))

    # Hai phiếu là hai lớp bọc cùng loại, thêm phí dịch vụ ở ngoài cùng.
    price: Price = menu
    for voucher in (20_000, 10_000):
        price = AmountOff(price, voucher)
    show(ServiceFee(price, 5_000))
