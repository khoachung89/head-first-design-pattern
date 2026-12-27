// Món Tới: mười nghìn ghim, bốn biểu tượng dùng chung. Chạy: go run main.go
package main

import "fmt"

// Icon là phần dùng chung. Trường viết thường nên package khác không sửa được.
type Icon struct {
	kind string
	dots [32 * 32]uint32 // thật ra thì tải hình vào đây
}

// DrawAt nhận vị trí và viền lúc vẽ, vì đó là chuyện của từng ghim.
func (i *Icon) DrawAt(x, y int, selected bool) string {
	border := ""
	if selected {
		border = ", viền đậm"
	}
	return fmt.Sprintf("biểu tượng %s tại (%d, %d)%s", i.kind, x, y, border)
}

// IconShelf là nơi duy nhất tạo biểu tượng. Loại nào có rồi thì đưa lại cái cũ.
type IconShelf map[string]*Icon

func (s IconShelf) Get(kind string) *Icon {
	icon, ok := s[kind]
	if !ok {
		icon = &Icon{kind: kind}
		s[kind] = icon
	}
	return icon
}

// [ghim]

// Pin giữ con trỏ. Nếu viết `Icon Icon` không có dấu sao thì mỗi ghim lại có một bản riêng.
type Pin struct {
	Name string
	X, Y int
	Icon *Icon
}

// [/ghim]

func (p Pin) Draw(selected bool) string {
	return p.Name + ": " + p.Icon.DrawAt(p.X, p.Y, selected)
}

func main() {
	kinds := []string{"Cơm", "Phở", "Bánh mì", "Chay"}
	shelf := IconShelf{}
	pins := make([]Pin, 10_000)
	for i := range pins {
		pins[i] = Pin{fmt.Sprintf("Quán %d", i), i, 2 * i, shelf.Get(kinds[i%4])}
	}

	dots := 0
	for _, icon := range shelf {
		dots += len(icon.dots)
	}
	fmt.Println("Số ghim:", len(pins))
	fmt.Println("Số biểu tượng:", len(shelf))
	fmt.Println("Điểm màu trong bộ nhớ:", dots)

	fmt.Println(pins[1].Draw(false))
	fmt.Println(pins[5].Draw(true)) // khách đang chạm vào ghim này
	fmt.Println(pins[9].Draw(false))
	shared := "không"
	if pins[1].Icon == pins[5].Icon { // so hai con trỏ
		shared = "có"
	}
	fmt.Println("Ghim 1 và ghim 5 chung biểu tượng:", shared)
}
