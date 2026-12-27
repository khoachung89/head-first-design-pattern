// Món Tới: bộ đếm số đơn và cấu hình, mỗi thứ một bản duy nhất. Chạy: node main.ts

// [module]
class OrderNumbers {
  static made = 0
  #last: number

  constructor(last: number) {
    OrderNumbers.made++
    this.#last = last
  }

  next(): number {
    return ++this.#last // không có await ở giữa, nên không ai chen vào được
  }
}

// Một module chỉ chạy một lần. Trong dự án thật, dòng này có chữ export ở đầu,
// còn lớp OrderNumbers thì không, nên nơi khác không tự tạo thêm được.
const orderNumbers = new OrderNumbers(1000)
// [/module]

// [tao-tre]
type AppConfig = { readonly openHour: number }
let reads = 0

async function readConfigFile(): Promise<AppConfig> {
  reads++
  await Promise.resolve() // thật ra thì đọc từ file, nên phải chờ
  return { openHour: 7 }
}

// Giữ lại lời hứa, không giữ kết quả: người đến sau chờ chung một lần đọc.
let config: Promise<AppConfig> | undefined
const getConfig = (): Promise<AppConfig> => (config ??= readConfigFile())
// [/tao-tre]

class Checkout {
  #nextNumber: () => number

  constructor(nextNumber: () => number) {
    this.#nextNumber = nextNumber
  }

  placeOrder(): string {
    return `số ${this.#nextNumber()}`
  }
}

const numbers = new Set<number>()
async function takeNumbers(): Promise<void> {
  await getConfig()
  for (let k = 0; k < 250; k++) {
    numbers.add(orderNumbers.next())
    await Promise.resolve() // nhường lượt cho ba nơi còn lại
  }
}
await Promise.all([takeNumbers(), takeNumbers(), takeNumbers(), takeNumbers()])

const { openHour } = await getConfig()
console.log(`Số bộ đếm đã tạo: ${OrderNumbers.made}`)
console.log(`4 nơi nhận đơn lấy 1000 số, khác nhau: ${numbers.size}`)
console.log(`Cấu hình đọc ${reads} lần, mở cửa lúc ${openHour} giờ`)

const real = new Checkout(() => orderNumbers.next()) // chỉ một nơi biết tới biến chung
console.log(`Đơn của khách: ${real.placeOrder()}`)

const test = new Checkout(() => 7) // kiểm thử: đưa số giả vào
console.log(`Đơn trong bài kiểm thử: ${test.placeOrder()}`)
