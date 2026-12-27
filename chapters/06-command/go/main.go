// Món Tới: sửa đơn có hoàn tác và làm lại bằng Command. Chạy: go run main.go
package main

import (
	"fmt"
	"slices"
	"strings"
)

type line struct {
	dish string
	qty  int
}

// Order là nơi làm thật, không biết gì về mệnh lệnh hay lịch sử.
type Order struct {
	lines []line // map của Go không giữ thứ tự, nên dùng slice
	note  string
}

// at trả về dòng của món, tạo dòng mới với số 0 nếu chưa có.
func (o *Order) at(dish string) *line {
	i := slices.IndexFunc(o.lines, func(l line) bool { return l.dish == dish })
	if i < 0 {
		o.lines = append(o.lines, line{dish: dish})
		i = len(o.lines) - 1
	}
	return &o.lines[i]
}

func (o *Order) String() string {
	var parts []string
	for _, l := range o.lines {
		if l.qty > 0 {
			parts = append(parts, fmt.Sprintf("%s %d", l.dish, l.qty))
		}
	}
	text := strings.Join(parts, ", ")
	if o.note != "" {
		text += " (" + o.note + ")"
	}
	return text
}

// [menh-lenh]

// Command: Run làm việc rồi trả về đúng cái hàm để quay lại.
type Command struct {
	Name string
	Run  func() (undo func())
}

func SetQuantity(o *Order, dish string, qty int) Command {
	return Command{fmt.Sprintf("đổi %s thành %d", dish, qty), func() func() {
		old := o.at(dish).qty // hàm trả về nhớ giúp số cũ
		o.at(dish).qty = qty
		return func() { o.at(dish).qty = old }
	}}
}

func AddDish(o *Order, dish string, qty int) Command {
	return Command{fmt.Sprintf("thêm %d %s", qty, dish), func() func() {
		return SetQuantity(o, dish, o.at(dish).qty+qty).Run()
	}}
}

func SetNote(o *Order, note string) Command {
	return Command{"ghi chú: " + note, func() func() {
		old := o.note
		o.note = note
		return func() { o.note = old }
	}}
}

// Macro gộp nhiều mệnh lệnh thành một, nên hoàn tác một lần là hết.
func Macro(name string, steps ...Command) Command {
	return Command{name, func() func() {
		var undos []func()
		for _, s := range steps {
			undos = append(undos, s.Run())
		}
		return func() {
			for _, undo := range slices.Backward(undos) { // lùi từ việc cuối
				undo()
			}
		}
	}}
}

// [/menh-lenh]

type entry struct {
	cmd  Command
	undo func()
}

// History là nơi bấm nút. Nó không biết mệnh lệnh nào làm việc gì.
type History struct {
	done   []entry
	undone []Command
}

func (h *History) Run(c Command) {
	h.done = append(h.done, entry{c, c.Run()})
	h.undone = nil // đã rẽ sang hướng khác, hết đường làm lại
}

func (h *History) Undo() {
	if n := len(h.done); n > 0 {
		last := h.done[n-1]
		h.done = h.done[:n-1]
		last.undo()
		h.undone = append(h.undone, last.cmd)
	}
}

func (h *History) Redo() {
	if n := len(h.undone); n > 0 {
		c := h.undone[n-1]
		h.undone = h.undone[:n-1]
		h.done = append(h.done, entry{c, c.Run()})
	}
}

func (h *History) String() string {
	var names []string
	for _, e := range h.done {
		names = append(names, e.cmd.Name)
	}
	return strings.Join(names, " | ")
}

func main() {
	order, history := &Order{}, &History{}

	history.Run(AddDish(order, "Phở", 2))
	history.Run(AddDish(order, "Trà đá", 3))
	history.Run(SetQuantity(order, "Trà đá", 5))
	fmt.Println("Sau 3 lần sửa:", order)

	history.Undo()
	fmt.Println("Hoàn tác:", order)
	history.Undo()
	fmt.Println("Hoàn tác:", order)
	history.Redo()
	fmt.Println("Làm lại:", order)

	history.Run(Macro("Suất gia đình", // một nút, ba việc
		AddDish(order, "Cơm gà", 4),
		AddDish(order, "Canh chua", 1),
		SetNote(order, "thêm 4 chén")))
	fmt.Println("Suất gia đình:", order)
	history.Undo()
	fmt.Println("Hoàn tác:", order)
	fmt.Println("Nhật ký:", history)
}
