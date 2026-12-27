// Món Tới: tính thuế và in nhãn bếp, dùng union thay cho Visitor. Chạy: node main.ts

// [viec]
type Dish = { kind: 'dish'; name: string; price: number }
type Drink = { kind: 'drink'; name: string; price: number }
type Combo = { kind: 'combo'; name: string; parts: Line[] }
type Line = Dish | Drink | Combo

// Nếu còn sót một loại, kiểu của line ở default không phải never và tsc báo lỗi.
function missing(line: never): never {
  throw new Error(`Chưa xử lý loại dòng: ${JSON.stringify(line)}`)
}

// Món ăn 8%, đồ uống 10%, combo tính theo từng phần bên trong.
function tax(line: Line): number {
  switch (line.kind) {
    case 'dish':
      return Math.floor((line.price * 8) / 100)
    case 'drink':
      return Math.floor((line.price * 10) / 100)
    case 'combo':
      return line.parts.reduce((sum, part) => sum + tax(part), 0)
    default:
      return missing(line)
  }
}
// [/viec]

// Nhãn dán lên món: ai phải làm gì.
function kitchenLabel(line: Line): string {
  switch (line.kind) {
    case 'dish':
      return `bếp nấu ${line.name}`
    case 'drink':
      return `quầy pha ${line.name}`
    case 'combo':
      return line.parts.map(kitchenLabel).join(' + ')
    default:
      return missing(line)
  }
}

function portions(line: Line): number {
  switch (line.kind) {
    case 'dish':
    case 'drink':
      return 1
    case 'combo':
      return line.parts.reduce((sum, part) => sum + portions(part), 0)
    default:
      return missing(line)
  }
}

const order: Line[] = [
  { kind: 'dish', name: 'Cơm tấm', price: 50_000 },
  { kind: 'drink', name: 'Trà đào', price: 30_000 },
  {
    kind: 'combo',
    name: 'Combo trưa',
    parts: [
      { kind: 'dish', name: 'Phở bò', price: 60_000 },
      { kind: 'drink', name: 'Trà đá', price: 10_000 },
    ],
  },
]

for (const line of order) {
  console.log(`${line.name}: thuế ${tax(line)}đ, nhãn: ${kitchenLabel(line)}`)
}
console.log(`Tổng thuế: ${order.reduce((sum, line) => sum + tax(line), 0)}đ`)
console.log(`Số phần phải làm: ${order.reduce((sum, line) => sum + portions(line), 0)}`)
