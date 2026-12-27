// Món Tới: báo cáo cuối ngày bằng Template Method. Chạy: node main.ts

type Order = { code: string; total: number; cancelled: boolean }

// [khung]
abstract class DailyReport {
  // TypeScript không có final: đây là lời hẹn, lớp con vẫn ghi đè được nếu cố ý.
  export(orders: Order[]): string {
    const sold = orders.filter((o) => !o.cancelled)
    const sum = sold.reduce((s, o) => s + o.total, 0)
    const note = this.note(orders.length - sold.length)
    return [
      this.header(),
      ...sold.map((o) => this.row(o)),
      this.total(sum),
      ...(note ? [note] : []),
    ].join('\n')
  }

  // Ba bước bắt buộc.
  protected abstract header(): string
  protected abstract row(o: Order): string
  protected abstract total(sum: number): string

  // Bước tùy chọn: mặc định không ghi chú gì.
  protected note(_cancelled: number): string {
    return ''
  }
}
// [/khung]

// Tin nhắn cho chủ quán đọc, nên nói rõ có đơn hủy.
class TextReport extends DailyReport {
  protected header() { return 'Báo cáo cuối ngày' }
  protected row(o: Order) { return `${o.code}  ${o.total}đ` }
  protected total(sum: number) { return `Tổng: ${sum}đ` }

  protected override note(cancelled: number) {
    return cancelled ? `Không tính ${cancelled} đơn hủy` : ''
  }
}

// File cho phần mềm kế toán, thêm một dòng lạ là đọc lỗi, nên không ghi chú.
class CsvReport extends DailyReport {
  protected header() { return 'ma,tien' }
  protected row(o: Order) { return `${o.code},${o.total}` }
  protected total(sum: number) { return `tong,${sum}` }
}

// Bảng trên trang quản lý, thêm sau cùng.
class HtmlReport extends DailyReport {
  protected header() { return '<table>' }
  protected row(o: Order) { return `<tr><td>${o.code}</td><td>${o.total}đ</td></tr>` }
  protected total(sum: number) { return `<tr><th>Tổng</th><th>${sum}đ</th></tr></table>` }
}

const orders: Order[] = [
  { code: 'DH01', total: 120_000, cancelled: false },
  { code: 'DH02', total: 85_000, cancelled: true }, // khách đã hủy
  { code: 'DH03', total: 64_000, cancelled: false },
]

for (const report of [new TextReport(), new CsvReport(), new HtmlReport()]) {
  console.log(report.export(orders))
  console.log('---')
}
