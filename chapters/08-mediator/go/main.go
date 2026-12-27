// Món Tới: khách, quán và tài xế nói chuyện qua bàn điều phối. Chạy: go run main.go
package main

import "fmt"

// Dispatch là những việc một bên được phép báo.
type Dispatch interface {
	Placed(dish string)
	DriverLost(from *Driver)
	Cancelled(from Canceller)
}

// Canceller là bên nào cần biết khi đơn bị hủy.
type Canceller interface{ OrderCancelled() }

// Party là phần chung, được nhúng vào từng bên. Người quen duy nhất là bàn điều phối.
type Party struct {
	Name string
	Desk Dispatch
}

func (p Party) says(what string) { fmt.Println(p.Name, what) }
func (p Party) does(what string) { fmt.Printf("  %s: %s\n", p.Name, what) }

type Customer struct{ Party }

func (c *Customer) Order(dish string) { c.says("đặt " + dish); c.Desk.Placed(dish) }
func (c *Customer) Cancel()           { c.says("hủy đơn"); c.Desk.Cancelled(c) }
func (c *Customer) DriverChanged(driver string) {
	c.does("người giao mới: " + driver)
}
func (c *Customer) OrderCancelled() { c.does("được hoàn tiền") }

type Restaurant struct{ Party }

func (r *Restaurant) OutOfStock()      { r.says("báo hết món"); r.Desk.Cancelled(r) }
func (r *Restaurant) Cook(dish string) { r.does("bắt đầu nấu " + dish) }
func (r *Restaurant) OrderCancelled()  { r.does("ngừng nấu") }

type Driver struct{ Party }

func (d *Driver) BreakDown()      { d.says("báo hỏng xe"); d.Desk.DriverLost(d) }
func (d *Driver) PickUp()         { d.does("tới quán lấy món") }
func (d *Driver) OrderCancelled() { d.does("quay về, chờ đơn khác") }

// DispatchDesk là nơi duy nhất biết đủ mọi bên và luật phối hợp.
// Để ngắn, mỗi lúc chỉ lo một đơn.
type DispatchDesk struct {
	customer   *Customer
	restaurant *Restaurant
	driver     *Driver // nil khi chưa tìm được ai
	free       []*Driver
}

func (k *DispatchDesk) Placed(dish string) {
	k.restaurant.Cook(dish)
	k.assignDriver()
}

func (k *DispatchDesk) DriverLost(from *Driver) {
	if from != k.driver { // người này không giữ đơn nào
		return
	}
	k.assignDriver()
	if k.driver != nil {
		k.customer.DriverChanged(k.driver.Name)
	}
}

func (k *DispatchDesk) Cancelled(from Canceller) {
	for _, p := range []Canceller{k.customer, k.restaurant} {
		if p != from {
			p.OrderCancelled()
		}
	}
	if k.driver != nil {
		k.driver.OrderCancelled()
		k.free = append(k.free, k.driver)
		k.driver = nil
	}
}

func (k *DispatchDesk) assignDriver() {
	k.driver = nil
	if len(k.free) > 0 {
		k.driver, k.free = k.free[0], k.free[1:]
		k.driver.PickUp()
	}
}

func main() {
	desk := &DispatchDesk{}
	lan := &Customer{Party{"Khách Lan", desk}}
	coBa := &Restaurant{Party{"Quán Cô Ba", desk}}
	nam := &Driver{Party{"Tài xế Nam", desk}}
	ha := &Driver{Party{"Tài xế Hà", desk}}
	desk.customer, desk.restaurant, desk.free = lan, coBa, []*Driver{nam, ha}

	lan.Order("bún bò")
	nam.BreakDown()
	coBa.OutOfStock()

	lan.Order("cơm tấm")
	lan.Cancel()
}
