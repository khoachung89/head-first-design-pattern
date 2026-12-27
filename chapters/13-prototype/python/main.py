# Món Tới: đặt lại đơn cũ bằng Prototype. Chạy: python main.py
from copy import deepcopy
from dataclasses import dataclass, replace


# [mon]
@dataclass(frozen=True)
class Dish:
    name: str
    price: int

    def __deepcopy__(self, memo) -> "Dish":
        return self         # món trong thực đơn không đổi, các đơn cứ dùng chung
# [/mon]


@dataclass
class DishLine:
    dish: Dish
    qty: int
    notes: list[str]

    @property
    def total(self) -> int:
        return self.dish.price * self.qty

    def __str__(self) -> str:
        return f"{self.qty} x {self.dish.name} ({', '.join(self.notes)})"


@dataclass
class ComboLine:
    name: str
    price: int
    picks: list[Dish]       # khách đổi được món trong combo

    @property
    def total(self) -> int:
        return self.price

    def __str__(self) -> str:
        return f"{self.name} ({' + '.join(d.name for d in self.picks)})"


# [don]
@dataclass
class Order:
    id: int
    status: str
    lines: list[DishLine | ComboLine]

    def reorder(self, new_id: int) -> "Order":
        """Chép cả đơn, rồi thay những thứ là chuyện của đơn mới."""
        return replace(deepcopy(self), id=new_id, status="mới")
    # [/don]

    def __str__(self) -> str:
        total = sum(line.total for line in self.lines)
        return f"số {self.id}, {self.status}, {', '.join(map(str, self.lines))}, tổng {total}đ"


if __name__ == "__main__":
    bun, com = Dish("Bún bò", 55_000), Dish("Cơm gà", 45_000)
    tra, cam = Dish("Trà đá", 5_000), Dish("Nước cam", 20_000)

    old = Order(101, "đã giao", [
        DishLine(bun, 2, ["ít cay"]),
        ComboLine("Combo trưa", 65_000, [com, tra]),
    ])
    print(f"Đơn cũ, trước: {old}")

    again = old.reorder(205)
    again.lines[0].qty = 5
    again.lines[0].notes.append("nhiều bún")
    again.lines[1].picks[1] = cam

    print(f"Đơn mới: {again}")
    print(f"Đơn cũ, sau: {old}")
    shared = again.lines[0].dish is old.lines[0].dish
    print(f"Hai đơn dùng chung món trong thực đơn: {'có' if shared else 'không'}")
