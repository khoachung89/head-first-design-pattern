# Món Tới: doanh thu theo khu vực bằng Composite. Chạy: python main.py
from dataclasses import dataclass, field
from typing import Protocol


class Area(Protocol):
    """Hợp đồng chung. Lớp nào có đủ các hàm này thì tự khớp."""

    name: str

    def revenue(self) -> int: ...
    def shop_count(self) -> int: ...
    def show(self, indent: str = "") -> None: ...


@dataclass
class Shop:
    """Lá: không chứa ai, tự trả lời bằng số liệu của mình."""

    name: str
    sold: int

    def revenue(self) -> int:
        return self.sold

    def shop_count(self) -> int:
        return 1

    def show(self, indent: str = "") -> None:
        print(f"{indent}{self.name}: {self.sold}đ")


# [nhom]
@dataclass
class Group:
    """Nhóm: chứa quán hoặc nhóm khác, và không cần biết là loại nào."""

    name: str
    children: list[Area] = field(default_factory=list)

    def revenue(self) -> int:
        return sum(c.revenue() for c in self.children)      # hỏi lại đúng câu đó

    def shop_count(self) -> int:
        return sum(c.shop_count() for c in self.children)

    def show(self, indent: str = "") -> None:
        print(f"{indent}{self.name}: {self.revenue()}đ")
        for child in self.children:
            child.show(indent + "  ")
# [/nhom]


def report(a: Area) -> None:
    """Nhận quán hay nhóm đều được, vì chỉ dùng hợp đồng chung."""
    print(f"Báo cáo {a.name}: {a.revenue()}đ, {a.shop_count()} quán")


if __name__ == "__main__":
    market = Group("Chợ đêm", [
        Shop("Chè Bà Tư", 1_500_000),
        Shop("Bánh tráng Chị Năm", 2_500_000),
    ])
    bun_cha = Shop("Bún chả Anh Ba", 3_000_000)
    city = Group("TP.HCM", [
        Group("Quận 1", [
            Shop("Cơm tấm Dì Sáu", 4_000_000),
            Shop("Phở Cô Hạnh", 2_500_000),
            market,                         # nhóm nằm trong nhóm
        ]),
        Group("Quận 3", [bun_cha]),
    ])

    city.show()

    report(bun_cha)                         # một quán
    report(market)                          # một khu chợ
    report(Group("Cả nước", [               # thêm hẳn một cấp ở trên
        city,
        Group("Đà Nẵng", [Shop("Mì Quảng Cô Ba", 2_000_000)]),
    ]))
