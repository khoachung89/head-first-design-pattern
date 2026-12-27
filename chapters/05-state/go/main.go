// Món Tới: vòng đời đơn hàng bằng State. Chạy: go run main.go
package main

import "fmt"

// [trang-thai]

// State: mỗi hàm trả về trạng thái kế tiếp, hoặc lỗi nếu không cho phép.
type State interface {
	Name() string
	Accept() (State, error)
	HandOver(driver string) (State, error)
	Complete() (State, error)
	Cancel(o *Order) (State, error)
}

// refuseAll từ chối mọi việc. Các trạng thái nhúng nó rồi chỉ viết việc mình cho phép.
type refuseAll struct{ name string }

func (r refuseAll) Name() string                   { return r.name }
func (r refuseAll) Accept() (State, error)         { return r.refuse("nhận") }
func (r refuseAll) HandOver(string) (State, error) { return r.refuse("giao tài xế") }
func (r refuseAll) Complete() (State, error)       { return r.refuse("hoàn tất") }
func (r refuseAll) Cancel(*Order) (State, error)   { return r.refuse("hủy") }

func (r refuseAll) refuse(action string) (State, error) {
	return nil, fmt.Errorf("đơn %s thì không thể %s", r.name, action)
}

type fresh struct{ refuseAll }
type cooking struct{ refuseAll }
type delivering struct{ refuseAll }

func (fresh) Accept() (State, error) { return cooking{refuseAll{"đang nấu"}}, nil }
func (fresh) Cancel(o *Order) (State, error) {
	o.refunded += o.total // chưa nấu gì: trả đủ
	return cancelled, nil
}

// HandOver: chỉ lúc đang giao mới có tài xế, nên tên tài xế vào thẳng trạng thái đó.
func (cooking) HandOver(driver string) (State, error) {
	return delivering{refuseAll{"đang giao (" + driver + ")"}}, nil
}
func (cooking) Cancel(o *Order) (State, error) {
	o.refunded += o.total / 2 // quán đã tốn nguyên liệu
	return cancelled, nil
}

func (delivering) Complete() (State, error) { return done, nil }

// Hai trạng thái cuối từ chối tất cả, không cần kiểu riêng.
var (
	done      = refuseAll{"hoàn tất"}
	cancelled = refuseAll{"đã hủy"}
)

// [/trang-thai]

type Order struct {
	total, refunded int
	state           State // luôn có đúng một trạng thái
}

func NewOrder(total int) *Order {
	return &Order{total: total, state: fresh{refuseAll{"mới"}}}
}

// move chỉ đổi trạng thái khi không có lỗi.
func (o *Order) move(next State, err error) error {
	if err == nil {
		o.state = next
	}
	return err
}

func (o *Order) Accept() error                { return o.move(o.state.Accept()) }
func (o *Order) HandOver(driver string) error { return o.move(o.state.HandOver(driver)) }
func (o *Order) Complete() error              { return o.move(o.state.Complete()) }
func (o *Order) Cancel() error                { return o.move(o.state.Cancel(o)) }

func (o *Order) String() string {
	if o.refunded > 0 {
		return fmt.Sprintf("%s, hoàn lại %dđ", o.state.Name(), o.refunded)
	}
	return o.state.Name()
}

// step nhận kết quả của việc vừa làm, rồi in trạng thái mới hoặc lý do từ chối.
func step(label string, o *Order, err error) {
	if err != nil {
		fmt.Printf("  %s: từ chối, %v\n", label, err)
		return
	}
	fmt.Printf("  %s: %v\n", label, o)
}

func main() {
	first := NewOrder(120_000)
	fmt.Println("Đơn 1:", first)
	step("Nhận đơn", first, first.Accept())
	step("Giao tài xế", first, first.HandOver("Tú"))
	step("Hủy", first, first.Cancel())
	step("Hoàn tất", first, first.Complete())

	second := NewOrder(120_000)
	fmt.Println("Đơn 2:", second)
	step("Nhận đơn", second, second.Accept())
	step("Hủy", second, second.Cancel())
	step("Hoàn tất", second, second.Complete())
}
