# Món Tới: luật khuyến mãi viết bằng câu ngắn, dùng Interpreter. Chạy: python main.py
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class Order:
    total: int
    km: int
    area: str
    rank: str


# Chỉ những trường có trong hai bảng này mới được viết trong luật.
NUMBERS = {"tổng": "total", "km": "km"}
TEXTS = {"khu": "area", "hạng": "rank"}


class Rule(Protocol):
    """Một luật, hoặc một mẩu của luật. Tất cả trả lời cùng một câu hỏi."""

    def matches(self, order: Order) -> bool: ...


@dataclass(frozen=True)
class AtLeast:
    field: str
    min: int

    def matches(self, order: Order) -> bool:
        return getattr(order, NUMBERS[self.field]) >= self.min


@dataclass(frozen=True)
class Is:
    field: str
    text: str

    def matches(self, order: Order) -> bool:
        return getattr(order, TEXTS[self.field]) == self.text


@dataclass(frozen=True)
class And:
    left: Rule
    right: Rule

    def matches(self, order: Order) -> bool:
        return self.left.matches(order) and self.right.matches(order)


@dataclass(frozen=True)
class Or:
    left: Rule
    right: Rule

    def matches(self, order: Order) -> bool:
        return self.left.matches(order) or self.right.matches(order)


class Parser:
    """
    luật      = nhóm { "hoặc" nhóm }
    nhóm      = điều kiện { "và" điều kiện }
    điều kiện = "(" luật ")" | trường ">=" số | trường "=" chữ
    """

    def __init__(self, sentence: str) -> None:
        self.words = sentence.replace("(", " ( ").replace(")", " ) ").split()
        self.at = 0                         # chữ sắp đọc

    def parse(self) -> Rule:
        rule = self.rule()
        if self.at < len(self.words):
            raise ValueError(f'thừa "{self.words[self.at]}"')
        return rule

    def rule(self) -> Rule:
        left = self.group()
        while self.take("hoặc"):
            left = Or(left, self.group())
        return left

    def group(self) -> Rule:
        left = self.condition()
        while self.take("và"):
            left = And(left, self.condition())
        return left

    def condition(self) -> Rule:
        if self.take("("):
            inside = self.rule()
            if not self.take(")"):
                raise ValueError("thiếu dấu )")
            return inside
        field, op, value = self.next(), self.next(), self.next()
        if field in NUMBERS and op == ">=":
            if not (value.isascii() and value.isdigit()):
                raise ValueError(f'"{value}" không phải là số')
            return AtLeast(field, int(value))
        if field in TEXTS and op == "=":
            return Is(field, value)
        raise ValueError(f'không hiểu "{field} {op}"')

    def take(self, word: str) -> bool:      # đúng chữ đang chờ thì đi tiếp
        if self.at == len(self.words) or self.words[self.at] != word:
            return False
        self.at += 1
        return True

    def next(self) -> str:
        if self.at == len(self.words):
            raise ValueError("câu chưa viết hết")
        self.at += 1
        return self.words[self.at - 1]


if __name__ == "__main__":
    a = Order(180_000, 2, "Q1", "thường")
    b = Order(120_000, 3, "Q3", "vàng")
    sentences = [                           # thật ra đọc từ cơ sở dữ liệu
        "tổng >= 150000 và khu = Q1",
        "hạng = vàng hoặc tổng >= 150000 và khu = Q1",
        "(hạng = vàng hoặc tổng >= 150000) và khu = Q1",
        "tuổi >= 18",
    ]
    for s in sentences:
        print(s)
        try:
            rule = Parser(s).parse()        # đọc một lần, dùng cho mọi đơn
        except ValueError as e:
            print(f"  luật sai: {e}")
            continue
        print("  đơn A:", "được giảm" if rule.matches(a) else "không")
        print("  đơn B:", "được giảm" if rule.matches(b) else "không")
