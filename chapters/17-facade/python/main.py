# Món Tới: đặt hàng qua một Facade. Chạy: python main.py


class Kitchen:
    def is_open(self, shop: str) -> bool:
        return shop == "Cơm Cô Ba"

    def cook(self, shop: str, portions: int) -> None:
        print(f"  bếp: {shop} nấu {portions} phần")


class Pricing:
    def total(self, portions: int) -> int:
        return portions * 50_000 + 15_000


class Payment:
    def charge(self, amount: int) -> None:
        print(f"  thanh toán: thu {amount}đ")

    def refund(self, amount: int) -> None:
        print(f"  thanh toán: hoàn {amount}đ")


class Delivery:
    def find_driver(self, area: str) -> bool:
        found = area == "Q1"
        print(f"  giao hàng: {'có tài xế' if found else 'không có ai'} ở {area}")
        return found


class Notice:
    def send(self, text: str) -> None:
        print(f"  tin nhắn: {text}")


# [facade]
class OrderDesk:
    """Mặt tiền: một câu "đặt hàng" cho năm bộ phận phía sau."""

    def __init__(self, kitchen: Kitchen | None = None) -> None:
        # Bộ phận nào không được đưa vào thì tự tạo, nơi gọi khỏi phải lắp cả năm.
        self._kitchen = kitchen or Kitchen()
        self._pricing = Pricing()
        self._payment = Payment()
        self._delivery = Delivery()
        self._notice = Notice()

    def place(self, shop: str, portions: int, area: str) -> str:
        if not self._kitchen.is_open(shop):     # hỏi quán trước khi thu tiền
            return "quán đã đóng cửa"
        total = self._pricing.total(portions)
        self._payment.charge(total)
        if not self._delivery.find_driver(area):
            self._payment.refund(total)         # hỏng giữa chừng thì trả tiền
            return "không có tài xế, đã hoàn tiền"
        self._kitchen.cook(shop, portions)
        self._notice.send(f"đơn {total}đ đang được nấu")
        return f"đã đặt, {total}đ"
# [/facade]


def show(who: str, answer: str) -> None:
    print(f"{who} nhận: {answer}")


if __name__ == "__main__":
    kitchen = Kitchen()
    desk = OrderDesk(kitchen)

    # Ứng dụng và web giờ gọi cùng một hàm.
    show("Ứng dụng", desk.place("Cơm Cô Ba", 2, "Q1"))
    show("Web", desk.place("Bún Chú Tư", 2, "Q1"))
    show("Web", desk.place("Cơm Cô Ba", 1, "Q9"))

    # Trang danh sách quán chỉ cần một câu hỏi nhỏ, nên hỏi thẳng bộ phận bếp.
    print(f"Cơm Cô Ba {'mở cửa' if kitchen.is_open('Cơm Cô Ba') else 'đóng cửa'}")
