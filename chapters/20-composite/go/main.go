// Món Tới: doanh thu theo khu vực bằng Composite. Chạy: go run main.go
package main

import "fmt"

// Area là hợp đồng chung của quán và nhóm.
type Area interface {
	Name() string
	Revenue() int
	ShopCount() int
	Print(indent string)
}

// Shop là lá: không chứa ai, tự trả lời bằng số liệu của mình.
type Shop struct {
	Title string
	Sold  int
}

func (s Shop) Name() string        { return s.Title }
func (s Shop) Revenue() int        { return s.Sold }
func (s Shop) ShopCount() int      { return 1 }
func (s Shop) Print(indent string) { fmt.Printf("%s%s: %dđ\n", indent, s.Title, s.Sold) }

// [nhom]

// Group chứa quán hoặc nhóm khác, và không cần biết là loại nào.
type Group struct {
	Title    string
	Children []Area
}

func (g Group) Name() string { return g.Title }

func (g Group) Revenue() int {
	sum := 0
	for _, child := range g.Children {
		sum += child.Revenue() // hỏi lại đúng câu đó
	}
	return sum
}

func (g Group) ShopCount() int {
	count := 0
	for _, child := range g.Children {
		count += child.ShopCount()
	}
	return count
}

func (g Group) Print(indent string) {
	fmt.Printf("%s%s: %dđ\n", indent, g.Title, g.Revenue())
	for _, child := range g.Children {
		child.Print(indent + "  ")
	}
}

// [/nhom]

// report nhận quán hay nhóm đều được, vì chỉ dùng hợp đồng chung.
func report(a Area) {
	fmt.Printf("Báo cáo %s: %dđ, %d quán\n", a.Name(), a.Revenue(), a.ShopCount())
}

func main() {
	market := Group{"Chợ đêm", []Area{
		Shop{"Chè Bà Tư", 1_500_000},
		Shop{"Bánh tráng Chị Năm", 2_500_000},
	}}
	bunCha := Shop{"Bún chả Anh Ba", 3_000_000}
	city := Group{"TP.HCM", []Area{
		Group{"Quận 1", []Area{
			Shop{"Cơm tấm Dì Sáu", 4_000_000},
			Shop{"Phở Cô Hạnh", 2_500_000},
			market, // nhóm nằm trong nhóm
		}},
		Group{"Quận 3", []Area{bunCha}},
	}}

	city.Print("")

	report(bunCha)                  // một quán
	report(market)                  // một khu chợ
	report(Group{"Cả nước", []Area{ // thêm hẳn một cấp ở trên
		city,
		Group{"Đà Nẵng", []Area{Shop{"Mì Quảng Cô Ba", 2_000_000}}},
	}})
}
