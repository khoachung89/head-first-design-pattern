# Món Tới: mười nghìn ghim, bốn biểu tượng dùng chung. Chạy: python main.py
from dataclasses import dataclass
from functools import cache


# [chung]
@dataclass(frozen=True, slots=True)
class Icon:
    """Phần dùng chung. frozen chặn việc gán lại, bytes thì không sửa được."""
    kind: str
    dots: bytes

    def draw_at(self, x: int, y: int, selected: bool) -> str:
        # Vị trí và viền là chuyện của từng ghim, nên đưa vào lúc vẽ.
        return f"biểu tượng {self.kind} tại ({x}, {y}){', viền đậm' if selected else ''}"


@cache
def icon_of(kind: str) -> Icon:
    """@cache nhớ kết quả theo kind, nên mỗi loại chỉ được tạo một lần."""
    return Icon(kind, bytes(32 * 32))       # thật ra thì tải hình ở đây
# [/chung]


@dataclass(frozen=True, slots=True)         # slots: mỗi ghim khỏi mang theo một dict riêng
class Pin:
    name: str
    x: int
    y: int
    icon: Icon

    def draw(self, selected: bool = False) -> str:
        return f"{self.name}: {self.icon.draw_at(self.x, self.y, selected)}"


if __name__ == "__main__":
    kinds = ["Cơm", "Phở", "Bánh mì", "Chay"]
    pins = [Pin(f"Quán {i}", i, 2 * i, icon_of(kinds[i % 4])) for i in range(10_000)]

    # Gom theo id để đếm đối tượng thật sự khác nhau, không phải đếm giá trị.
    icons = {id(p.icon): p.icon for p in pins}.values()
    print(f"Số ghim: {len(pins)}")
    print(f"Số biểu tượng: {len(icons)}")
    print(f"Điểm màu trong bộ nhớ: {sum(len(i.dots) for i in icons)}")

    print(pins[1].draw())
    print(pins[5].draw(selected=True))      # khách đang chạm vào ghim này
    print(pins[9].draw())
    shared = pins[1].icon is pins[5].icon
    print(f"Ghim 1 và ghim 5 chung biểu tượng: {'có' if shared else 'không'}")
