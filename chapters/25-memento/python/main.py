# Món Tới: lưu nháp giỏ hàng và quay lại bằng Memento. Chạy: python main.py
from collections import deque
from dataclasses import dataclass


@dataclass(frozen=True)
class Item:
    name: str
    price: int


@dataclass(frozen=True)
class Voucher:
    code: str
    amount: int


# [gio]
@dataclass(frozen=True)
class Draft:
    """Bản ghi nhớ. Dấu _ là lời nhắn: chỉ Cart nên đọc các trường này."""

    _items: tuple[Item, ...]
    _note: str
    _voucher: Voucher | None


class Cart:
    def __init__(self) -> None:
        self.items: list[Item] = []
        self.note = ""
        self.voucher: Voucher | None = None

    def save(self) -> Draft:
        return Draft(tuple(self.items), self.note, self.voucher)

    def restore(self, draft: Draft) -> None:
        self.items = list(draft._items)     # list mới, bản nháp vẫn nguyên
        self.note = draft._note
        self.voucher = draft._voucher
    # [/gio]

    def remove(self, name: str) -> None:
        self.items = [i for i in self.items if i.name != name]

    @property
    def to_pay(self) -> int:
        off = self.voucher.amount if self.voucher else 0
        return max(0, sum(i.price for i in self.items) - off)

    def __str__(self) -> str:
        names = ", ".join(i.name for i in self.items)
        code = self.voucher.code if self.voucher else "không mã"
        return f"{names} | {self.note} | {code} | {self.to_pay}đ"


if __name__ == "__main__":
    cart = Cart()
    # Người giữ chỉ là một deque: đầy 20 bản thì tự bỏ bản cũ nhất.
    drafts: deque[Draft] = deque(maxlen=20)
    cart.items += [Item("Cơm tấm", 50_000), Item("Trà đào", 30_000)]
    cart.note = "ít cay"
    cart.voucher = Voucher("TRUA20", 20_000)
    print("Ban đầu:  ", cart)

    drafts.append(cart.save())
    cart.items.append(Item("Lẩu bò", 250_000))
    print("Sửa lần 1:", cart)

    drafts.append(cart.save())
    cart.remove("Trà đào")
    cart.voucher = None
    print("Sửa lần 2:", cart)

    while drafts:
        cart.restore(drafts.pop())
        print("Quay lại: ", cart)
