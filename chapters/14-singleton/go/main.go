// Món Tới: bộ đếm số đơn và cấu hình, mỗi thứ một bản duy nhất. Chạy: go run main.go
package main

import (
	"fmt"
	"sync"
	"sync/atomic"
)

// [hai-cach]

var countersMade, configReads atomic.Int32

type orderNumbers struct{ last atomic.Int32 }

func (n *orderNumbers) Next() int { return int(n.last.Add(1)) }

// Numbers trả về bộ đếm duy nhất. OnceValue chỉ chạy hàm bên trong một lần.
var Numbers = sync.OnceValue(func() *orderNumbers {
	countersMade.Add(1)
	n := &orderNumbers{}
	n.last.Store(1000)
	return n
})

type AppConfig struct{ OpenHour int }

var (
	configOnce sync.Once
	config     *AppConfig
)

// Config dùng sync.Once, cách viết có trước OnceValue và vẫn gặp ở nhiều nơi.
func Config() *AppConfig {
	configOnce.Do(func() {
		configReads.Add(1)
		config = &AppConfig{OpenHour: 7} // thật ra thì đọc từ file
	})
	return config
}

// [/hai-cach]

// Checkout chỉ cần một hàm cho ra số, không cần biết số đến từ đâu.
type Checkout struct{ NextNumber func() int }

func (c Checkout) PlaceOrder() string { return fmt.Sprintf("số %d", c.NextNumber()) }

func main() {
	var wg sync.WaitGroup
	var numbers sync.Map
	for range 4 { // app, web, tổng đài, quầy
		wg.Add(1)
		go func() {
			defer wg.Done()
			Config()
			for range 250 {
				numbers.Store(Numbers().Next(), true)
			}
		}()
	}
	wg.Wait()

	distinct := 0
	numbers.Range(func(_, _ any) bool { distinct++; return true })
	fmt.Println("Số bộ đếm đã tạo:", countersMade.Load())
	fmt.Println("4 nơi nhận đơn lấy 1000 số, khác nhau:", distinct)
	fmt.Printf("Cấu hình đọc %d lần, mở cửa lúc %d giờ\n", configReads.Load(), Config().OpenHour)

	real := Checkout{NextNumber: Numbers().Next} // chỉ một nơi biết tới Numbers
	fmt.Println("Đơn của khách:", real.PlaceOrder())

	test := Checkout{NextNumber: func() int { return 7 }} // kiểm thử: đưa số giả vào
	fmt.Println("Đơn trong bài kiểm thử:", test.PlaceOrder())
}
