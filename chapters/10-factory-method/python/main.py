# Món Tới: gửi tin bằng Factory Method. Chạy: python main.py
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import ClassVar, Protocol


class Channel(Protocol):
    limit: ClassVar[int]                    # số ký tự tối đa của một tin

    def deliver(self, text: str) -> bool:
        """Trả về False khi gửi hỏng."""
        ...


@dataclass
class SmsChannel:
    limit: ClassVar[int] = 70               # một tin SMS có dấu dài tối đa 70 ký tự
    sender: str
    line: int

    def deliver(self, text: str) -> bool:
        if self.line == 1:                  # giả lập: đường truyền đầu tiên bận
            print("  SMS đường 1: bận")
            return False
        print(f"  SMS từ {self.sender}: {text}")
        return True


@dataclass
class EmailChannel:
    limit: ClassVar[int] = 10_000
    sender: str

    def deliver(self, text: str) -> bool:
        print(f"  Email từ {self.sender}: {text}")
        return True


class AppChannel:
    limit: ClassVar[int] = 45               # vừa một dòng trên màn hình khóa

    def deliver(self, text: str) -> bool:
        print(f"  Thông báo trên app: {text}")
        return True


class Notifier(ABC):
    @abstractmethod
    def create_channel(self) -> Channel:
        """Factory method: lớp cha gọi, lớp con quyết định tạo kênh nào."""

    def send(self, text: str) -> None:
        for _ in range(2):
            channel = self.create_channel()  # kênh hỏng thì bỏ, mỗi lần một kênh mới
            if channel.deliver(shorten(text, channel.limit)):
                return
        print("  Không gửi được, chuyển cho tổng đài")


def shorten(text: str, limit: int) -> str:
    return text if len(text) <= limit else text[: limit - 3] + "..."


class SmsNotifier(Notifier):
    def __init__(self) -> None:
        self.opened = 0

    def create_channel(self) -> Channel:
        self.opened += 1
        return SmsChannel("MONTOI", self.opened)


class EmailNotifier(Notifier):
    def create_channel(self) -> Channel:
        return EmailChannel("donhang@montoi.example")


# [bang]
class AppNotifier(Notifier):
    create_channel = AppChannel             # lớp cũng là thứ gọi được để tạo đối tượng


# Simple factory: việc chọn lớp chỉ là một bảng tra, vì lớp cũng là một giá trị.
NOTIFIERS: dict[str, type[Notifier]] = {
    "sms": SmsNotifier,
    "email": EmailNotifier,
    "app": AppNotifier,
}
# [/bang]


if __name__ == "__main__":
    text = (
        "Đơn D-31 còn khoảng 5 phút nữa tới. "
        "Tài xế Nam sẽ chờ ở sảnh tòa B, bạn xuống nhận giúp nhé."
    )
    for choice in ("sms", "email", "app"):
        print("Khách chọn", choice)
        NOTIFIERS[choice]().send(text)
