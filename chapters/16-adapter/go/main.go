// Món Tới: nối cổng thanh toán SaoPay bằng Adapter. Chạy: go run main.go
package main

import (
	"fmt"
	"strconv"
)

type PayResult string

const (
	OK        PayResult = "thành công"
	NotEnough PayResult = "không đủ tiền"
	Failed    PayResult = "thất bại"
)

// PaymentGateway là hợp đồng do Món Tới viết: tiền là số nguyên đồng.
type PaymentGateway interface {
	Charge(order string, amount int64) PayResult
	Refund(order string, amount int64) PayResult
}

// [adapter]

// SaoPayAdapter giữ client của SaoPay và nói bằng lời của Món Tới.
type SaoPayAdapter struct{ client *SaoPayClient }

func (a SaoPayAdapter) Charge(order string, amount int64) PayResult {
	return payResult(a.client.CreateTxn(order, money(amount)))
}

func (a SaoPayAdapter) Refund(order string, amount int64) PayResult {
	return payResult(a.client.ReverseTxn(order, money(amount)))
}

// SaoPay muốn số tiền dạng chữ, đã nhân 100. Cả ứng dụng chỉ có dòng này biết.
func money(amount int64) string { return strconv.FormatInt(amount*100, 10) }

func payResult(code int) PayResult {
	switch code {
	case 0:
		return OK
	case 51:
		return NotEnough
	default:
		return Failed // mã lạ thì không bao giờ coi là thành công
	}
}

// [/adapter]

// CashOnDelivery do Món Tới tự viết, nên khớp hợp đồng ngay từ đầu.
type CashOnDelivery struct{}

func (CashOnDelivery) Charge(string, int64) PayResult { return OK }
func (CashOnDelivery) Refund(string, int64) PayResult { return OK }

// SaoPayClient là thư viện của SaoPay, giả lập. Món Tới không được sửa file này.
type SaoPayClient struct{ paid map[string]bool }

func (c *SaoPayClient) CreateTxn(ref, amount string) int {
	code := 0
	if value, err := strconv.ParseInt(amount, 10, 64); err != nil || value > 50_000_000 {
		code = 51 // thẻ thử chỉ có 500.000đ
	} else {
		c.paid[ref] = true
	}
	return logCall("createTxn", ref, amount, code)
}

func (c *SaoPayClient) ReverseTxn(ref, amount string) int {
	if c.paid[ref] {
		return logCall("reverseTxn", ref, amount, 0)
	}
	return logCall("reverseTxn", ref, amount, 91)
}

func logCall(name, ref, amount string, code int) int {
	fmt.Printf("  SaoPay %s(%s, %q) = %d\n", name, ref, amount, code)
	return code
}

func show(what string, r PayResult) { fmt.Printf("%s: %s\n", what, r) }

func main() {
	var gateway PaymentGateway = SaoPayAdapter{&SaoPayClient{paid: map[string]bool{}}}
	show("Thu đơn A1", gateway.Charge("A1", 150_000))
	show("Thu đơn A2", gateway.Charge("A2", 900_000))
	show("Hoàn đơn A1", gateway.Refund("A1", 150_000))
	show("Hoàn đơn A9", gateway.Refund("A9", 80_000))

	gateway = CashOnDelivery{} // khớp sẵn hợp đồng, không cần adapter
	show("Thu đơn A3", gateway.Charge("A3", 60_000))
}
