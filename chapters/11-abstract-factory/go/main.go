// Món Tới ở hai nước: mỗi nước một bộ đồ đi cùng nhau. Chạy: go run main.go
package main

import "fmt"

type Address struct{ Street, Area, City, Postcode string }

type Invoice interface {
	Add(price int)
	Total() int
	Text() string
}

// [bo]

// CountryKit là nhà máy trừu tượng: một lần hỏi, đủ bộ cho một nước.
type CountryKit interface {
	AskPayment(amount int) string
	FormatAddress(a Address) string
	NewInvoice(code string) Invoice
}

type ThailandKit struct{}

func (ThailandKit) AskPayment(amount int) string {
	return fmt.Sprintf("Quét PromptPay %d THB", amount)
}

func (ThailandKit) FormatAddress(a Address) string {
	return fmt.Sprintf("%s, %s, %s %s", a.Street, a.Area, a.City, a.Postcode)
}

func (ThailandKit) NewInvoice(code string) Invoice { return &ThaiInvoice{tally{code: code}} }

// [/bo]

type VietnamKit struct{}

func (VietnamKit) AskPayment(amount int) string {
	return fmt.Sprintf("Quét VietQR %dđ", amount)
}

func (VietnamKit) FormatAddress(a Address) string {
	return fmt.Sprintf("%s, %s, %s", a.Street, a.Area, a.City)
}

func (VietnamKit) NewInvoice(code string) Invoice { return &VietnamInvoice{tally{code: code}} }

// tally là phần cộng tiền giống nhau ở mọi nước, được nhúng vào từng loại hóa đơn.
type tally struct {
	code         string
	items, total int
}

func (t *tally) Add(price int) { t.items++; t.total += price }
func (t *tally) Total() int    { return t.total }

type VietnamInvoice struct{ tally }

func (i *VietnamInvoice) Text() string {
	return fmt.Sprintf("Hóa đơn %s: %d món, tổng %dđ", i.code, i.items, i.total)
}

type ThaiInvoice struct{ tally }

func (i *ThaiInvoice) Text() string {
	return fmt.Sprintf("Receipt %s: %d items, total %d THB", i.code, i.items, i.total)
}

// Place không biết đây là nước nào, chỉ dùng đồ trong bộ.
func Place(kit CountryKit, code string, to Address, prices ...int) {
	invoice := kit.NewInvoice(code)
	for _, price := range prices {
		invoice.Add(price)
	}

	fmt.Println("Giao tới", kit.FormatAddress(to))
	fmt.Println(" ", kit.AskPayment(invoice.Total()))
	fmt.Println(" ", invoice.Text())
}

// kits là nơi duy nhất gắn mã nước với bộ của nó.
var kits = map[string]CountryKit{"VN": VietnamKit{}, "TH": ThailandKit{}}

func main() {
	lan := Address{Street: "12 Lê Lợi", Area: "phường Bến Thành", City: "TP.HCM"}
	Place(kits["VN"], "D-41", lan, 65_000, 55_000)

	somchai := Address{"99 Sukhumvit Rd", "Khlong Toei", "Bangkok", "10110"}
	Place(kits["TH"], "D-42", somchai, 120, 60)
}
