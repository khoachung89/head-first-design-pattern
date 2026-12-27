// Món Tới: mười nghìn ghim, bốn biểu tượng dùng chung. Chạy: node main.ts

// Phần dùng chung. Dấu # khiến bên ngoài không đọc cũng không sửa được.
class Icon {
  readonly #kind: string
  readonly #dots = new Uint32Array(32 * 32) // thật ra thì tải hình ở đây

  constructor(kind: string) {
    this.#kind = kind
  }

  get size(): number {
    return this.#dots.length
  }

  // Vị trí và viền là chuyện của từng ghim, nên đưa vào lúc vẽ.
  drawAt(x: number, y: number, selected: boolean): string {
    return `biểu tượng ${this.#kind} tại (${x}, ${y})${selected ? ', viền đậm' : ''}`
  }
}

// [ke]
// Nơi duy nhất tạo biểu tượng. Loại nào có rồi thì đưa lại cái cũ.
const shelf = new Map<string, Icon>()

function iconOf(kind: string): Icon {
  let icon = shelf.get(kind)
  if (!icon) {
    icon = new Icon(kind)
    shelf.set(kind, icon)
  }
  return icon
}
// [/ke]

type Pin = Readonly<{ name: string; x: number; y: number; icon: Icon }>

const draw = (p: Pin, selected = false): string =>
  `${p.name}: ${p.icon.drawAt(p.x, p.y, selected)}`

const kinds = ['Cơm', 'Phở', 'Bánh mì', 'Chay']
const pins: Pin[] = Array.from({ length: 10_000 }, (_, i) => ({
  name: `Quán ${i}`,
  x: i,
  y: 2 * i,
  icon: iconOf(kinds[i % 4]!),
}))

const dots = [...shelf.values()].reduce((sum, icon) => sum + icon.size, 0)
console.log(`Số ghim: ${pins.length}`)
console.log(`Số biểu tượng: ${shelf.size}`)
console.log(`Điểm màu trong bộ nhớ: ${dots}`)

console.log(draw(pins[1]!))
console.log(draw(pins[5]!, true)) // khách đang chạm vào ghim này
console.log(draw(pins[9]!))
const shared = pins[1]!.icon === pins[5]!.icon
console.log(`Ghim 1 và ghim 5 chung biểu tượng: ${shared ? 'có' : 'không'}`)
