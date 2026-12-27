// Món Tới: đơn nhiều phần tùy chọn, Go dùng functional options. Chạy: go run main.go
package main

import (
	"errors"
	"fmt"
	"strings"
)

type Line struct {
	Dish       string
	Price, Qty int
}

type Order struct {
	address, note, time, voucher, giftTo string
	utensils                             bool
	lines                                []Line
}

// [don]

// Option là một hàm chỉnh một phần của đơn đang dựng.
type Option func(*Order)

func Dish(name string, price, qty int) Option {
	return func(o *Order) { o.lines = append(o.lines, Line{name, price, qty}) }
}
func Note(text string) Option    { return func(o *Order) { o.note = text } }
func At(hour string) Option      { return func(o *Order) { o.time = hour } }
func Voucher(code string) Option { return func(o *Order) { o.voucher = code } }
func GiftTo(name string) Option  { return func(o *Order) { o.giftTo = name } }
func Utensils() Option           { return func(o *Order) { o.utensils = true } }

// NewOrder áp lần lượt từng lựa chọn, rồi mới kiểm tra cả đơn.
func NewOrder(address string, opts ...Option) (*Order, error) {
	o := &Order{address: address}
	for _, apply := range opts {
		apply(o)
	}
	if len(o.lines) == 0 {
		return nil, errors.New("đơn chưa có món nào")
	}
	if o.voucher != "" && o.subtotal() < 100_000 {
		return nil, fmt.Errorf("mã %s cần đơn từ 100000đ", o.voucher)
	}
	return o, nil
}

// [/don]

func (o *Order) subtotal() int {
	sum := 0
	for _, l := range o.lines {
		sum += l.Price * l.Qty
	}
	return sum
}

func (o *Order) ToPay() int {
	if o.voucher != "" {
		return o.subtotal() - 20_000
	}
	return o.subtotal()
}

func (o *Order) String() string {
	var parts []string
	for _, l := range o.lines {
		parts = append(parts, fmt.Sprintf("%d x %s", l.Qty, l.Dish))
	}
	if o.note != "" {
		parts = append(parts, "ghi chú: "+o.note)
	}
	if o.time != "" {
		parts = append(parts, "giao lúc "+o.time)
	}
	if o.utensils {
		parts = append(parts, "có dụng cụ")
	}
	if o.giftTo != "" {
		parts = append(parts, "quà cho "+o.giftTo)
	}
	return fmt.Sprintf("%s | giao tới %s | trả %dđ", strings.Join(parts, ", "), o.address, o.ToPay())
}

// OfficeLunch là công thức dựng sẵn. Lựa chọn thêm đi sau nên thắng phần có sẵn.
func OfficeLunch(address string, people int, extra ...Option) (*Order, error) {
	opts := []Option{Dish("Cơm gà", 45_000, people), At("11:30"), Utensils()}
	return NewOrder(address, append(opts, extra...)...)
}

func show(name string, o *Order, err error) {
	if err != nil {
		fmt.Printf("%s: không tạo được, %v\n", name, err)
		return
	}
	fmt.Printf("%s: %v\n", name, o)
}

func main() {
	o, err := NewOrder("12 Lê Lợi", Dish("Phở bò", 60_000, 2))
	show("Đơn gọn", o, err)

	// [dung]
	o, err = NewOrder("12 Lê Lợi",
		Voucher("GIAM20"),
		Dish("Phở bò", 60_000, 2),
		Dish("Trà đá", 5_000, 1),
		Note("Ít hành"),
		At("18:30"),
		Utensils(),
		GiftTo("Lan"),
	)
	// [/dung]
	show("Đơn đủ thứ", o, err)

	o, err = OfficeLunch("99 Hai Bà Trưng", 10, Note("Để ở lễ tân"))
	show("Cơm trưa", o, err)

	o, err = NewOrder("12 Lê Lợi", Note("Ít hành"))
	show("Quên món", o, err)
	o, err = NewOrder("12 Lê Lợi", Voucher("GIAM20"), Dish("Trà đá", 5_000, 1))
	show("Đơn nhỏ", o, err)
}
