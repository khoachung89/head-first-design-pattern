# Món Tới ở hai nước: mỗi nước một bộ đồ đi cùng nhau. Chạy: python main.py
from abc import ABC, abstractmethod
from collections.abc import Callable
from dataclasses import dataclass


@dataclass(frozen=True)
class Address:
    street: str
    area: str
    city: str
    postcode: str = ""


class Invoice(ABC):
    def __init__(self, code: str) -> None:
        self.code = code
        self.items = 0
        self.total = 0

    def add(self, price: int) -> None:
        self.items += 1
        self.total += price

    @abstractmethod
    def text(self) -> str: ...


class VietnamInvoice(Invoice):
    def text(self) -> str:
        return f"Hóa đơn {self.code}: {self.items} món, tổng {self.total}đ"


class ThaiInvoice(Invoice):
    def text(self) -> str:
        return f"Receipt {self.code}: {self.items} items, total {self.total} THB"


# [bo]
@dataclass(frozen=True)
class CountryKit:
    """Nhà máy là một bộ thứ gọi được. Thiếu một thứ thì báo lỗi ngay khi tạo."""

    ask_payment: Callable[[int], str]
    format_address: Callable[[Address], str]
    new_invoice: Callable[[str], Invoice]


VIETNAM = CountryKit(
    ask_payment=lambda amount: f"Quét VietQR {amount}đ",
    format_address=lambda a: f"{a.street}, {a.area}, {a.city}",
    new_invoice=VietnamInvoice,             # chính lớp đó, vì gọi lớp là tạo đối tượng
)

THAILAND = CountryKit(
    ask_payment=lambda amount: f"Quét PromptPay {amount} THB",
    format_address=lambda a: f"{a.street}, {a.area}, {a.city} {a.postcode}",
    new_invoice=ThaiInvoice,
)

KITS = {"VN": VIETNAM, "TH": THAILAND}      # nơi duy nhất gắn tên nước với bộ của nó
# [/bo]


def place(kit: CountryKit, code: str, to: Address, *prices: int) -> None:
    """Không biết đây là nước nào, chỉ dùng đồ trong bộ."""
    invoice = kit.new_invoice(code)
    for price in prices:
        invoice.add(price)

    print("Giao tới", kit.format_address(to))
    print(" ", kit.ask_payment(invoice.total))
    print(" ", invoice.text())


if __name__ == "__main__":
    lan = Address("12 Lê Lợi", "phường Bến Thành", "TP.HCM")
    place(KITS["VN"], "D-41", lan, 65_000, 55_000)

    somchai = Address("99 Sukhumvit Rd", "Khlong Toei", "Bangkok", "10110")
    place(KITS["TH"], "D-42", somchai, 120, 60)
