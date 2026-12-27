// Món Tới: đặt hàng qua một Facade. Chạy: go run main.go
package main

import (
	"errors"
	"fmt"
)

type Kitchen struct{}

func (Kitchen) IsOpen(shop string) bool { return shop == "Cơm Cô Ba" }
func (Kitchen) Cook(shop string, portions int) {
	fmt.Printf("  bếp: %s nấu %d phần\n", shop, portions)
}

type Pricing struct{}

func (Pricing) Total(portions int) int { return portions*50_000 + 15_000 }

type Payment struct{}

func (Payment) Charge(amount int) { fmt.Printf("  thanh toán: thu %dđ\n", amount) }
func (Payment) Refund(amount int) { fmt.Printf("  thanh toán: hoàn %dđ\n", amount) }

type Delivery struct{}

func (Delivery) FindDriver(area string) bool {
	if area != "Q1" {
		fmt.Printf("  giao hàng: không có ai ở %s\n", area)
		return false
	}
	fmt.Printf("  giao hàng: có tài xế ở %s\n", area)
	return true
}

type Notice struct{}

func (Notice) Send(text string) { fmt.Printf("  tin nhắn: %s\n", text) }

// [facade]

// OrderDesk là mặt tiền. Các bộ phận không cần cấu hình nên giá trị rỗng dùng được ngay.
type OrderDesk struct {
	kitchen  Kitchen
	pricing  Pricing
	payment  Payment
	delivery Delivery
	notice   Notice
}

var (
	ErrClosed   = errors.New("quán đã đóng cửa")
	ErrNoDriver = errors.New("không có tài xế, đã hoàn tiền")
)

// Place đặt một đơn và trả về số tiền đã thu.
func (d OrderDesk) Place(shop string, portions int, area string) (int, error) {
	if !d.kitchen.IsOpen(shop) { // hỏi quán trước khi thu tiền
		return 0, ErrClosed
	}
	total := d.pricing.Total(portions)
	d.payment.Charge(total)
	if !d.delivery.FindDriver(area) {
		d.payment.Refund(total) // hỏng giữa chừng thì trả tiền
		return 0, ErrNoDriver
	}
	d.kitchen.Cook(shop, portions)
	d.notice.Send(fmt.Sprintf("đơn %dđ đang được nấu", total))
	return total, nil
}

// [/facade]

func show(who string, total int, err error) {
	if err != nil {
		fmt.Printf("%s nhận: %v\n", who, err)
		return
	}
	fmt.Printf("%s nhận: đã đặt, %dđ\n", who, total)
}

func main() {
	var desk OrderDesk

	// Ứng dụng và web giờ gọi cùng một hàm.
	total, err := desk.Place("Cơm Cô Ba", 2, "Q1")
	show("Ứng dụng", total, err)
	total, err = desk.Place("Bún Chú Tư", 2, "Q1")
	show("Web", total, err)
	total, err = desk.Place("Cơm Cô Ba", 1, "Q9")
	show("Web", total, err)

	// Trang danh sách quán chỉ cần một câu hỏi nhỏ, nên hỏi thẳng bộ phận bếp.
	state := "đóng cửa"
	if (Kitchen{}).IsOpen("Cơm Cô Ba") {
		state = "mở cửa"
	}
	fmt.Println("Cơm Cô Ba", state)
}
