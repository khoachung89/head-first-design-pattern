// Món Tới: chồng ưu đãi lên giá bằng Decorator. Chạy: go run main.go
package main

import "fmt"

// Price là hợp đồng chung cho giá gốc và mọi lớp bọc.
type Price interface {
	Amount() int  // số tiền phải trả
	Note() string // giải thích cho khách vì sao ra số đó
}

// MenuPrice là giá gốc, nằm trong cùng. Không bọc ai cả.
type MenuPrice int

func (m MenuPrice) Amount() int  { return int(m) }
func (m MenuPrice) Note() string { return "Giá món" }

// [lop-boc]

// PercentOff giảm theo phần trăm của số tiền bên trong.
type PercentOff struct {
	Inner   Price
	Percent int
}

func (p PercentOff) Amount() int { return p.Inner.Amount() * (100 - p.Percent) / 100 }
func (p PercentOff) Note() string {
	return fmt.Sprintf("%s, giảm %d%%", p.Inner.Note(), p.Percent)
}

// [/lop-boc]

// AmountOff trừ một số tiền cố định, không bao giờ xuống dưới 0.
type AmountOff struct {
	Inner Price
	Off   int
}

func (a AmountOff) Amount() int  { return max(0, a.Inner.Amount()-a.Off) }
func (a AmountOff) Note() string { return fmt.Sprintf("%s, trừ %dđ", a.Inner.Note(), a.Off) }

// ServiceFee cộng phí dịch vụ.
type ServiceFee struct {
	Inner Price
	Fee   int
}

func (s ServiceFee) Amount() int { return s.Inner.Amount() + s.Fee }
func (s ServiceFee) Note() string {
	return fmt.Sprintf("%s, phí dịch vụ %dđ", s.Inner.Note(), s.Fee)
}

func show(p Price) {
	fmt.Printf("%s: %dđ\n", p.Note(), p.Amount())
}

func main() {
	menu := MenuPrice(200_000)
	show(menu)

	// Cùng hai ưu đãi, khác thứ tự bọc. Lớp trong cùng được tính trước.
	show(AmountOff{PercentOff{menu, 10}, 20_000})
	show(PercentOff{AmountOff{menu, 20_000}, 10})

	// Hai phiếu là hai lớp bọc cùng loại, thêm phí dịch vụ ở ngoài cùng.
	var price Price = menu
	for _, voucher := range []int{20_000, 10_000} {
		price = AmountOff{price, voucher}
	}
	show(ServiceFee{price, 5_000})
}
