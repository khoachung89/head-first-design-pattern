// Món Tới: bảng bếp viết theo MVC. Chạy: node main.ts

// [ham]
const STEPS = ['chờ nấu', 'đang nấu', 'xong'] as const

type Ticket = { readonly code: string; readonly step: number }
type State = readonly Ticket[]

const isDone = (t: Ticket): boolean => t.step === STEPS.length - 1

// Luật nằm trong một hàm thuần: nhận trạng thái cũ, trả về trạng thái mới.
const advance = (state: State, code: string): State =>
  state.map((t) => (t.code === code && !isDone(t) ? { ...t, step: t.step + 1 } : t))

// View cũng là hàm: cùng một trạng thái thì luôn vẽ ra cùng một thứ.
const listView = (s: State): string =>
  `[Danh sách] ${s.map((t) => `${t.code}: ${STEPS[t.step]}`).join(' | ')}`
const countView = (s: State): string => `[Đếm] còn ${s.filter((t) => !isDone(t)).length} món`
// [/ham]

// Model: giữ trạng thái và báo khi có thay đổi. Không biết có màn hình nào.
class KitchenModel {
  #state: State
  #watchers: (() => void)[] = []

  constructor(...codes: string[]) {
    this.#state = codes.map((code) => ({ code, step: 0 }))
  }

  get state(): State {
    return this.#state
  }

  watch(watcher: () => void): void {
    this.#watchers.push(watcher)
  }

  advance(code: string): void {
    this.#state = advance(this.#state, code)
    this.#watchers.forEach((w) => w())
  }
}

// Controller: nhận mã phiếu vừa được chạm rồi quyết định làm gì.
type Controller = (code: string) => void

const model = new KitchenModel('M1', 'M2')
const chef: Controller = (code) => model.advance(code)
const readOnly: Controller = () => console.log('Màn hình này chỉ để xem')

const draw = (view: (s: State) => string) => () => console.log(view(model.state))
model.watch(draw(listView))
model.watch(draw(countView))

draw(listView)()
console.log('-- đầu bếp chạm M1')
chef('M1')
console.log('-- đầu bếp chạm M1 lần nữa')
chef('M1')
console.log('-- chạm M2 trên màn hình treo tường')
readOnly('M2')
