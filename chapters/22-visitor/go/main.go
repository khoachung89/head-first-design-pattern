// Món Tới: tính thuế và in nhãn bếp, dùng type switch thay cho Visitor. Chạy: go run main.go
package main

import (
	"fmt"
	"strings"
)

// Line là một dòng trong đơn. Hàm isLine viết thường, nên gói khác không tự thêm loại được.
type Line interface {
	Title() string
	isLine()
}

type Dish struct {
	Name  string
	Price int
}

type Drink struct {
	Name  string
	Price int
}

type Combo struct {
	Name  string
	Parts []Line
}

func (d Dish) Title() string  { return d.Name }
func (d Drink) Title() string { return d.Name }
func (c Combo) Title() string { return c.Name }

func (Dish) isLine()  {}
func (Drink) isLine() {}
func (Combo) isLine() {}

// [viec]

// Tax: món ăn 8%, đồ uống 10%, combo tính theo từng phần bên trong.
func Tax(line Line) int {
	switch l := line.(type) {
	case Dish:
		return l.Price * 8 / 100
	case Drink:
		return l.Price * 10 / 100
	case Combo:
		sum := 0
		for _, part := range l.Parts {
			sum += Tax(part)
		}
		return sum
	default:
		// Trình biên dịch không nhắc khi thiếu một loại, nên phải tự báo thật to.
		panic(fmt.Sprintf("chưa biết tính thuế cho %T", line))
	}
}

// [/viec]

// KitchenLabel là nhãn dán lên món: ai phải làm gì.
func KitchenLabel(line Line) string {
	switch l := line.(type) {
	case Dish:
		return "bếp nấu " + l.Name
	case Drink:
		return "quầy pha " + l.Name
	case Combo:
		labels := make([]string, 0, len(l.Parts))
		for _, part := range l.Parts {
			labels = append(labels, KitchenLabel(part))
		}
		return strings.Join(labels, " + ")
	default:
		panic(fmt.Sprintf("chưa có nhãn cho %T", line))
	}
}

func Portions(line Line) int {
	switch l := line.(type) {
	case Dish, Drink:
		return 1
	case Combo:
		count := 0
		for _, part := range l.Parts {
			count += Portions(part)
		}
		return count
	default:
		panic(fmt.Sprintf("chưa đếm được %T", line))
	}
}

func main() {
	order := []Line{
		Dish{"Cơm tấm", 50_000},
		Drink{"Trà đào", 30_000},
		Combo{"Combo trưa", []Line{Dish{"Phở bò", 60_000}, Drink{"Trà đá", 10_000}}},
	}

	sum, portions := 0, 0
	for _, line := range order {
		fmt.Printf("%s: thuế %dđ, nhãn: %s\n", line.Title(), Tax(line), KitchenLabel(line))
		sum += Tax(line)
		portions += Portions(line)
	}
	fmt.Printf("Tổng thuế: %dđ\n", sum)
	fmt.Println("Số phần phải làm:", portions)
}
