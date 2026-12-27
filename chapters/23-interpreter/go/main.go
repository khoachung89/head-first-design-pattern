// Món Tới: luật khuyến mãi viết bằng câu ngắn, dùng Interpreter. Chạy: go run main.go
package main

import (
	"errors"
	"fmt"
	"strconv"
	"strings"
)

type Order struct {
	Total, Km  int
	Area, Rank string
}

// [luat]

// Rule là một luật, hoặc một mẩu của luật. Ở đây mỗi nút của cây là một hàm.
type Rule func(o Order) bool

func atLeast(read func(Order) int, minimum int) Rule {
	return func(o Order) bool { return read(o) >= minimum }
}

func is(read func(Order) string, text string) Rule {
	return func(o Order) bool { return read(o) == text }
}

func and(left, right Rule) Rule {
	return func(o Order) bool { return left(o) && right(o) }
}

func or(left, right Rule) Rule {
	return func(o Order) bool { return left(o) || right(o) }
}

// [/luat]

// Chỉ những trường có trong hai bảng này mới được viết trong luật.
var numbers = map[string]func(Order) int{
	"tổng": func(o Order) int { return o.Total },
	"km":   func(o Order) int { return o.Km },
}

var texts = map[string]func(Order) string{
	"khu":  func(o Order) string { return o.Area },
	"hạng": func(o Order) string { return o.Rank },
}

// parser đọc câu theo ba luật ngữ pháp:
//
//	luật      = nhóm { "hoặc" nhóm }
//	nhóm      = điều kiện { "và" điều kiện }
//	điều kiện = "(" luật ")" | trường ">=" số | trường "=" chữ
type parser struct{ words []string }

func Parse(sentence string) (Rule, error) {
	spaced := strings.NewReplacer("(", " ( ", ")", " ) ").Replace(sentence)
	p := &parser{strings.Fields(spaced)}
	rule, err := p.rule()
	if err == nil && len(p.words) > 0 {
		return nil, fmt.Errorf("thừa %q", p.words[0])
	}
	return rule, err
}

func (p *parser) rule() (Rule, error) { return p.chain("hoặc", or, p.group) }

func (p *parser) group() (Rule, error) { return p.chain("và", and, p.condition) }

// chain đọc các mẩu nối với nhau bằng cùng một chữ: x và y và z.
func (p *parser) chain(
	word string, join func(a, b Rule) Rule, part func() (Rule, error),
) (Rule, error) {
	left, err := part()
	for err == nil && p.take(word) {
		var right Rule
		if right, err = part(); err == nil {
			left = join(left, right)
		}
	}
	return left, err
}

func (p *parser) condition() (Rule, error) {
	if p.take("(") {
		inside, err := p.rule()
		if err == nil && !p.take(")") {
			return nil, errors.New("thiếu dấu )")
		}
		return inside, err
	}
	if len(p.words) < 3 {
		return nil, errors.New("câu chưa viết hết")
	}
	field, op, value := p.words[0], p.words[1], p.words[2]
	p.words = p.words[3:]
	if read, ok := numbers[field]; ok && op == ">=" {
		minimum, err := strconv.Atoi(value)
		if err != nil {
			return nil, fmt.Errorf("%q không phải là số", value)
		}
		return atLeast(read, minimum), nil
	}
	if read, ok := texts[field]; ok && op == "=" {
		return is(read, value), nil
	}
	return nil, fmt.Errorf("không hiểu \"%s %s\"", field, op)
}

// take đi tiếp nếu gặp đúng chữ đang chờ.
func (p *parser) take(word string) bool {
	if len(p.words) == 0 || p.words[0] != word {
		return false
	}
	p.words = p.words[1:]
	return true
}

func verdict(ok bool) string {
	if ok {
		return "được giảm"
	}
	return "không"
}

func main() {
	a := Order{180_000, 2, "Q1", "thường"}
	b := Order{120_000, 3, "Q3", "vàng"}
	sentences := []string{ // thật ra đọc từ cơ sở dữ liệu
		"tổng >= 150000 và khu = Q1",
		"hạng = vàng hoặc tổng >= 150000 và khu = Q1",
		"(hạng = vàng hoặc tổng >= 150000) và khu = Q1",
		"tuổi >= 18",
	}
	for _, s := range sentences {
		fmt.Println(s)
		rule, err := Parse(s) // đọc một lần, dùng cho mọi đơn
		if err != nil {
			fmt.Println("  luật sai:", err)
			continue
		}
		fmt.Println("  đơn A:", verdict(rule(a)))
		fmt.Println("  đơn B:", verdict(rule(b)))
	}
}
