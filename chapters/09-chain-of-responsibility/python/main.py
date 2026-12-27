# Món Tới: kiểm tra đơn bằng một chuỗi bước. Chạy: python main.py
from collections.abc import Callable
from dataclasses import dataclass


@dataclass(frozen=True)
class Order:
    code: str
    items: int
    hour: int
    area: str
    voucher: str | None = None


# Trả về lý do từ chối, hoặc None khi nhận đơn.
Handler = Callable[[Order], str | None]
Step = Callable[[Order, Handler], str | None]


def chain(*steps: Step) -> Handler:
    """Gói từ bước cuối lên bước đầu, mỗi bước cầm sẵn phần đứng sau nó."""
    handler: Handler = lambda order: None       # hết chuỗi: nhận đơn
    for step in reversed(steps):
        # Giá trị mặc định giữ lại step và handler của đúng vòng lặp này.
        handler = lambda o, step=step, rest=handler: step(o, rest)
    return handler


def log(o: Order, pass_on: Handler) -> str | None:
    why = pass_on(o)
    print(f"{o.code}: {f'từ chối, {why}' if why else 'nhận đơn'}")
    return why


def not_empty(o: Order, pass_on: Handler) -> str | None:
    return pass_on(o) if o.items else "giỏ đang trống"


def restaurant_open(o: Order, pass_on: Handler) -> str | None:
    return pass_on(o) if 7 <= o.hour < 22 else "quán đã đóng cửa"


def in_area(*areas: str) -> Step:
    return lambda o, pass_on: pass_on(o) if o.area in areas else "ngoài vùng giao"


def use_voucher(live: set[str]) -> Step:
    def step(o: Order, pass_on: Handler) -> str | None:
        if o.voucher is None:
            return pass_on(o)
        if o.voucher not in live:
            return f"voucher {o.voucher} không còn dùng được"
        why = pass_on(o)
        if why is None:
            live.remove(o.voucher)              # chỉ trừ khi đơn thật sự được nhận
        return why

    return step


if __name__ == "__main__":
    live = {"GIAM20"}                           # voucher còn dùng được

    delivery = chain(
        log, not_empty, restaurant_open, in_area("Quận 1", "Quận 3"), use_voucher(live)
    )
    delivery(Order("D-21", 0, 12, "Quận 1"))
    delivery(Order("D-22", 2, 23, "Quận 1"))
    delivery(Order("D-23", 2, 12, "Thủ Đức", "GIAM20"))
    delivery(Order("D-23", 2, 12, "Quận 3", "GIAM20"))  # sửa địa chỉ
    delivery(Order("D-24", 2, 12, "Quận 1", "TET"))

    # Khách tự tới lấy: cùng các bước, chỉ bỏ vùng giao.
    pickup = chain(log, not_empty, restaurant_open, use_voucher(live))
    pickup(Order("D-25", 1, 12, "Thủ Đức"))
