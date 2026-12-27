// Món Tới: khách, quán và tài xế nói chuyện qua bàn điều phối. Chạy: node main.ts

// [hop-dong]
// Mọi điều một bên có thể báo. Thêm loại mới mà quên xử lý thì tsc nhắc.
type News =
  | { kind: 'placed'; dish: string }
  | { kind: 'driverLost'; from: Driver }
  | { kind: 'cancelled'; from: Party }

type Tell = (news: News) => void
// [/hop-dong]

abstract class Party {
  readonly name: string
  protected readonly tell: Tell // chỉ biết một cái loa, không biết ai nghe

  constructor(name: string, tell: Tell) {
    this.name = name
    this.tell = tell
  }

  abstract orderCancelled(): void

  protected says(what: string): void {
    console.log(`${this.name} ${what}`)
  }

  protected does(what: string): void {
    console.log(`  ${this.name}: ${what}`)
  }
}

class Customer extends Party {
  order(dish: string): void {
    this.says(`đặt ${dish}`)
    this.tell({ kind: 'placed', dish })
  }
  cancel(): void {
    this.says('hủy đơn')
    this.tell({ kind: 'cancelled', from: this })
  }
  driverChanged(driver: string): void {
    this.does(`người giao mới: ${driver}`)
  }
  orderCancelled(): void {
    this.does('được hoàn tiền')
  }
}

class Restaurant extends Party {
  outOfStock(): void {
    this.says('báo hết món')
    this.tell({ kind: 'cancelled', from: this })
  }
  cook(dish: string): void {
    this.does(`bắt đầu nấu ${dish}`)
  }
  orderCancelled(): void {
    this.does('ngừng nấu')
  }
}

class Driver extends Party {
  breakDown(): void {
    this.says('báo hỏng xe')
    this.tell({ kind: 'driverLost', from: this })
  }
  pickUp(): void {
    this.does('tới quán lấy món')
  }
  orderCancelled(): void {
    this.does('quay về, chờ đơn khác')
  }
}

// Nơi duy nhất biết đủ mọi bên và luật phối hợp. Để ngắn, mỗi lúc chỉ lo một đơn.
class DispatchDesk {
  private readonly customer = new Customer('Khách Lan', (n) => this.hear(n))
  private readonly restaurant = new Restaurant('Quán Cô Ba', (n) => this.hear(n))
  private readonly free = ['Nam', 'Hà'].map((n) => new Driver(`Tài xế ${n}`, (x) => this.hear(x)))
  private driver: Driver | undefined

  get parties() {
    return { lan: this.customer, coBa: this.restaurant, nam: this.free[0] }
  }

  private hear(news: News): void {
    switch (news.kind) {
      case 'placed':
        this.restaurant.cook(news.dish)
        return this.assignDriver()
      case 'driverLost':
        if (news.from !== this.driver) return // người này không giữ đơn nào
        this.assignDriver()
        if (this.driver) this.customer.driverChanged(this.driver.name)
        return
      case 'cancelled':
        for (const p of [this.customer, this.restaurant, this.driver]) {
          if (p && p !== news.from) p.orderCancelled()
        }
        if (this.driver) this.free.push(this.driver)
        this.driver = undefined
        return
      default:
        news satisfies never // còn sót một loại tin thì tsc báo lỗi ở đây
    }
  }

  private assignDriver(): void {
    this.driver = this.free.shift()
    this.driver?.pickUp()
  }
}

const { lan, coBa, nam } = new DispatchDesk().parties

lan.order('bún bò')
nam.breakDown()
coBa.outOfStock()

lan.order('cơm tấm')
lan.cancel()
