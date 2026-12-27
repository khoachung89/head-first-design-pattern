// Món Tới: vòng đời đơn hàng bằng State. Chạy: node main.ts

// [trang-thai]
// Trạng thái là một object. Hàm nào không có nghĩa là không cho phép.
type OrderState = {
  readonly name: string
  accept?(): OrderState
  handOver?(driver: string): OrderState
  complete?(): OrderState
  cancel?(order: Order): OrderState
}

const fresh: OrderState = {
  name: 'mới',
  accept: () => cooking,
  cancel(order) {
    order.refund(order.total) // chưa nấu gì: trả đủ
    return cancelled
  },
}

const cooking: OrderState = {
  name: 'đang nấu',
  handOver: (driver) => delivering(driver),
  cancel(order) {
    order.refund(order.total / 2) // quán đã tốn nguyên liệu
    return cancelled
  },
}

// Chỉ lúc đang giao mới có tài xế, nên trạng thái này là một hàm nhận tên tài xế.
const delivering = (driver: string): OrderState => ({
  name: `đang giao (${driver})`,
  complete: () => done,
})

const done: OrderState = { name: 'hoàn tất' }
const cancelled: OrderState = { name: 'đã hủy' }
// [/trang-thai]

class Order {
  readonly total: number
  #refunded = 0
  #state: OrderState = fresh // luôn có đúng một trạng thái

  constructor(total: number) {
    this.total = total
  }

  refund(amount: number): void {
    this.#refunded += amount
  }

  // Trạng thái không có hàm này thì ?. cho ra undefined, và ta từ chối.
  accept(): void {
    this.#state = this.#state.accept?.() ?? this.#refuse('nhận')
  }
  handOver(driver: string): void {
    this.#state = this.#state.handOver?.(driver) ?? this.#refuse('giao tài xế')
  }
  complete(): void {
    this.#state = this.#state.complete?.() ?? this.#refuse('hoàn tất')
  }
  cancel(): void {
    this.#state = this.#state.cancel?.(this) ?? this.#refuse('hủy')
  }

  #refuse(action: string): never {
    throw new Error(`đơn ${this.#state.name} thì không thể ${action}`)
  }

  toString(): string {
    return this.#state.name + (this.#refunded > 0 ? `, hoàn lại ${this.#refunded}đ` : '')
  }
}

function step(label: string, order: Order, action: () => void): void {
  try {
    action()
    console.log(`  ${label}: ${order}`)
  } catch (e) {
    console.log(`  ${label}: từ chối, ${(e as Error).message}`)
  }
}

const first = new Order(120_000)
console.log(`Đơn 1: ${first}`)
step('Nhận đơn', first, () => first.accept())
step('Giao tài xế', first, () => first.handOver('Tú'))
step('Hủy', first, () => first.cancel())
step('Hoàn tất', first, () => first.complete())

const second = new Order(120_000)
console.log(`Đơn 2: ${second}`)
step('Nhận đơn', second, () => second.accept())
step('Hủy', second, () => second.cancel())
step('Hoàn tất', second, () => second.complete())
