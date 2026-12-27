// Món Tới: kiểm tra đơn bằng một chuỗi bước. Chạy: go run main.go
package main

import (
	"errors"
	"fmt"
	"slices"
)

type Order struct {
	Code    string
	Items   int
	Hour    int
	Area    string
	Voucher string
}

// [chuoi]

// Handler xử lý một đơn. Trả về nil nghĩa là nhận đơn.
type Handler func(o Order) error

// Step nhận phần đứng sau và trả về một Handler đã bọc nó.
type Step func(next Handler) Handler

// Chain gói từ bước cuối lên bước đầu.
func Chain(steps ...Step) Handler {
	h := Handler(func(Order) error { return nil }) // hết chuỗi: nhận đơn
	for _, step := range slices.Backward(steps) {
		h = step(h)
	}
	return h
}

func NotEmpty(next Handler) Handler {
	return func(o Order) error {
		if o.Items == 0 {
			return errors.New("giỏ đang trống")
		}
		return next(o)
	}
}

// [/chuoi]

func RestaurantOpen(from, to int) Step {
	return func(next Handler) Handler {
		return func(o Order) error {
			if o.Hour < from || o.Hour >= to {
				return errors.New("quán đã đóng cửa")
			}
			return next(o)
		}
	}
}

func InArea(areas ...string) Step {
	return func(next Handler) Handler {
		return func(o Order) error {
			if !slices.Contains(areas, o.Area) {
				return errors.New("ngoài vùng giao")
			}
			return next(o)
		}
	}
}

func UseVoucher(live map[string]bool) Step {
	return func(next Handler) Handler {
		return func(o Order) error {
			if o.Voucher == "" {
				return next(o)
			}
			if !live[o.Voucher] {
				return fmt.Errorf("voucher %s không còn dùng được", o.Voucher)
			}
			err := next(o)
			if err == nil {
				delete(live, o.Voucher) // chỉ trừ khi đơn thật sự được nhận
			}
			return err
		}
	}
}

// Log không chặn ai. Đứng đầu chuỗi nên thấy câu trả lời cuối cùng của mọi đơn.
func Log(next Handler) Handler {
	return func(o Order) error {
		err := next(o)
		if err != nil {
			fmt.Printf("%s: từ chối, %v\n", o.Code, err)
		} else {
			fmt.Printf("%s: nhận đơn\n", o.Code)
		}
		return err
	}
}

func main() {
	live := map[string]bool{"GIAM20": true} // voucher còn dùng được
	open := RestaurantOpen(7, 22)

	delivery := Chain(Log, NotEmpty, open, InArea("Quận 1", "Quận 3"), UseVoucher(live))
	for _, o := range []Order{
		{"D-21", 0, 12, "Quận 1", ""},
		{"D-22", 2, 23, "Quận 1", ""},
		{"D-23", 2, 12, "Thủ Đức", "GIAM20"},
		{"D-23", 2, 12, "Quận 3", "GIAM20"}, // sửa địa chỉ
		{"D-24", 2, 12, "Quận 1", "TET"},
	} {
		delivery(o)
	}

	// Khách tự tới lấy: cùng các bước, chỉ bỏ vùng giao.
	pickup := Chain(Log, NotEmpty, open, UseVoucher(live))
	pickup(Order{"D-25", 1, 12, "Thủ Đức", ""})
}
