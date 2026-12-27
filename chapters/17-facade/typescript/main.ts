// Món Tới: đặt hàng qua một Facade. Chạy: node main.ts

const kitchen = {
  isOpen: (shop: string): boolean => shop === 'Cơm Cô Ba',
  cook: (shop: string, portions: number): void =>
    console.log(`  bếp: ${shop} nấu ${portions} phần`),
}

const pricing = {
  total: (portions: number): number => portions * 50_000 + 15_000,
}

const payment = {
  charge: (amount: number): void => console.log(`  thanh toán: thu ${amount}đ`),
  refund: (amount: number): void => console.log(`  thanh toán: hoàn ${amount}đ`),
}

const delivery = {
  findDriver(area: string): boolean {
    const found = area === 'Q1'
    console.log(`  giao hàng: ${found ? 'có tài xế' : 'không có ai'} ở ${area}`)
    return found
  },
}

const notice = {
  send: (text: string): void => console.log(`  tin nhắn: ${text}`),
}

// [facade]
// Mặt tiền chỉ là một hàm. Trong dự án thật, module này export đúng placeOrder.
function placeOrder(shop: string, portions: number, area: string): string {
  if (!kitchen.isOpen(shop)) return 'quán đã đóng cửa' // hỏi quán trước khi thu tiền
  const total = pricing.total(portions)
  payment.charge(total)
  if (!delivery.findDriver(area)) {
    payment.refund(total) // hỏng giữa chừng thì trả tiền
    return 'không có tài xế, đã hoàn tiền'
  }
  kitchen.cook(shop, portions)
  notice.send(`đơn ${total}đ đang được nấu`)
  return `đã đặt, ${total}đ`
}
// [/facade]

function print(who: string, answer: string): void {
  console.log(`${who} nhận: ${answer}`)
}

// Ứng dụng và web giờ gọi cùng một hàm.
print('Ứng dụng', placeOrder('Cơm Cô Ba', 2, 'Q1'))
print('Web', placeOrder('Bún Chú Tư', 2, 'Q1'))
print('Web', placeOrder('Cơm Cô Ba', 1, 'Q9'))

// Trang danh sách quán chỉ cần một câu hỏi nhỏ, nên hỏi thẳng bộ phận bếp.
console.log(`Cơm Cô Ba ${kitchen.isOpen('Cơm Cô Ba') ? 'mở cửa' : 'đóng cửa'}`)
