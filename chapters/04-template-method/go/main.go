// Món Tới: báo cáo cuối ngày bằng Template Method. Chạy: go run main.go
package main

import (
	"fmt"
	"strings"
)

type Order struct {
	Code      string
	Total     int
	Cancelled bool
}

// [khung]

// Format là những bước mỗi định dạng phải tự lo.
type Format interface {
	Header() string
	Row(o Order) string
	Total(sum int) string
}

// Noter là bước tùy chọn: định dạng nào có hàm Note thì được hỏi thêm.
type Noter interface {
	Note(cancelled int) string
}

// Export giữ trình tự chung. Nó là hàm thường nên không ai ghi đè được.
func Export(f Format, orders []Order) string {
	lines := []string{f.Header()}
	sum, cancelled := 0, 0
	for _, o := range orders {
		if o.Cancelled {
			cancelled++
			continue
		}
		lines = append(lines, f.Row(o))
		sum += o.Total
	}
	lines = append(lines, f.Total(sum))
	if n, ok := f.(Noter); ok && cancelled > 0 {
		lines = append(lines, n.Note(cancelled))
	}
	return strings.Join(lines, "\n")
}

// [/khung]

// Text là tin nhắn cho chủ quán đọc, nên nói rõ có đơn hủy.
type Text struct{}

func (Text) Header() string       { return "Báo cáo cuối ngày" }
func (Text) Row(o Order) string   { return fmt.Sprintf("%s  %dđ", o.Code, o.Total) }
func (Text) Total(sum int) string { return fmt.Sprintf("Tổng: %dđ", sum) }
func (Text) Note(n int) string    { return fmt.Sprintf("Không tính %d đơn hủy", n) }

// CSV cho phần mềm kế toán, thêm một dòng lạ là đọc lỗi, nên không có Note.
type CSV struct{}

func (CSV) Header() string       { return "ma,tien" }
func (CSV) Row(o Order) string   { return fmt.Sprintf("%s,%d", o.Code, o.Total) }
func (CSV) Total(sum int) string { return fmt.Sprintf("tong,%d", sum) }

// HTML là bảng trên trang quản lý, thêm sau cùng.
type HTML struct{}

func (HTML) Header() string { return "<table>" }
func (HTML) Row(o Order) string {
	return fmt.Sprintf("<tr><td>%s</td><td>%dđ</td></tr>", o.Code, o.Total)
}
func (HTML) Total(sum int) string {
	return fmt.Sprintf("<tr><th>Tổng</th><th>%dđ</th></tr></table>", sum)
}

func main() {
	orders := []Order{
		{"DH01", 120_000, false},
		{"DH02", 85_000, true}, // khách đã hủy
		{"DH03", 64_000, false},
	}
	for _, f := range []Format{Text{}, CSV{}, HTML{}} {
		fmt.Println(Export(f, orders))
		fmt.Println("---")
	}
}
