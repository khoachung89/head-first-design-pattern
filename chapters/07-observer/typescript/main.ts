// Món Tới: báo tin đổi trạng thái đơn bằng Observer. Chạy: node main.ts

// [don]
type StatusListener = (order: Order, status: string) => void

class Order {
  readonly code: string
  readonly total: number
  #status = 'mới'
  #listeners = new Set<StatusListener>()

  constructor(code: string, total: number) {
    this.code = code
    this.total = total
  }

  // Trả về một hàm: gọi nó thì thôi nghe.
  subscribe(listener: StatusListener): () => void {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  setStatus(status: string): void {
    if (status === this.#status) return // không có gì mới thì im lặng
    this.#status = status
    console.log(`${this.code}: ${status}`)
    for (const listener of [...this.#listeners]) { // chép ra: có người thêm bớt giữa chừng
      try {
        listener(this, status)
      } catch (e) { // một người hỏng, người khác vẫn nghe
        console.log(`  Ghi lỗi: ${(e as Error).message}`)
      }
    }
  }
}
// [/don]

class CustomerApp {
  online = true

  // Viết dạng mũi tên để this không bị mất khi truyền app.onChange đi nơi khác.
  onChange: StatusListener = (_order, status) => {
    if (!this.online) throw new Error('app khách mất kết nối')
    console.log(`  App khách: ${status}`)
  }
}

// Mỗi 10.000đ được 1 điểm, chỉ cộng khi đơn hoàn tất.
class LoyaltyPoints {
  total = 0

  onChange: StatusListener = (order, status) => {
    if (status !== 'hoàn tất') return
    const earned = Math.floor(order.total / 10_000) // cần thêm số tiền thì hỏi lại đơn
    this.total += earned
    console.log(`  Điểm thưởng: +${earned}`)
  }
}

const order = new Order('DH01', 120_000)
const app = new CustomerApp()
const points = new LoyaltyPoints()

order.subscribe(app.onChange)
// Bếp chỉ có một dòng nên viết tại chỗ. Giữ lại thứ dùng để thôi nghe.
const kitchenLeaves = order.subscribe((_order, status) => console.log(`  Màn hình bếp: ${status}`))
order.subscribe(points.onChange)

order.setStatus('đang nấu')
order.setStatus('đang giao')

console.log('Bếp xong việc, thôi nghe')
kitchenLeaves()

app.online = false // điện thoại khách mất mạng
order.setStatus('hoàn tất')
console.log(`Tổng điểm: ${points.total}`)
