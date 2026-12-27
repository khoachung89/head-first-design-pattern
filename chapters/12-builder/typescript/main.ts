// Món Tới: đơn nhiều phần tùy chọn, TypeScript dùng object literal. Chạy: node main.ts

type Line = { dish: string; price: number; qty: number }

// [don]
// Dấu ? là phần tùy chọn. Trình soạn thảo gợi ý tên, tsc báo lỗi khi viết sai tên.
type OrderInput = {
  address: string
  lines: Line[]
  note?: string
  time?: string
  voucher?: string
  utensils?: boolean
  giftTo?: string
}
type Order = Readonly<Omit<OrderInput, 'lines'>> & { readonly lines: readonly Line[] }

// Cửa duy nhất để có một Order hợp lệ, giống vai của build().
function createOrder(input: OrderInput): Order {
  if (input.lines.length === 0) throw new Error('đơn chưa có món nào')
  if (input.voucher && subtotal(input.lines) < 100_000) {
    throw new Error(`mã ${input.voucher} cần đơn từ 100000đ`)
  }
  return Object.freeze({ ...input, lines: Object.freeze([...input.lines]) })
}
// [/don]

function subtotal(lines: readonly Line[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.qty, 0)
}

function describe(o: Order): string {
  const parts = o.lines.map((l) => `${l.qty} x ${l.dish}`)
  if (o.note) parts.push(`ghi chú: ${o.note}`)
  if (o.time) parts.push(`giao lúc ${o.time}`)
  if (o.utensils) parts.push('có dụng cụ')
  if (o.giftTo) parts.push(`quà cho ${o.giftTo}`)
  const toPay = subtotal(o.lines) - (o.voucher ? 20_000 : 0)
  return `${parts.join(', ')} | giao tới ${o.address} | trả ${toPay}đ`
}

// Công thức dựng sẵn chỉ là một hàm. Phần thêm bớt đi sau nên thắng phần có sẵn.
function officeLunch(address: string, people: number, extra: Partial<OrderInput> = {}): Order {
  const lines = [{ dish: 'Cơm gà', price: 45_000, qty: people }]
  return createOrder({ address, lines, time: '11:30', utensils: true, ...extra })
}

function show(name: string, make: () => Order): void {
  try {
    console.log(`${name}: ${describe(make())}`)
  } catch (e) {
    console.log(`${name}: không tạo được, ${(e as Error).message}`)
  }
}

const pho: Line = { dish: 'Phở bò', price: 60_000, qty: 2 }
const tra: Line = { dish: 'Trà đá', price: 5_000, qty: 1 }

show('Đơn gọn', () => createOrder({ address: '12 Lê Lợi', lines: [pho] }))

// [dung]
show('Đơn đủ thứ', () =>
  createOrder({
    address: '12 Lê Lợi',
    lines: [pho, tra],
    voucher: 'GIAM20',
    note: 'Ít hành',
    time: '18:30',
    utensils: true,
    giftTo: 'Lan',
  }))
// [/dung]

show('Cơm trưa', () => officeLunch('99 Hai Bà Trưng', 10, { note: 'Để ở lễ tân' }))

show('Quên món', () => createOrder({ address: '12 Lê Lợi', lines: [], note: 'Ít hành' }))
show('Đơn nhỏ', () => createOrder({ address: '12 Lê Lợi', lines: [tra], voucher: 'GIAM20' }))
