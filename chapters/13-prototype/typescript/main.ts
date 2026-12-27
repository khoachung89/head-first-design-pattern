// Món Tới: đặt lại đơn cũ bằng Prototype. Chạy: node main.ts

// [dong]
// Món trong thực đơn không bao giờ đổi, nên các đơn cứ dùng chung.
type Dish = Readonly<{ name: string; price: number }>

type DishLine = { kind: 'dish'; dish: Dish; qty: number; notes: string[] }
type ComboLine = { kind: 'combo'; name: string; price: number; picks: Dish[] }
type Line = DishLine | ComboLine

// Dấu ... chỉ chép nông, nên mảng nào sửa được thì phải chép riêng.
function copyLine(line: Line): Line {
  switch (line.kind) {
    case 'dish':
      return { ...line, notes: [...line.notes] }
    case 'combo':
      return { ...line, picks: [...line.picks] }
  }
}
// [/dong]

type Order = { id: number; status: string; lines: Line[] }

// Chép các dòng, nhưng số đơn và trạng thái là chuyện của đơn mới.
function reorder(old: Order, newId: number): Order {
  return { id: newId, status: 'mới', lines: old.lines.map(copyLine) }
}

const lineTotal = (l: Line): number => (l.kind === 'dish' ? l.dish.price * l.qty : l.price)

function describeLine(l: Line): string {
  return l.kind === 'dish'
    ? `${l.qty} x ${l.dish.name} (${l.notes.join(', ')})`
    : `${l.name} (${l.picks.map((d) => d.name).join(' + ')})`
}

function describe(o: Order): string {
  const total = o.lines.reduce((sum, l) => sum + lineTotal(l), 0)
  return `số ${o.id}, ${o.status}, ${o.lines.map(describeLine).join(', ')}, tổng ${total}đ`
}

const bun: Dish = { name: 'Bún bò', price: 55_000 }
const com: Dish = { name: 'Cơm gà', price: 45_000 }
const tra: Dish = { name: 'Trà đá', price: 5_000 }
const cam: Dish = { name: 'Nước cam', price: 20_000 }

const old: Order = {
  id: 101,
  status: 'đã giao',
  lines: [
    { kind: 'dish', dish: bun, qty: 2, notes: ['ít cay'] },
    { kind: 'combo', name: 'Combo trưa', price: 65_000, picks: [com, tra] },
  ],
}
console.log(`Đơn cũ, trước: ${describe(old)}`)

const again = reorder(old, 205)
const first = again.lines[0] as DishLine
first.qty = 5
first.notes.push('nhiều bún')
const combo = again.lines[1] as ComboLine
combo.picks[1] = cam

console.log(`Đơn mới: ${describe(again)}`)
console.log(`Đơn cũ, sau: ${describe(old)}`)
const shared = first.dish === (old.lines[0] as DishLine).dish
console.log(`Hai đơn dùng chung món trong thực đơn: ${shared ? 'có' : 'không'}`)
