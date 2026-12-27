// Món Tới: loại tin và kênh gửi nối nhau bằng Bridge. Chạy: go run main.go
package main

import "fmt"

// Channel là phía kênh: đưa một dòng chữ đi, và báo lại đã tới hay chưa.
type Channel interface {
	Deliver(line string) bool
}

type SMS struct{}

func (SMS) Deliver(line string) bool {
	fmt.Println("  SMS:", line)
	return true
}

type Email struct{}

func (Email) Deliver(line string) bool {
	fmt.Println("  Email:", line)
	return true
}

// App giả lập máy khách hay ngủ: ba lần gửi mới tới một lần.
type App struct{ count int }

func (a *App) Deliver(line string) bool {
	a.count++
	if a.count%3 != 0 {
		fmt.Println("  Ứng dụng:", line, "(chưa tới)")
		return false
	}
	fmt.Println("  Ứng dụng:", line)
	return true
}

// [tin]

// PlainNotice gửi một lần, trượt thì thôi. Kênh nào cũng được.
type PlainNotice struct{ ch Channel }

func (n PlainNotice) Send(text string) { n.ch.Deliver(text) }

// UrgentNotice ghi chữ KHẨN, và gửi lại tới khi khách nhận được, tối đa ba lần.
type UrgentNotice struct{ ch Channel }

func (n UrgentNotice) Send(text string) {
	for range 3 {
		if n.ch.Deliver("KHẨN, " + text) {
			return
		}
	}
}

// [/tin]

func main() {
	channels := []Channel{SMS{}, Email{}, &App{}}

	fmt.Println("Tin thường qua ba kênh")
	for _, c := range channels {
		PlainNotice{c}.Send("tài xế đang tới")
	}

	fmt.Println("Tin khẩn qua ba kênh")
	for _, c := range channels {
		UrgentNotice{c}.Send("quán hết món")
	}
}
