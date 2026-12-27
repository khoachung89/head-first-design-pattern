// Món Tới: doanh thu theo khu vực bằng Composite. Chạy: node main.ts

// [kieu]
// Cây là một kiểu gọi lại chính nó: một khu vực là quán, hoặc nhóm các khu vực.
type Shop = { kind: 'shop'; name: string; sold: number }
type Group = { kind: 'group'; name: string; children: Area[] }
type Area = Shop | Group

const shop = (name: string, sold: number): Shop => ({ kind: 'shop', name, sold })
const group = (name: string, ...children: Area[]): Group => ({ kind: 'group', name, children })

// Mỗi câu hỏi là một hàm đệ quy: quán tự trả lời, nhóm hỏi lại từng phần tử con.
function revenue(a: Area): number {
  if (a.kind === 'shop') return a.sold
  return a.children.reduce((sum, child) => sum + revenue(child), 0)
}

function shopCount(a: Area): number {
  if (a.kind === 'shop') return 1
  return a.children.reduce((count, child) => count + shopCount(child), 0)
}
// [/kieu]

function print(a: Area, indent = ''): void {
  console.log(`${indent}${a.name}: ${revenue(a)}đ`)
  if (a.kind === 'group') a.children.forEach((child) => print(child, indent + '  '))
}

// Nhận quán hay nhóm đều được.
function report(a: Area): void {
  console.log(`Báo cáo ${a.name}: ${revenue(a)}đ, ${shopCount(a)} quán`)
}

const market = group(
  'Chợ đêm',
  shop('Chè Bà Tư', 1_500_000),
  shop('Bánh tráng Chị Năm', 2_500_000),
)
const bunCha = shop('Bún chả Anh Ba', 3_000_000)
const city = group(
  'TP.HCM',
  group(
    'Quận 1',
    shop('Cơm tấm Dì Sáu', 4_000_000),
    shop('Phở Cô Hạnh', 2_500_000),
    market, // nhóm nằm trong nhóm
  ),
  group('Quận 3', bunCha),
)

print(city)

report(bunCha) // một quán
report(market) // một khu chợ
// thêm hẳn một cấp ở trên
report(group('Cả nước', city, group('Đà Nẵng', shop('Mì Quảng Cô Ba', 2_000_000))))
