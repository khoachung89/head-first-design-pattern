// Món Tới: gửi tin, cách tạo kênh là một hàm nằm trong struct. Chạy: go run main.go
package main

import "fmt"

type Channel interface {
	Limit() int               // số ký tự tối đa của một tin
	Deliver(text string) bool // false khi gửi hỏng
}

// [luong]

// Notifier giữ luồng gửi. Go không có lớp con, nên chỗ để thay là một trường kiểu hàm.
type Notifier struct {
	NewChannel func() Channel
}

func (n Notifier) Send(text string) {
	for range 2 {
		ch := n.NewChannel() // kênh hỏng thì bỏ, mỗi lần một kênh mới
		if ch.Deliver(shorten(text, ch.Limit())) {
			return
		}
	}
	fmt.Println("  Không gửi được, chuyển cho tổng đài")
}

// [/luong]

// shorten đếm theo rune, vì len của chuỗi đếm byte và chữ có dấu chiếm nhiều byte.
func shorten(text string, limit int) string {
	r := []rune(text)
	if len(r) <= limit {
		return text
	}
	return string(r[:limit-3]) + "..."
}

type SmsChannel struct {
	Sender string
	Line   int
}

func (SmsChannel) Limit() int { return 70 } // một tin SMS có dấu dài tối đa 70 ký tự

func (c SmsChannel) Deliver(text string) bool {
	if c.Line == 1 { // giả lập: đường truyền đầu tiên bận
		fmt.Println("  SMS đường 1: bận")
		return false
	}
	fmt.Printf("  SMS từ %s: %s\n", c.Sender, text)
	return true
}

type EmailChannel struct{ From string }

func (EmailChannel) Limit() int { return 10_000 }

func (c EmailChannel) Deliver(text string) bool {
	fmt.Printf("  Email từ %s: %s\n", c.From, text)
	return true
}

type AppChannel struct{}

func (AppChannel) Limit() int { return 45 } // vừa một dòng trên màn hình khóa

func (AppChannel) Deliver(text string) bool {
	fmt.Println("  Thông báo trên app: " + text)
	return true
}

func NewSmsNotifier() Notifier {
	opened := 0 // hàm bên dưới nhớ đã mở mấy đường truyền
	return Notifier{NewChannel: func() Channel {
		opened++
		return SmsChannel{Sender: "MONTOI", Line: opened}
	}}
}

// NotifierFor là simple factory: một hàm gom việc chọn vào một chỗ.
func NotifierFor(choice string) (Notifier, error) {
	switch choice {
	case "sms":
		return NewSmsNotifier(), nil
	case "email":
		return Notifier{func() Channel { return EmailChannel{"donhang@montoi.example"} }}, nil
	case "app":
		return Notifier{func() Channel { return AppChannel{} }}, nil
	}
	return Notifier{}, fmt.Errorf("không có kênh %s", choice)
}

func main() {
	text := "Đơn D-31 còn khoảng 5 phút nữa tới. " +
		"Tài xế Nam sẽ chờ ở sảnh tòa B, bạn xuống nhận giúp nhé."
	for _, choice := range []string{"sms", "email", "app"} {
		notifier, err := NotifierFor(choice)
		if err != nil {
			fmt.Println(err)
			continue
		}
		fmt.Println("Khách chọn", choice)
		notifier.Send(text)
	}
}
