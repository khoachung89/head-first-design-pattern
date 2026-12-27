// Món Tới: báo tin đổi trạng thái đơn bằng Observer. Chạy: go run main.go
package main

import (
	"errors"
	"fmt"
	"slices"
)

// [don]

// Listener báo hỏng bằng error, đúng thói quen của Go.
type Listener func(o *Order, status string) error

type subscription struct{ listener Listener }

type Order struct {
	Code   string
	Total  int
	status string
	subs   []*subscription
}

// Subscribe trả về một hàm: gọi nó thì thôi nghe.
func (o *Order) Subscribe(l Listener) (unsubscribe func()) {
	// Hai hàm trong Go không so sánh được với nhau, nên nhớ bằng con trỏ.
	sub := &subscription{l}
	o.subs = append(o.subs, sub)
	return func() {
		o.subs = slices.DeleteFunc(o.subs, func(s *subscription) bool { return s == sub })
	}
}

func (o *Order) SetStatus(status string) {
	if status == o.status {
		return // không có gì mới thì im lặng
	}
	o.status = status
	fmt.Printf("%s: %s\n", o.Code, status)
	for _, s := range slices.Clone(o.subs) { // có người thôi nghe giữa chừng
		if err := s.listener(o, status); err != nil {
			fmt.Println("  Ghi lỗi:", err) // một người hỏng, người khác vẫn nghe
		}
	}
}

// [/don]

type CustomerApp struct{ online bool }

func (a *CustomerApp) OnChange(_ *Order, status string) error {
	if !a.online {
		return errors.New("app khách mất kết nối")
	}
	fmt.Println("  App khách:", status)
	return nil
}

// LoyaltyPoints: mỗi 10.000đ được 1 điểm, chỉ cộng khi đơn hoàn tất.
type LoyaltyPoints struct{ total int }

func (p *LoyaltyPoints) OnChange(o *Order, status string) error {
	if status == "hoàn tất" {
		earned := o.Total / 10_000 // cần thêm số tiền thì hỏi lại đơn
		p.total += earned
		fmt.Printf("  Điểm thưởng: +%d\n", earned)
	}
	return nil
}

func main() {
	order := &Order{Code: "DH01", Total: 120_000, status: "mới"}
	app := &CustomerApp{online: true}
	points := &LoyaltyPoints{}

	order.Subscribe(app.OnChange)
	// Bếp chỉ có một dòng nên viết tại chỗ. Giữ lại thứ dùng để thôi nghe.
	kitchenLeaves := order.Subscribe(func(_ *Order, status string) error {
		fmt.Println("  Màn hình bếp:", status)
		return nil
	})
	order.Subscribe(points.OnChange)

	order.SetStatus("đang nấu")
	order.SetStatus("đang giao")

	fmt.Println("Bếp xong việc, thôi nghe")
	kitchenLeaves()

	app.online = false // điện thoại khách mất mạng
	order.SetStatus("hoàn tất")
	fmt.Println("Tổng điểm:", points.total)
}
