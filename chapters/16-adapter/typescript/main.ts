// Món Tới: nối cổng thanh toán ViDuPay bằng Adapter. Chạy: node main.ts

type PayResult = 'thành công' | 'không đủ tiền' | 'thất bại'

// Hợp đồng do Món Tới viết: tiền là số nguyên đồng, kết quả có tên rõ ràng.
interface PaymentGateway {
  charge(order: string, amount: number): PayResult
  refund(order: string, amount: number): PayResult
}

// Thư viện của ViDuPay, giả lập. Món Tới không được sửa file này.
class ViDuPayClient {
  private readonly paid = new Set<string>()

  createTxn(ref: string, amount: string): number {
    const code = Number(amount) > 50_000_000 ? 51 : 0 // thẻ thử chỉ có 500.000đ
    if (code === 0) this.paid.add(ref)
    return this.log('createTxn', ref, amount, code)
  }

  reverseTxn(ref: string, amount: string): number {
    return this.log('reverseTxn', ref, amount, this.paid.has(ref) ? 0 : 91)
  }

  private log(name: string, ref: string, amount: string, code: number): number {
    console.log(`  ViDuPay ${name}(${ref}, "${amount}") = ${code}`)
    return code
  }
}

// [adapter]
// Một hàm nhận thứ lệch hình dạng, trả về đúng hợp đồng.
function adaptViDuPay(client: ViDuPayClient): PaymentGateway {
  // ViDuPay muốn số tiền dạng chữ, đã nhân 100. Cả ứng dụng chỉ có dòng này biết.
  const money = (amount: number) => String(amount * 100)

  const result = (code: number): PayResult => {
    if (code === 0) return 'thành công'
    if (code === 51) return 'không đủ tiền'
    return 'thất bại' // mã lạ thì không bao giờ coi là thành công
  }

  return {
    charge: (order, amount) => result(client.createTxn(order, money(amount))),
    refund: (order, amount) => result(client.reverseTxn(order, money(amount))),
  }
}
// [/adapter]

// Tiền mặt do Món Tới tự viết, nên khớp hợp đồng ngay từ đầu.
const cashOnDelivery: PaymentGateway = {
  charge: () => 'thành công',
  refund: () => 'thành công',
}

function print(what: string, result: PayResult): void {
  console.log(`${what}: ${result}`)
}

let gateway = adaptViDuPay(new ViDuPayClient())
print('Thu đơn A1', gateway.charge('A1', 150_000))
print('Thu đơn A2', gateway.charge('A2', 900_000))
print('Hoàn đơn A1', gateway.refund('A1', 150_000))
print('Hoàn đơn A9', gateway.refund('A9', 80_000))

gateway = cashOnDelivery // khớp sẵn hợp đồng, không cần adapter
print('Thu đơn A3', gateway.charge('A3', 60_000))
