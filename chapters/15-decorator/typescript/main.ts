// Món Tới: chồng ưu đãi lên giá bằng Decorator. Chạy: node main.ts

interface Price {
  amount(): number // số tiền phải trả
  note(): string // giải thích cho khách vì sao ra số đó
}

// Giá gốc, nằm trong cùng. Không bọc ai cả.
const menuPrice = (base: number): Price => ({
  amount: () => base,
  note: () => 'Giá món',
})

// [lop-boc]
// Mỗi lớp bọc là một hàm: nhận một Price, trả về một Price khác.
const percentOff = (inner: Price, percent: number): Price => ({
  amount: () => Math.floor((inner.amount() * (100 - percent)) / 100),
  note: () => `${inner.note()}, giảm ${percent}%`,
})

// Trừ một số tiền cố định, không bao giờ xuống dưới 0.
const amountOff = (inner: Price, off: number): Price => ({
  amount: () => Math.max(0, inner.amount() - off),
  note: () => `${inner.note()}, trừ ${off}đ`,
})
// [/lop-boc]

// Cộng phí dịch vụ.
const serviceFee = (inner: Price, fee: number): Price => ({
  amount: () => inner.amount() + fee,
  note: () => `${inner.note()}, phí dịch vụ ${fee}đ`,
})

function print(p: Price): void {
  console.log(`${p.note()}: ${p.amount()}đ`)
}

const menu = menuPrice(200_000)
print(menu)

// Cùng hai ưu đãi, khác thứ tự bọc. Lớp trong cùng được tính trước.
print(amountOff(percentOff(menu, 10), 20_000))
print(percentOff(amountOff(menu, 20_000), 10))

// Hai phiếu là hai lớp bọc cùng loại, thêm phí dịch vụ ở ngoài cùng.
const afterVouchers = [20_000, 10_000].reduce(amountOff, menu)
print(serviceFee(afterVouchers, 5_000))
