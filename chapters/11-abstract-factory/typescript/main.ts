// Món Tới ở hai nước: mỗi nước một bộ đồ đi cùng nhau. Chạy: node main.ts

type Address = { street: string; area: string; city: string; postcode?: string }

abstract class Invoice {
  protected readonly code: string
  protected items = 0
  total = 0

  constructor(code: string) {
    this.code = code
  }

  add(price: number): void {
    this.items++
    this.total += price
  }

  abstract text(): string
}

class VietnamInvoice extends Invoice {
  text(): string {
    return `Hóa đơn ${this.code}: ${this.items} món, tổng ${this.total}đ`
  }
}

class ThaiInvoice extends Invoice {
  text(): string {
    return `Receipt ${this.code}: ${this.items} items, total ${this.total} THB`
  }
}

// [bo]
// Nhà máy là một object chứa các hàm. Thiếu một hàm thì tsc báo lỗi.
type CountryKit = {
  askPayment(amount: number): string
  formatAddress(address: Address): string
  newInvoice(code: string): Invoice
}

const vietnam: CountryKit = {
  askPayment: (amount) => `Quét VietQR ${amount}đ`,
  formatAddress: (a) => `${a.street}, ${a.area}, ${a.city}`,
  newInvoice: (code) => new VietnamInvoice(code),
}

const thailand: CountryKit = {
  askPayment: (amount) => `Quét PromptPay ${amount} THB`,
  formatAddress: (a) => `${a.street}, ${a.area}, ${a.city} ${a.postcode}`,
  newInvoice: (code) => new ThaiInvoice(code),
}

// Nơi duy nhất gắn mã nước với bộ của nó.
const kits = { VN: vietnam, TH: thailand }
// [/bo]

// Không biết đây là nước nào, chỉ dùng đồ trong bộ.
function place(kit: CountryKit, code: string, to: Address, prices: number[]): void {
  const invoice = kit.newInvoice(code)
  for (const price of prices) invoice.add(price)

  console.log(`Giao tới ${kit.formatAddress(to)}`)
  console.log(`  ${kit.askPayment(invoice.total)}`)
  console.log(`  ${invoice.text()}`)
}

place(
  kits.VN,
  'D-41',
  { street: '12 Lê Lợi', area: 'phường Bến Thành', city: 'TP.HCM' },
  [65_000, 55_000],
)
place(
  kits.TH,
  'D-42',
  { street: '99 Sukhumvit Rd', area: 'Khlong Toei', city: 'Bangkok', postcode: '10110' },
  [120, 60],
)
