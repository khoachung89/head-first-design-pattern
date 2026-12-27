// Món Tới: ba kiểu Proxy cho ảnh món và doanh thu. Chạy: go run main.go
package main

import (
	"errors"
	"fmt"
	"sync"
)

type Photo interface{ Show() }

// RealPhoto là ảnh thật. Tạo ra là phải tải, nên tốn.
type RealPhoto struct{ dish string }

func NewRealPhoto(dish string) RealPhoto {
	fmt.Println("  tải ảnh", dish)
	return RealPhoto{dish}
}

func (p RealPhoto) Show() { fmt.Println("  hiện ảnh", p.dish) }

// [anh]

// LazyPhoto đứng thay ảnh thật. Hàm real chỉ tải ở lần gọi đầu tiên.
type LazyPhoto struct{ real func() RealPhoto }

func NewLazyPhoto(dish string) LazyPhoto {
	return LazyPhoto{sync.OnceValue(func() RealPhoto { return NewRealPhoto(dish) })}
}

func (p LazyPhoto) Show() { p.real().Show() }

// [/anh]

// Revenue trả thêm error, vì cửa có thể đóng.
type Revenue interface {
	Of(month int) (int, error)
}

// RevenueTable là đối tượng thật: cộng sổ mỗi lần được hỏi.
type RevenueTable struct{}

func (RevenueTable) Of(month int) (int, error) {
	fmt.Println("  cộng sổ tháng", month)
	return 84_000_000, nil
}

// CachedRevenue đã hỏi tháng nào thì nhớ tháng đó.
type CachedRevenue struct {
	real  Revenue
	known map[int]int
}

func (c CachedRevenue) Of(month int) (int, error) {
	if amount, ok := c.known[month]; ok {
		return amount, nil
	}
	amount, err := c.real.Of(month)
	if err == nil { // chỉ nhớ kết quả tốt
		c.known[month] = amount
	}
	return amount, err
}

var ErrDenied = errors.New("không có quyền")

// GuardedRevenue canh cửa: không phải chủ quán thì dừng ở đây.
type GuardedRevenue struct {
	real Revenue
	role string
}

func (g GuardedRevenue) Of(month int) (int, error) {
	if g.role != "chủ quán" {
		return 0, ErrDenied
	}
	return g.real.Of(month)
}

func show(who string, r Revenue) {
	amount, err := r.Of(5)
	if err != nil {
		fmt.Printf("%s xem tháng 5: %v\n", who, err)
		return
	}
	fmt.Printf("%s xem tháng 5: %dđ\n", who, amount)
}

func main() {
	fmt.Println("Khách mở thực đơn ba món")
	menu := []Photo{NewLazyPhoto("cơm tấm"), NewLazyPhoto("bún bò"), NewLazyPhoto("chè")}
	fmt.Println("Khách bấm vào bún bò, hai lần")
	menu[1].Show()
	menu[1].Show()

	shared := CachedRevenue{RevenueTable{}, map[int]int{}} // cả hai người dùng chung
	show("chủ quán", GuardedRevenue{shared, "chủ quán"})
	show("chủ quán", GuardedRevenue{shared, "chủ quán"})
	show("tài xế", GuardedRevenue{shared, "tài xế"})
}
