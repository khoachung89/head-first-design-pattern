// Món Tới: tính phí giao bằng Strategy. Chạy: go run main.go
package main

import "fmt"

// [hop-dong]
// ShippingFee là hợp đồng. Kiểu nào có hàm Of như vậy thì tự khớp, không cần khai báo.
type ShippingFee interface {
	Of(o Order) int
}

// FeeFunc biến một hàm thường thành ShippingFee.
type FeeFunc func(o Order) int

func (f FeeFunc) Of(o Order) int { return f(o) }

// [/hop-dong]

// ByDistance: 12.000đ cho 2 km đầu, mỗi km sau đó thêm 5.000đ.
type ByDistance struct{}

func (ByDistance) Of(o Order) int { return 12_000 + 5_000*max(0, o.Km-2) }

// FlatFee: một giá cho mọi quãng đường.
type FlatFee struct{ Amount int }

func (f FlatFee) Of(Order) int { return f.Amount }

// MemberFee: miễn phí khi đơn từ 100.000đ, còn lại 10.000đ.
type MemberFee struct{}

func (MemberFee) Of(o Order) int {
	if o.Total >= 100_000 {
		return 0
	}
	return 10_000
}

type Order struct {
	Total, Km int
	Rule      ShippingFee
}

func (o Order) Fee() int   { return o.Rule.Of(o) } // giao việc tính cho chiến lược
func (o Order) ToPay() int { return o.Total + o.Fee() }

func show(name string, o Order) {
	fmt.Printf("%s: phí %dđ, khách trả %dđ\n", name, o.Fee(), o.ToPay())
}

func main() {
	order := Order{Total: 120_000, Km: 4, Rule: ByDistance{}}
	show("Theo quãng đường", order)

	order.Rule = FlatFee{Amount: 15_000} // khu mới mở: đồng giá
	show("Đồng giá", order)

	order.Rule = MemberFee{} // khách là hội viên
	show("Hội viên", order)

	order.Rule = FeeFunc(func(o Order) int { return 8_000 * o.Km }) // trời mưa
	show("Trời mưa", order)
}
