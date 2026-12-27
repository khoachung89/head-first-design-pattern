# Món Tới: loại tin và kênh gửi nối nhau bằng Bridge. Chạy: python main.py
from typing import Protocol


class Channel(Protocol):
    """Phía kênh: chỉ biết đưa một dòng chữ đi, và báo lại đã tới hay chưa."""

    def deliver(self, line: str) -> bool: ...


class Sms:
    def deliver(self, line: str) -> bool:
        print(f"  SMS: {line}")
        return True


class Email:
    def deliver(self, line: str) -> bool:
        print(f"  Email: {line}")
        return True


class App:
    """Giả lập máy khách hay ngủ: ba lần gửi mới tới một lần."""

    def __init__(self) -> None:
        self._count = 0

    def deliver(self, line: str) -> bool:
        self._count += 1
        arrived = self._count % 3 == 0
        print(f"  Ứng dụng: {line}{'' if arrived else ' (chưa tới)'}")
        return arrived


# [tin]
class PlainNotice:
    """Gửi một lần, trượt thì thôi."""

    def __init__(self, channel: Channel) -> None:
        self._channel = channel

    def send(self, text: str) -> None:
        self._channel.deliver(text)


class UrgentNotice:
    """Ghi chữ KHẨN, và gửi lại tới khi khách nhận được, tối đa ba lần."""

    def __init__(self, channel: Channel) -> None:
        self._channel = channel

    def send(self, text: str) -> None:
        # any dừng ngay ở lần đầu tiên trả về True.
        any(self._channel.deliver(f"KHẨN, {text}") for _ in range(3))
# [/tin]


if __name__ == "__main__":
    channels: list[Channel] = [Sms(), Email(), App()]

    print("Tin thường qua ba kênh")
    for c in channels:
        PlainNotice(c).send("tài xế đang tới")

    print("Tin khẩn qua ba kênh")
    for c in channels:
        UrgentNotice(c).send("quán hết món")
