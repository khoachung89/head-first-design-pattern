// Món Tới: đọc đơn từ ba nguồn bằng một vòng lặp. Chạy: node main.ts

type Order = { code: string; total: number }
type Page = { orders: Order[]; next: number | null } // null nếu đây là trang cuối

const pages: Record<number, Page> = {
  1: { orders: [{ code: 'D1', total: 80_000 }, { code: 'D2', total: 95_000 }], next: 2 },
  2: { orders: [{ code: 'D3', total: 210_000 }, { code: 'D4', total: 55_000 }], next: 3 },
  3: { orders: [{ code: 'D5', total: 70_000 }], next: null },
}

// Giả lập API của đối tác. In ra mỗi lần bị gọi để thấy lúc nào trang được tải.
function fetchPage(number: number): Page {
  console.log(`  tải trang ${number}`)
  return pages[number]
}

// [bo-duyet]
// Đối tượng có hàm [Symbol.iterator] thì dùng được trong for...of.
// Dấu * biến hàm thành generator: mỗi yield đưa ra một đơn rồi tạm dừng.
const partner: Iterable<Order> = {
  *[Symbol.iterator]() {
    let number: number | null = 1
    while (number !== null) {
      const page: Page = fetchPage(number)
      yield* page.orders
      number = page.next
    }
  },
}
// [/bo-duyet]

// Một vòng lặp cho mọi nguồn đơn.
function report(name: string, orders: Iterable<Order>): void {
  let count = 0
  let sum = 0
  for (const order of orders) {
    count++
    sum += order.total
  }
  console.log(`${name}: ${count} đơn, ${sum}đ`)
}

function firstFrom(min: number, orders: Iterable<Order>): Order | undefined {
  for (const order of orders) {
    if (order.total >= min) return order // dừng ở đây, trang sau không bị tải
  }
  return undefined
}

const counter: Order[] = [{ code: 'T1', total: 90_000 }, { code: 'T2', total: 75_000 }]
const app = new Map<string, Order>([
  ['A1', { code: 'A1', total: 120_000 }],
  ['A2', { code: 'A2', total: 60_000 }],
])

report('Tại quầy', counter)
report('Trên app', app.values())
report('Đối tác', partner)

console.log('Tìm đơn đầu tiên từ 200000đ của đối tác')
console.log(`Thấy ${firstFrom(200_000, partner)?.code}`)
