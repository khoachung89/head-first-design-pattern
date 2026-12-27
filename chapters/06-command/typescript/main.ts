// Món Tới: sửa đơn có hoàn tác và làm lại bằng Command. Chạy: node main.ts

// Nơi làm thật: đơn hàng không biết gì về mệnh lệnh hay lịch sử.
class Order {
  #dishes = new Map<string, number>()
  note = ''

  quantity(dish: string): number {
    return this.#dishes.get(dish) ?? 0
  }
  set(dish: string, qty: number): void {
    this.#dishes.set(dish, qty) // số 0 là không có món
  }
  toString(): string {
    const list = [...this.#dishes].filter(([, n]) => n > 0).map(([d, n]) => `${d} ${n}`)
    return list.join(', ') + (this.note ? ` (${this.note})` : '')
  }
}

// [menh-lenh]
// Hàm run làm việc rồi trả về đúng cái hàm để quay lại.
type Undo = () => void
type Command = { name: string; run: () => Undo }

const setQuantity = (order: Order, dish: string, qty: number): Command => ({
  name: `đổi ${dish} thành ${qty}`,
  run() {
    const old = order.quantity(dish) // hàm trả về nhớ giúp số cũ
    order.set(dish, qty)
    return () => order.set(dish, old)
  },
})

const addDish = (order: Order, dish: string, qty: number): Command => ({
  name: `thêm ${qty} ${dish}`,
  run: () => setQuantity(order, dish, order.quantity(dish) + qty).run(),
})

const setNote = (order: Order, note: string): Command => ({
  name: `ghi chú: ${note}`,
  run() {
    const old = order.note
    order.note = note
    return () => {
      order.note = old
    }
  },
})

// Nhiều mệnh lệnh gộp thành một, nên hoàn tác một lần là hết.
const macro = (name: string, ...steps: Command[]): Command => ({
  name,
  run() {
    const undos = steps.map((step) => step.run())
    return () => undos.reverse().forEach((undo) => undo()) // lùi từ việc cuối
  },
})
// [/menh-lenh]

// Nơi bấm nút. Nó không biết mệnh lệnh nào làm việc gì.
class History {
  #done: { command: Command; undo: Undo }[] = []
  #undone: Command[] = []

  run(command: Command): void {
    this.#done.push({ command, undo: command.run() })
    this.#undone = [] // đã rẽ sang hướng khác, hết đường làm lại
  }
  undo(): void {
    const last = this.#done.pop()
    if (!last) return
    last.undo()
    this.#undone.push(last.command)
  }
  redo(): void {
    const command = this.#undone.pop()
    if (command) this.#done.push({ command, undo: command.run() })
  }
  toString(): string {
    return this.#done.map(({ command }) => command.name).join(' | ')
  }
}

const order = new Order()
const history = new History()

history.run(addDish(order, 'Phở', 2))
history.run(addDish(order, 'Trà đá', 3))
history.run(setQuantity(order, 'Trà đá', 5))
console.log(`Sau 3 lần sửa: ${order}`)

history.undo()
console.log(`Hoàn tác: ${order}`)
history.undo()
console.log(`Hoàn tác: ${order}`)
history.redo()
console.log(`Làm lại: ${order}`)

history.run(
  macro(
    'Suất gia đình', // một nút, ba việc
    addDish(order, 'Cơm gà', 4),
    addDish(order, 'Canh chua', 1),
    setNote(order, 'thêm 4 chén'),
  ),
)
console.log(`Suất gia đình: ${order}`)
history.undo()
console.log(`Hoàn tác: ${order}`)
console.log(`Nhật ký: ${history}`)
