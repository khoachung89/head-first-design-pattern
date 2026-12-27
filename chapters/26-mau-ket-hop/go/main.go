// Món Tới: bảng bếp viết theo MVC. Chạy: go run main.go
package main

import (
	"fmt"
	"strings"
)

var steps = []string{"chờ nấu", "đang nấu", "xong"}

type Ticket struct {
	Code string
	Step int
}

func (t Ticket) Status() string { return steps[t.Step] }
func (t Ticket) Done() bool     { return t.Step == len(steps)-1 }

// KitchenModel giữ dữ liệu và luật. Không biết có màn hình nào.
type KitchenModel struct {
	tickets  []Ticket
	watchers []func()
}

func NewKitchenModel(codes ...string) *KitchenModel {
	m := &KitchenModel{}
	for _, c := range codes {
		m.tickets = append(m.tickets, Ticket{Code: c})
	}
	return m
}

func (m *KitchenModel) Watch(w func()) { m.watchers = append(m.watchers, w) }

func (m *KitchenModel) Advance(code string) {
	for i := range m.tickets {
		if t := &m.tickets[i]; t.Code == code && !t.Done() {
			t.Step++
		}
	}
	for _, w := range m.watchers { // Observer: báo là có thay đổi
		w()
	}
}

// Controller dịch thao tác của người dùng thành việc trên model.
type Controller interface{ Tapped(code string) }

type ChefController struct{ model *KitchenModel }

func (c ChefController) Tapped(code string) { c.model.Advance(code) }

type ReadOnlyController struct{}

func (ReadOnlyController) Tapped(string) { fmt.Println("Màn hình này chỉ để xem") }

// ListScreen vẽ model lên màn hình, chuyển thao tác cho controller.
type ListScreen struct {
	model      *KitchenModel
	controller Controller
}

func (s ListScreen) Draw() {
	var parts []string
	for _, t := range s.model.tickets {
		parts = append(parts, t.Code+": "+t.Status())
	}
	fmt.Println("[Danh sách]", strings.Join(parts, " | "))
}

func (s ListScreen) Tap(code string) { s.controller.Tapped(code) }

type CountScreen struct{ model *KitchenModel }

func (s CountScreen) Draw() {
	left := 0
	for _, t := range s.model.tickets {
		if !t.Done() {
			left++
		}
	}
	fmt.Printf("[Đếm] còn %d món\n", left)
}

func main() {
	model := NewKitchenModel("M1", "M2")
	chefScreen := ListScreen{model, ChefController{model}}
	wallScreen := ListScreen{model, ReadOnlyController{}}
	model.Watch(chefScreen.Draw)
	model.Watch(CountScreen{model}.Draw)

	chefScreen.Draw()
	fmt.Println("-- đầu bếp chạm M1")
	chefScreen.Tap("M1")
	fmt.Println("-- đầu bếp chạm M1 lần nữa")
	chefScreen.Tap("M1")
	fmt.Println("-- chạm M2 trên màn hình treo tường")
	wallScreen.Tap("M2")
}
