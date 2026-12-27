# Món Tới: tính phí giao bằng Strategy. Chạy: python main.py
from collections.abc import Callable
from dataclasses import dataclass


# [don]
@dataclass
class Order:
    total: int
    km: int
    fee_rule: "ShippingFee"

    @property
    def fee(self) -> int:
        return self.fee_rule(self)          # giao việc tính cho hàm đang giữ

    @property
    def to_pay(self) -> int:
        return self.total + self.fee


# Hợp đồng: nhận một đơn, trả về phí. Hàm nào có dạng này cũng dùng được.
ShippingFee = Callable[[Order], int]


def by_distance(order: Order) -> int:
    """12.000đ cho 2 km đầu, mỗi km sau đó thêm 5.000đ."""
    return 12_000 + 5_000 * max(0, order.km - 2)


def flat_fee(amount: int) -> ShippingFee:
    """Một giá cho mọi quãng đường. Hàm bên trong nhớ con số amount."""
    return lambda order: amount
# [/don]


def member_fee(order: Order) -> int:
    """Miễn phí khi đơn từ 100.000đ, còn lại 10.000đ."""
    return 0 if order.total >= 100_000 else 10_000


def show(name: str, o: Order) -> None:
    print(f"{name}: phí {o.fee}đ, khách trả {o.to_pay}đ")


if __name__ == "__main__":
    order = Order(total=120_000, km=4, fee_rule=by_distance)
    show("Theo quãng đường", order)

    order.fee_rule = flat_fee(15_000)       # khu mới mở: đồng giá
    show("Đồng giá", order)

    order.fee_rule = member_fee             # khách là hội viên
    show("Hội viên", order)

    order.fee_rule = lambda o: 8_000 * o.km  # trời mưa
    show("Trời mưa", order)
