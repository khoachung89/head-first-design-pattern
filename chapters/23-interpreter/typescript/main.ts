// Món Tới: luật khuyến mãi viết bằng câu ngắn, dùng Interpreter. Chạy: node main.ts

type Order = { total: number; km: number; area: string; rank: string }

// Chỉ những trường có trong hai bảng này mới được viết trong luật.
const numbers = new Map<string, 'total' | 'km'>([['tổng', 'total'], ['km', 'km']])
const texts = new Map<string, 'area' | 'rank'>([['khu', 'area'], ['hạng', 'rank']])

// [luat]
// Cây luật chỉ là dữ liệu, nên cất được thành JSON.
type Rule =
  | { kind: 'atLeast'; field: 'total' | 'km'; min: number }
  | { kind: 'is'; field: 'area' | 'rank'; text: string }
  | { kind: 'and' | 'or'; left: Rule; right: Rule }

function matches(rule: Rule, order: Order): boolean {
  switch (rule.kind) {
    case 'atLeast':
      return order[rule.field] >= rule.min
    case 'is':
      return order[rule.field] === rule.text
    case 'and':
      return matches(rule.left, order) && matches(rule.right, order)
    case 'or':
      return matches(rule.left, order) || matches(rule.right, order)
  }
}
// [/luat]

// luật      = nhóm { "hoặc" nhóm }
// nhóm      = điều kiện { "và" điều kiện }
// điều kiện = "(" luật ")" | trường ">=" số | trường "=" chữ
function parse(sentence: string): Rule {
  const words = sentence.replace(/[()]/g, ' $& ').trim().split(/\s+/)
  let at = 0 // chữ sắp đọc

  const take = (word: string): boolean => {
    if (words[at] !== word) return false
    at++
    return true
  }
  const next = (): string => {
    if (at === words.length) throw new Error('câu chưa viết hết')
    return words[at++]
  }

  function rule(): Rule {
    let left = group()
    while (take('hoặc')) left = { kind: 'or', left, right: group() }
    return left
  }
  function group(): Rule {
    let left = condition()
    while (take('và')) left = { kind: 'and', left, right: condition() }
    return left
  }
  function condition(): Rule {
    if (take('(')) {
      const inside = rule()
      if (!take(')')) throw new Error('thiếu dấu )')
      return inside
    }
    const [name, op, value] = [next(), next(), next()]
    const number = numbers.get(name)
    if (number && op === '>=') {
      if (!/^\d+$/.test(value)) throw new Error(`"${value}" không phải là số`)
      return { kind: 'atLeast', field: number, min: Number(value) }
    }
    const text = texts.get(name)
    if (text && op === '=') return { kind: 'is', field: text, text: value }
    throw new Error(`không hiểu "${name} ${op}"`)
  }

  const whole = rule()
  if (at < words.length) throw new Error(`thừa "${words[at]}"`)
  return whole
}

const a: Order = { total: 180_000, km: 2, area: 'Q1', rank: 'thường' }
const b: Order = { total: 120_000, km: 3, area: 'Q3', rank: 'vàng' }

const sentences = [
  // thật ra đọc từ cơ sở dữ liệu
  'tổng >= 150000 và khu = Q1',
  'hạng = vàng hoặc tổng >= 150000 và khu = Q1',
  '(hạng = vàng hoặc tổng >= 150000) và khu = Q1',
  'tuổi >= 18',
]

for (const s of sentences) {
  console.log(s)
  try {
    const rule = parse(s) // đọc một lần, dùng cho mọi đơn
    console.log(`  đơn A: ${matches(rule, a) ? 'được giảm' : 'không'}`)
    console.log(`  đơn B: ${matches(rule, b) ? 'được giảm' : 'không'}`)
  } catch (e) {
    console.log(`  luật sai: ${(e as Error).message}`)
  }
}
