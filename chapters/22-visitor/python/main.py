# Món Tới: tính thuế và in nhãn bếp, dùng match thay cho Visitor. Chạy: python main.py
from dataclasses import dataclass
from typing import assert_never


@dataclass(frozen=True)
class Dish:
    name: str
    price: int


@dataclass(frozen=True)
class Drink:
    name: str
    price: int


@dataclass(frozen=True)
class Combo:
    name: str
    parts: "tuple[Line, ...]"


Line = Dish | Drink | Combo


# [viec]
def tax(line: Line) -> int:
    """Món ăn 8%, đồ uống 10%, combo tính theo từng phần bên trong."""
    match line:
        case Dish(price=price):
            return price * 8 // 100
        case Drink(price=price):
            return price * 10 // 100
        case Combo(parts=parts):
            return sum(tax(p) for p in parts)
        case _:
            assert_never(line)      # mypy, pyright báo ngay nếu thiếu một loại


def kitchen_label(line: Line) -> str:
    """Nhãn dán lên món: ai phải làm gì."""
    match line:
        case Dish(name=name):
            return f"bếp nấu {name}"
        case Drink(name=name):
            return f"quầy pha {name}"
        case Combo(parts=parts):
            return " + ".join(kitchen_label(p) for p in parts)
        case _:
            assert_never(line)
# [/viec]


def portions(line: Line) -> int:
    match line:
        case Dish() | Drink():
            return 1
        case Combo(parts=parts):
            return sum(portions(p) for p in parts)
        case _:
            assert_never(line)


if __name__ == "__main__":
    order: list[Line] = [
        Dish("Cơm tấm", 50_000),
        Drink("Trà đào", 30_000),
        Combo("Combo trưa", (Dish("Phở bò", 60_000), Drink("Trà đá", 10_000))),
    ]
    for line in order:
        print(f"{line.name}: thuế {tax(line)}đ, nhãn: {kitchen_label(line)}")
    print(f"Tổng thuế: {sum(tax(line) for line in order)}đ")
    print(f"Số phần phải làm: {sum(portions(line) for line in order)}")
