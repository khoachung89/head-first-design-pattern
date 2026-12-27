// Món Tới: lưu nháp giỏ hàng và quay lại bằng Memento. Chạy: go run main.go
package main

import (
	"fmt"
	"slices"
	"strings"
)

type Item struct {
	Name  string
	Price int
}

type Voucher struct {
	Code   string
	Amount int
}

// [gio]

// Cart là giỏ hàng đang sửa.
type Cart struct {
	state cartState
}

// cartState gom mọi thứ cần nhớ vào một chỗ, nên thêm trường mới không thể quên.
type cartState struct {
	items   []Item
	note    string
	voucher *Voucher // nil nếu không dùng mã; không ai sửa ruột của nó
}

// clone chép struct, rồi chép riêng slice vì phép gán chỉ chép phần đầu của slice.
func (s cartState) clone() cartState {
	s.items = slices.Clone(s.items)
	return s
}

// Draft là bản ghi nhớ. Trường viết thường nên gói khác không đọc được.
type Draft struct{ state cartState }

func (c *Cart) Save() Draft     { return Draft{c.state.clone()} }
func (c *Cart) Restore(d Draft) { c.state = d.state.clone() }

// [/gio]

func (c *Cart) Add(item Item)         { c.state.items = append(c.state.items, item) }
func (c *Cart) SetNote(note string)   { c.state.note = note }
func (c *Cart) SetVoucher(v *Voucher) { c.state.voucher = v }

func (c *Cart) Remove(name string) {
	c.state.items = slices.DeleteFunc(c.state.items, func(i Item) bool { return i.Name == name })
}

func (c *Cart) ToPay() int {
	sum := 0
	for _, item := range c.state.items {
		sum += item.Price
	}
	if c.state.voucher != nil {
		sum -= c.state.voucher.Amount
	}
	return max(0, sum)
}

func (c *Cart) String() string {
	names := make([]string, 0, len(c.state.items))
	for _, item := range c.state.items {
		names = append(names, item.Name)
	}
	code := "không mã"
	if c.state.voucher != nil {
		code = c.state.voucher.Code
	}
	dishes := strings.Join(names, ", ")
	return fmt.Sprintf("%s | %s | %s | %dđ", dishes, c.state.note, code, c.ToPay())
}

// Drafts là người giữ: cất và trả lại đúng thứ tự, không cần biết bên trong có gì.
type Drafts struct {
	stack []Draft
	max   int
}

func (d *Drafts) Push(draft Draft) {
	if len(d.stack) == d.max {
		d.stack = slices.Delete(d.stack, 0, 1) // đầy thì bỏ bản cũ nhất
	}
	d.stack = append(d.stack, draft)
}

func (d *Drafts) Pop() (Draft, bool) {
	if len(d.stack) == 0 {
		return Draft{}, false
	}
	last := d.stack[len(d.stack)-1]
	d.stack = d.stack[:len(d.stack)-1]
	return last, true
}

func main() {
	cart := &Cart{}
	drafts := &Drafts{max: 20}
	cart.Add(Item{"Cơm tấm", 50_000})
	cart.Add(Item{"Trà đào", 30_000})
	cart.SetNote("ít cay")
	cart.SetVoucher(&Voucher{"TRUA20", 20_000})
	fmt.Println("Ban đầu:  ", cart)

	drafts.Push(cart.Save())
	cart.Add(Item{"Lẩu bò", 250_000})
	fmt.Println("Sửa lần 1:", cart)

	drafts.Push(cart.Save())
	cart.Remove("Trà đào")
	cart.SetVoucher(nil)
	fmt.Println("Sửa lần 2:", cart)

	for draft, ok := drafts.Pop(); ok; draft, ok = drafts.Pop() {
		cart.Restore(draft)
		fmt.Println("Quay lại: ", cart)
	}
}
