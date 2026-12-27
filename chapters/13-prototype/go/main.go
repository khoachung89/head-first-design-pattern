// Món Tới: đặt lại đơn cũ bằng Prototype. Chạy: go run main.go
package main

import (
	"fmt"
	"slices"
	"strings"
)

// Dish là món trong thực đơn, không bao giờ đổi, nên các đơn cứ dùng chung.
type Dish struct {
	Name  string
	Price int
}

// [dong]

// Line là hợp đồng: dòng nào cũng tự biết chép chính mình.
type Line interface {
	Total() int
	Copy() Line
	String() string
}

type DishLine struct {
	Dish  *Dish
	Qty   int
	Notes []string
}

func (l *DishLine) Copy() Line {
	c := *l // gán struct là chép mọi trường, nhưng slice vẫn trỏ về cùng một mảng
	c.Notes = slices.Clone(l.Notes)
	return &c
}

// [/dong]

func (l *DishLine) Total() int { return l.Dish.Price * l.Qty }
func (l *DishLine) String() string {
	return fmt.Sprintf("%d x %s (%s)", l.Qty, l.Dish.Name, strings.Join(l.Notes, ", "))
}

type ComboLine struct {
	Name  string
	Price int
	Picks []*Dish // khách đổi được món trong combo
}

func (l *ComboLine) Copy() Line {
	c := *l
	c.Picks = slices.Clone(l.Picks)
	return &c
}

func (l *ComboLine) Total() int { return l.Price }
func (l *ComboLine) String() string {
	var names []string
	for _, d := range l.Picks {
		names = append(names, d.Name)
	}
	return fmt.Sprintf("%s (%s)", l.Name, strings.Join(names, " + "))
}

type Order struct {
	ID     int
	Status string
	Lines  []Line
}

// Reorder chép các dòng, nhưng số đơn và trạng thái là chuyện của đơn mới.
func (o *Order) Reorder(newID int) *Order {
	again := &Order{ID: newID, Status: "mới"}
	for _, l := range o.Lines {
		again.Lines = append(again.Lines, l.Copy())
	}
	return again
}

func (o *Order) String() string {
	var parts []string
	total := 0
	for _, l := range o.Lines {
		parts = append(parts, l.String())
		total += l.Total()
	}
	return fmt.Sprintf("số %d, %s, %s, tổng %dđ", o.ID, o.Status, strings.Join(parts, ", "), total)
}

func main() {
	bun, com := &Dish{"Bún bò", 55_000}, &Dish{"Cơm gà", 45_000}
	tra, cam := &Dish{"Trà đá", 5_000}, &Dish{"Nước cam", 20_000}

	old := &Order{101, "đã giao", []Line{
		&DishLine{bun, 2, []string{"ít cay"}},
		&ComboLine{"Combo trưa", 65_000, []*Dish{com, tra}},
	}}
	fmt.Println("Đơn cũ, trước:", old)

	again := old.Reorder(205)
	first := again.Lines[0].(*DishLine)
	first.Qty = 5
	first.Notes = append(first.Notes, "nhiều bún")
	again.Lines[1].(*ComboLine).Picks[1] = cam

	fmt.Println("Đơn mới:", again)
	fmt.Println("Đơn cũ, sau:", old)
	shared := "không"
	if first.Dish == old.Lines[0].(*DishLine).Dish {
		shared = "có"
	}
	fmt.Println("Hai đơn dùng chung món trong thực đơn:", shared)
}
