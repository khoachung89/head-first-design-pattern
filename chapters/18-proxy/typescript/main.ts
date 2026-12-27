// Món Tới: ba kiểu Proxy cho ảnh món và doanh thu. Chạy: node main.ts

interface Photo {
  show(): void
}

// Ảnh thật. Tạo ra là phải tải, nên tốn.
class RealPhoto implements Photo {
  private readonly dish: string

  constructor(dish: string) {
    this.dish = dish
    console.log(`  tải ảnh ${dish}`)
  }

  show(): void {
    console.log(`  hiện ảnh ${this.dish}`)
  }
}

// Đứng thay ảnh thật, tới lúc có người xem mới tải.
class LazyPhoto implements Photo {
  private readonly dish: string
  private real?: RealPhoto

  constructor(dish: string) {
    this.dish = dish
  }

  show(): void {
    this.real ??= new RealPhoto(this.dish)
    this.real.show()
  }
}

interface Revenue {
  of(month: number): number
}

// Đối tượng thật: cộng sổ mỗi lần được hỏi.
const revenueTable: Revenue = {
  of(month) {
    console.log(`  cộng sổ tháng ${month}`)
    return 84_000_000
  },
}

// Đã hỏi tháng nào thì nhớ tháng đó.
function cached(real: Revenue): Revenue {
  const known = new Map<number, number>()
  return {
    of(month) {
      const amount = known.get(month) ?? real.of(month)
      known.set(month, amount)
      return amount
    },
  }
}

// [canh-cua]
// Proxy có sẵn của JavaScript: chặn mọi lần đọc thuộc tính, nên không cần biết kiểu.
function guarded<T extends object>(real: T, role: string): T {
  return new Proxy(real, {
    get(target, name) {
      if (role !== 'chủ quán') throw new Error('không có quyền')
      return Reflect.get(target, name)
    },
  })
}
// [/canh-cua]

function print(who: string, revenue: Revenue): void {
  try {
    console.log(`${who} xem tháng 5: ${revenue.of(5)}đ`)
  } catch (e) {
    console.log(`${who} xem tháng 5: ${(e as Error).message}`)
  }
}

console.log('Khách mở thực đơn ba món')
const menu: Photo[] = [new LazyPhoto('cơm tấm'), new LazyPhoto('bún bò'), new LazyPhoto('chè')]
console.log('Khách bấm vào bún bò, hai lần')
menu[1].show()
menu[1].show()

const shared = cached(revenueTable) // cả hai người dùng chung
print('chủ quán', guarded(shared, 'chủ quán'))
print('chủ quán', guarded(shared, 'chủ quán'))
print('tài xế', guarded(shared, 'tài xế'))
