# Món Tới: khách, quán và tài xế nói chuyện qua bàn điều phối. Chạy: python main.py
from __future__ import annotations

from collections import deque


class Party:
    """Một bên của đơn hàng. Người quen duy nhất là bàn điều phối."""

    def __init__(self, name: str, desk: DispatchDesk) -> None:
        self.name = name
        self.desk = desk

    def says(self, what: str) -> None:
        print(f"{self.name} {what}")

    def does(self, what: str) -> None:
        print(f"  {self.name}: {what}")


class Customer(Party):
    def order(self, dish: str) -> None:
        self.says(f"đặt {dish}")
        self.desk.placed(dish)

    def cancel(self) -> None:
        self.says("hủy đơn")
        self.desk.cancelled(self)

    def driver_changed(self, driver: str) -> None:
        self.does(f"người giao mới: {driver}")

    def order_cancelled(self) -> None:
        self.does("được hoàn tiền")


class Restaurant(Party):
    def out_of_stock(self) -> None:
        self.says("báo hết món")
        self.desk.cancelled(self)

    def cook(self, dish: str) -> None:
        self.does(f"bắt đầu nấu {dish}")

    def order_cancelled(self) -> None:
        self.does("ngừng nấu")


class Driver(Party):
    def break_down(self) -> None:
        self.says("báo hỏng xe")
        self.desk.driver_lost(self)

    def pick_up(self) -> None:
        self.does("tới quán lấy món")

    def order_cancelled(self) -> None:
        self.does("quay về, chờ đơn khác")


class DispatchDesk:
    """Nơi duy nhất biết đủ mọi bên và luật phối hợp. Để ngắn, mỗi lúc chỉ lo một đơn."""

    def connect(self, customer: Customer, restaurant: Restaurant, *drivers: Driver) -> None:
        self.customer = customer
        self.restaurant = restaurant
        self.free = deque(drivers)
        self.driver: Driver | None = None

    def placed(self, dish: str) -> None:
        self.restaurant.cook(dish)
        self._assign_driver()

    def driver_lost(self, sender: Driver) -> None:
        if sender is not self.driver:       # người này không giữ đơn nào
            return
        self._assign_driver()
        if self.driver:
            self.customer.driver_changed(self.driver.name)

    def cancelled(self, sender: Party) -> None:
        for party in (self.customer, self.restaurant, self.driver):
            if party and party is not sender:
                party.order_cancelled()
        if self.driver:
            self.free.append(self.driver)
            self.driver = None

    def _assign_driver(self) -> None:
        self.driver = self.free.popleft() if self.free else None
        if self.driver:
            self.driver.pick_up()


if __name__ == "__main__":
    desk = DispatchDesk()
    lan = Customer("Khách Lan", desk)
    co_ba = Restaurant("Quán Cô Ba", desk)
    nam = Driver("Tài xế Nam", desk)
    ha = Driver("Tài xế Hà", desk)
    desk.connect(lan, co_ba, nam, ha)

    lan.order("bún bò")
    nam.break_down()
    co_ba.out_of_stock()

    lan.order("cơm tấm")
    lan.cancel()
