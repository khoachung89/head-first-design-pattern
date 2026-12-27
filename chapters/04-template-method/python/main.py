# Món Tới: báo cáo cuối ngày bằng Template Method. Chạy: python main.py
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import final


@dataclass(frozen=True)
class Order:
    code: str
    total: int
    cancelled: bool = False


# [khung]
class DailyReport(ABC):
    @final  # chỉ công cụ kiểm tra kiểu mới nhắc, lúc chạy Python không cấm
    def export(self, orders: list[Order]) -> str:
        sold = [o for o in orders if not o.cancelled]
        lines = [
            self.header(),
            *(self.row(o) for o in sold),
            self.total(sum(o.total for o in sold)),
        ]
        if note := self.note(len(orders) - len(sold)):
            lines.append(note)
        return "\n".join(lines)

    # Ba bước bắt buộc: lớp con thiếu một bước thì không tạo được đối tượng.
    @abstractmethod
    def header(self) -> str: ...

    @abstractmethod
    def row(self, o: Order) -> str: ...

    @abstractmethod
    def total(self, amount: int) -> str: ...

    def note(self, cancelled: int) -> str:
        """Bước tùy chọn: mặc định không ghi chú gì."""
        return ""
# [/khung]


class TextReport(DailyReport):
    """Tin nhắn cho chủ quán đọc, nên nói rõ có đơn hủy."""

    def header(self) -> str:
        return "Báo cáo cuối ngày"

    def row(self, o: Order) -> str:
        return f"{o.code}  {o.total}đ"

    def total(self, amount: int) -> str:
        return f"Tổng: {amount}đ"

    def note(self, cancelled: int) -> str:
        return f"Không tính {cancelled} đơn hủy" if cancelled else ""


class CsvReport(DailyReport):
    """File cho phần mềm kế toán, thêm một dòng lạ là đọc lỗi, nên không ghi chú."""

    def header(self) -> str:
        return "ma,tien"

    def row(self, o: Order) -> str:
        return f"{o.code},{o.total}"

    def total(self, amount: int) -> str:
        return f"tong,{amount}"


class HtmlReport(DailyReport):
    """Bảng trên trang quản lý, thêm sau cùng."""

    def header(self) -> str:
        return "<table>"

    def row(self, o: Order) -> str:
        return f"<tr><td>{o.code}</td><td>{o.total}đ</td></tr>"

    def total(self, amount: int) -> str:
        return f"<tr><th>Tổng</th><th>{amount}đ</th></tr></table>"


if __name__ == "__main__":
    orders = [
        Order("DH01", 120_000),
        Order("DH02", 85_000, cancelled=True),  # khách đã hủy
        Order("DH03", 64_000),
    ]
    for report in (TextReport(), CsvReport(), HtmlReport()):
        print(report.export(orders))
        print("---")
