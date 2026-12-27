// Món Tới: lưu nháp giỏ hàng và quay lại bằng Memento. Chạy: node main.ts

type Item = Readonly<{ name: string; price: number }>
type Voucher = Readonly<{ code: string; amount: number }>

// [gio]
class Cart {
  #items: readonly Item[] = []
  note = ''
  voucher: Voucher | null = null

  // Bản nháp là một hàm nhớ sẵn trạng thái cũ. Người giữ chỉ gọi được, không xem được.
  save(): () => void {
    const [items, note, voucher] = [this.#items, this.note, this.voucher]
    return () => {
      this.#items = items
      this.note = note
      this.voucher = voucher
    }
  }

  // Mỗi lần sửa tạo mảng mới, nên mảng mà bản nháp đang giữ không bao giờ đổi.
  add(item: Item): void {
    this.#items = [...this.#items, item]
  }

  remove(name: string): void {
    this.#items = this.#items.filter((i) => i.name !== name)
  }
  // [/gio]

  get toPay(): number {
    const sum = this.#items.reduce((total, i) => total + i.price, 0)
    return Math.max(0, sum - (this.voucher?.amount ?? 0))
  }

  toString(): string {
    const names = this.#items.map((i) => i.name).join(', ')
    return `${names} | ${this.note} | ${this.voucher?.code ?? 'không mã'} | ${this.toPay}đ`
  }
}

// Người giữ: cất và trả lại đúng thứ tự.
class Drafts {
  #stack: (() => void)[] = []
  #max: number

  constructor(max: number) {
    this.#max = max
  }

  push(draft: () => void): void {
    if (this.#stack.length === this.#max) this.#stack.shift() // đầy thì bỏ bản cũ nhất
    this.#stack.push(draft)
  }

  pop(): (() => void) | undefined {
    return this.#stack.pop()
  }
}

const cart = new Cart()
const drafts = new Drafts(20)
cart.add({ name: 'Cơm tấm', price: 50_000 })
cart.add({ name: 'Trà đào', price: 30_000 })
cart.note = 'ít cay'
cart.voucher = { code: 'TRUA20', amount: 20_000 }
console.log(`Ban đầu:   ${cart}`)

drafts.push(cart.save())
cart.add({ name: 'Lẩu bò', price: 250_000 })
console.log(`Sửa lần 1: ${cart}`)

drafts.push(cart.save())
cart.remove('Trà đào')
cart.voucher = null
console.log(`Sửa lần 2: ${cart}`)

for (let restore = drafts.pop(); restore; restore = drafts.pop()) {
  restore()
  console.log(`Quay lại:  ${cart}`)
}
