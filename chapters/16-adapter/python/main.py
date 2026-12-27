# Món Tới: nối cổng thanh toán ViDuPay bằng Adapter. Chạy: python main.py
from enum import Enum
from typing import Protocol


class PayResult(Enum):
    OK = "thành công"
    NOT_ENOUGH = "không đủ tiền"
    FAILED = "thất bại"


class PaymentGateway(Protocol):
    """Hợp đồng do Món Tới viết: tiền là số nguyên đồng, kết quả có tên rõ ràng."""

    def charge(self, order: str, amount: int) -> PayResult: ...
    def refund(self, order: str, amount: int) -> PayResult: ...


class ViDuPayClient:
    """Thư viện của ViDuPay, giả lập. Món Tới không được sửa file này."""

    def __init__(self) -> None:
        self._paid: set[str] = set()

    def create_txn(self, ref: str, amount: str) -> int:
        code = 51 if int(amount) > 50_000_000 else 0    # thẻ thử chỉ có 500.000đ
        if code == 0:
            self._paid.add(ref)
        return self._log("createTxn", ref, amount, code)

    def reverse_txn(self, ref: str, amount: str) -> int:
        return self._log("reverseTxn", ref, amount, 0 if ref in self._paid else 91)

    def _log(self, name: str, ref: str, amount: str, code: int) -> int:
        print(f'  ViDuPay {name}({ref}, "{amount}") = {code}')
        return code


# [adapter]
class ViDuPayAdapter:
    # Mã nào không có trong bảng thì là thất bại, không bao giờ coi là thành công.
    _RESULTS = {0: PayResult.OK, 51: PayResult.NOT_ENOUGH}

    def __init__(self, client: ViDuPayClient) -> None:
        self._client = client

    def charge(self, order: str, amount: int) -> PayResult:
        return self._result(self._client.create_txn(order, self._money(amount)))

    def refund(self, order: str, amount: int) -> PayResult:
        return self._result(self._client.reverse_txn(order, self._money(amount)))

    @staticmethod
    def _money(amount: int) -> str:
        """ViDuPay muốn số tiền dạng chữ, đã nhân 100. Cả ứng dụng chỉ có dòng này biết."""
        return str(amount * 100)

    def _result(self, code: int) -> PayResult:
        return self._RESULTS.get(code, PayResult.FAILED)
# [/adapter]


class CashOnDelivery:
    """Tiền mặt do Món Tới tự viết, nên khớp hợp đồng ngay từ đầu."""

    def charge(self, order: str, amount: int) -> PayResult:
        return PayResult.OK

    def refund(self, order: str, amount: int) -> PayResult:
        return PayResult.OK


def show(what: str, result: PayResult) -> None:
    print(f"{what}: {result.value}")


if __name__ == "__main__":
    gateway: PaymentGateway = ViDuPayAdapter(ViDuPayClient())
    show("Thu đơn A1", gateway.charge("A1", 150_000))
    show("Thu đơn A2", gateway.charge("A2", 900_000))
    show("Hoàn đơn A1", gateway.refund("A1", 150_000))
    show("Hoàn đơn A9", gateway.refund("A9", 80_000))

    gateway = CashOnDelivery()              # khớp sẵn hợp đồng, không cần adapter
    show("Thu đơn A3", gateway.charge("A3", 60_000))
