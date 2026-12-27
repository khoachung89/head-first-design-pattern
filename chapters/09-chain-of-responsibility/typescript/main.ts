// Món Tới: kiểm tra đơn bằng một chuỗi bước. Chạy: node main.ts

type Order = {
  code: string
  items: number
  hour: number
  area: string
  voucher?: string
}

// [buoc]
type Reply = { ok: true } | { ok: false; why: string }
type Step = (order: Order, next: () => Reply) => Reply

const no = (why: string): Reply => ({ ok: false, why })

const notEmpty: Step = (o, next) => (o.items === 0 ? no('giỏ đang trống') : next())

const openBetween = (from: number, to: number): Step => (o, next) =>
  o.hour < from || o.hour >= to ? no('quán đã đóng cửa') : next()

const inArea = (...areas: string[]): Step => (o, next) =>
  areas.includes(o.area) ? next() : no('ngoài vùng giao')
// [/buoc]

const useVoucher = (live: Set<string>): Step => (o, next) => {
  if (!o.voucher) return next()
  if (!live.has(o.voucher)) return no(`voucher ${o.voucher} không còn dùng được`)
  const reply = next()
  if (reply.ok) live.delete(o.voucher) // chỉ trừ khi đơn thật sự được nhận
  return reply
}

// Không chặn ai. Đứng đầu chuỗi nên thấy câu trả lời cuối cùng của mọi đơn.
const log: Step = (o, next) => {
  const reply = next()
  console.log(`${o.code}: ${reply.ok ? 'nhận đơn' : `từ chối, ${reply.why}`}`)
  return reply
}

// Chạy bước thứ i, đưa cho nó một hàm để gọi bước i + 1. Hết chuỗi thì nhận đơn.
function chain(...steps: Step[]): (order: Order) => Reply {
  const run = (order: Order, i: number): Reply =>
    i === steps.length ? { ok: true } : steps[i](order, () => run(order, i + 1))
  return (order) => run(order, 0)
}

const live = new Set(['GIAM20']) // voucher còn dùng được

const delivery = chain(
  log,
  notEmpty,
  openBetween(7, 22),
  inArea('Quận 1', 'Quận 3'),
  useVoucher(live),
)
delivery({ code: 'D-21', items: 0, hour: 12, area: 'Quận 1' })
delivery({ code: 'D-22', items: 2, hour: 23, area: 'Quận 1' })
delivery({ code: 'D-23', items: 2, hour: 12, area: 'Thủ Đức', voucher: 'GIAM20' })
delivery({ code: 'D-23', items: 2, hour: 12, area: 'Quận 3', voucher: 'GIAM20' }) // sửa địa chỉ
delivery({ code: 'D-24', items: 2, hour: 12, area: 'Quận 1', voucher: 'TET' })

// Khách tự tới lấy: cùng các bước, chỉ bỏ vùng giao.
const pickup = chain(log, notEmpty, openBetween(7, 22), useVoucher(live))
pickup({ code: 'D-25', items: 1, hour: 12, area: 'Thủ Đức' })
