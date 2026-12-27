// Món Tới: loại tin và kênh gửi nối nhau bằng Bridge. Chạy: node main.ts

// [hai-phia]
// Phía kênh: đưa một dòng chữ đi, và báo lại đã tới hay chưa.
type Channel = (line: string) => boolean

// Phía loại tin: nhận một kênh, trả về cách gửi loại tin đó qua kênh ấy.
type NoticeKind = (channel: Channel) => (text: string) => void

// Gửi một lần, trượt thì thôi.
const plain: NoticeKind = (channel) => (text) => {
  channel(text)
}

// Ghi chữ KHẨN, và gửi lại tới khi khách nhận được, tối đa ba lần.
const urgent: NoticeKind = (channel) => (text) => {
  for (let i = 0; i < 3; i++) {
    if (channel(`KHẨN, ${text}`)) return
  }
}
// [/hai-phia]

const sms: Channel = (line) => {
  console.log(`  SMS: ${line}`)
  return true
}

const email: Channel = (line) => {
  console.log(`  Email: ${line}`)
  return true
}

// Giả lập máy khách hay ngủ: ba lần gửi mới tới một lần.
function createApp(): Channel {
  let count = 0
  return (line) => {
    const arrived = ++count % 3 === 0
    console.log(`  Ứng dụng: ${line}${arrived ? '' : ' (chưa tới)'}`)
    return arrived
  }
}

const channels = [sms, email, createApp()]

console.log('Tin thường qua ba kênh')
for (const c of channels) plain(c)('tài xế đang tới')

console.log('Tin khẩn qua ba kênh')
for (const c of channels) urgent(c)('quán hết món')
