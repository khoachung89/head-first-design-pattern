// Món Tới: tính phí giao bằng Strategy. Chạy: node main.ts

// [hop-dong]
// Hợp đồng là một kiểu hàm: nhận một đơn, trả về phí.
type ShippingFee = (order: Order) => number

// 12.000đ cho 2 km đầu, mỗi km sau đó thêm 5.000đ.
const byDistance: ShippingFee = (o) => 12_000 + 5_000 * Math.max(0, o.km - 2)

// Một giá cho mọi quãng đường. Hàm trả về nhớ con số amount.
const flatFee = (amount: number): ShippingFee => () => amount

// Miễn phí khi đơn từ 100.000đ, còn lại 10.000đ.
const memberFee: ShippingFee = (o) => (o.total >= 100_000 ? 0 : 10_000)
// [/hop-dong]

class Order {
  readonly total: number
  readonly km: number
  feeRule: ShippingFee

  constructor(total: number, km: number, feeRule: ShippingFee) {
    this.total = total
    this.km = km
    this.feeRule = feeRule
  }

  get fee(): number {
    return this.feeRule(this) // giao việc tính cho hàm đang giữ
  }

  get toPay(): number {
    return this.total + this.fee
  }
}

function print(name: string, o: Order): void {
  console.log(`${name}: phí ${o.fee}đ, khách trả ${o.toPay}đ`)
}

const order = new Order(120_000, 4, byDistance)
print('Theo quãng đường', order)

order.feeRule = flatFee(15_000) // khu mới mở: đồng giá
print('Đồng giá', order)

order.feeRule = memberFee // khách là hội viên
print('Hội viên', order)

order.feeRule = (o) => 8_000 * o.km // trời mưa
print('Trời mưa', order)
