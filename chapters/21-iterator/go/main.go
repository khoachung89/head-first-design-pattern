// Món Tới: đọc đơn từ ba nguồn bằng một vòng lặp. Chạy: go run main.go
package main

import (
	"fmt"
	"iter"
	"maps"
	"slices"
)

type Order struct {
	Code  string
	Total int
}

// Page là một trang đơn. Next bằng 0 nếu đây là trang cuối.
type Page struct {
	Orders []Order
	Next   int
}

// fetch giả lập API của đối tác. In ra để thấy lúc nào trang được tải.
func fetch(number int) Page {
	fmt.Println("  tải trang", number)
	switch number {
	case 1:
		return Page{[]Order{{"D1", 80_000}, {"D2", 95_000}}, 2}
	case 2:
		return Page{[]Order{{"D3", 210_000}, {"D4", 55_000}}, 3}
	default:
		return Page{[]Order{{"D5", 70_000}}, 0}
	}
}

// [bo-duyet]

// partnerOrders đưa từng đơn cho yield. yield trả về false khi vòng lặp ngoài đã dừng.
func partnerOrders(yield func(Order) bool) {
	for number := 1; number != 0; {
		page := fetch(number)
		for _, order := range page.Orders {
			if !yield(order) {
				return // người dùng đã break hoặc return, không tải thêm
			}
		}
		number = page.Next
	}
}

// report dùng một vòng lặp cho mọi nguồn đơn.
func report(name string, orders iter.Seq[Order]) {
	count, sum := 0, 0
	for order := range orders {
		count++
		sum += order.Total
	}
	fmt.Printf("%s: %d đơn, %dđ\n", name, count, sum)
}

// [/bo-duyet]

func firstFrom(minimum int, orders iter.Seq[Order]) (Order, bool) {
	for order := range orders {
		if order.Total >= minimum {
			return order, true
		}
	}
	return Order{}, false
}

func main() {
	counter := []Order{{"T1", 90_000}, {"T2", 75_000}}
	app := map[string]Order{"A1": {"A1", 120_000}, "A2": {"A2", 60_000}}

	report("Tại quầy", slices.Values(counter))
	report("Trên app", maps.Values(app)) // thứ tự không cố định, nhưng tổng thì có
	report("Đối tác", partnerOrders)

	fmt.Println("Tìm đơn đầu tiên từ 200000đ của đối tác")
	if order, ok := firstFrom(200_000, partnerOrders); ok {
		fmt.Println("Thấy", order.Code)
	}
}
