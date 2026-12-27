// Món Tới: gửi tin, cách tạo kênh được đưa vào dưới dạng hàm. Chạy: node main.ts

interface Channel {
  readonly limit: number // số ký tự tối đa của một tin
  deliver(text: string): boolean // false khi gửi hỏng
}

// [luong]
// Không cần lớp con: luồng gửi nhận thẳng một hàm biết tạo kênh.
class Notifier {
  private readonly createChannel: () => Channel

  constructor(createChannel: () => Channel) {
    this.createChannel = createChannel
  }

  send(text: string): void {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const channel = this.createChannel() // kênh hỏng thì bỏ, mỗi lần một kênh mới
      if (channel.deliver(shorten(text, channel.limit))) return
    }
    console.log('  Không gửi được, chuyển cho tổng đài')
  }
}
// [/luong]

function shorten(text: string, limit: number): string {
  return text.length <= limit ? text : `${text.slice(0, limit - 3)}...`
}

const smsChannel = (sender: string, line: number): Channel => ({
  limit: 70, // một tin SMS có dấu dài tối đa 70 ký tự
  deliver(text) {
    const busy = line === 1 // giả lập: đường truyền đầu tiên bận
    console.log(busy ? '  SMS đường 1: bận' : `  SMS từ ${sender}: ${text}`)
    return !busy
  },
})

const emailChannel = (from: string): Channel => ({
  limit: 10_000,
  deliver(text) {
    console.log(`  Email từ ${from}: ${text}`)
    return true
  },
})

const appChannel = (): Channel => ({
  limit: 45, // vừa một dòng trên màn hình khóa
  deliver(text) {
    console.log(`  Thông báo trên app: ${text}`)
    return true
  },
})

// [chon]
// Simple factory: một bảng gom việc chọn vào một chỗ.
const notifiers = {
  sms: () => {
    let opened = 0 // hàm bên trong nhớ đã mở mấy đường truyền
    return new Notifier(() => smsChannel('MONTOI', ++opened))
  },
  email: () => new Notifier(() => emailChannel('donhang@montoi.example')),
  app: () => new Notifier(appChannel),
}
// [/chon]

const text =
  'Đơn D-31 còn khoảng 5 phút nữa tới. ' +
  'Tài xế Nam sẽ chờ ở sảnh tòa B, bạn xuống nhận giúp nhé.'
for (const choice of ['sms', 'email', 'app'] as const) {
  console.log(`Khách chọn ${choice}`)
  notifiers[choice]().send(text)
}
