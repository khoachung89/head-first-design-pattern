// Món Tới: luật khuyến mãi viết bằng câu ngắn, dùng Interpreter. Chạy: rustc main.rs && ./main

struct Order {
    total: u32,
    km: u32,
    area: &'static str,
    rank: &'static str,
}

// [luat]
/// Đổi tên trường ngay lúc đọc câu, nên lúc chạy không còn chữ nào để gõ sai.
enum Number { Total, Km }
enum Text { Area, Rank }

/// Một luật, hoặc một mẩu của luật.
enum Rule {
    AtLeast(Number, u32),
    Is(Text, String),
    And(Box<Rule>, Box<Rule>), // Box vì kiểu này chứa chính nó
    Or(Box<Rule>, Box<Rule>),
}

impl Rule {
    fn matches(&self, o: &Order) -> bool {
        match self {
            Rule::AtLeast(Number::Total, min) => o.total >= *min,
            Rule::AtLeast(Number::Km, min) => o.km >= *min,
            Rule::Is(Text::Area, text) => o.area == text,
            Rule::Is(Text::Rank, text) => o.rank == text,
            Rule::And(left, right) => left.matches(o) && right.matches(o),
            Rule::Or(left, right) => left.matches(o) || right.matches(o),
        }
    }
}
// [/luat]

/// luật      = nhóm { "hoặc" nhóm }
/// nhóm      = điều kiện { "và" điều kiện }
/// điều kiện = "(" luật ")" | trường ">=" số | trường "=" chữ
struct Parser<'a> {
    words: std::iter::Peekable<std::str::SplitWhitespace<'a>>,
}

fn parse(sentence: &str) -> Result<Rule, String> {
    let spaced = sentence.replace('(', " ( ").replace(')', " ) ");
    let mut p = Parser { words: spaced.split_whitespace().peekable() };
    let rule = p.rule()?;
    match p.words.next() {
        Some(word) => Err(format!("thừa \"{word}\"")),
        None => Ok(rule),
    }
}

impl<'a> Parser<'a> {
    fn rule(&mut self) -> Result<Rule, String> {
        let mut left = self.group()?;
        while self.take("hoặc") {
            left = Rule::Or(Box::new(left), Box::new(self.group()?));
        }
        Ok(left)
    }

    fn group(&mut self) -> Result<Rule, String> {
        let mut left = self.condition()?;
        while self.take("và") {
            left = Rule::And(Box::new(left), Box::new(self.condition()?));
        }
        Ok(left)
    }

    fn condition(&mut self) -> Result<Rule, String> {
        if self.take("(") {
            let inside = self.rule()?;
            return if self.take(")") { Ok(inside) } else { Err("thiếu dấu )".into()) };
        }
        let (field, op, value) = (self.next()?, self.next()?, self.next()?);
        let number = || value.parse().map_err(|_| format!("\"{value}\" không phải là số"));
        match (field, op) {
            ("tổng", ">=") => Ok(Rule::AtLeast(Number::Total, number()?)),
            ("km", ">=") => Ok(Rule::AtLeast(Number::Km, number()?)),
            ("khu", "=") => Ok(Rule::Is(Text::Area, value.into())),
            ("hạng", "=") => Ok(Rule::Is(Text::Rank, value.into())),
            _ => Err(format!("không hiểu \"{field} {op}\"")),
        }
    }

    /// Đúng chữ đang chờ thì đi tiếp.
    fn take(&mut self, word: &str) -> bool {
        self.words.next_if(|w| *w == word).is_some()
    }

    fn next(&mut self) -> Result<&'a str, String> {
        self.words.next().ok_or_else(|| "câu chưa viết hết".into())
    }
}

fn main() {
    let a = Order { total: 180_000, km: 2, area: "Q1", rank: "thường" };
    let b = Order { total: 120_000, km: 3, area: "Q3", rank: "vàng" };
    let verdict = |ok| if ok { "được giảm" } else { "không" };

    let sentences = [
        // thật ra đọc từ cơ sở dữ liệu
        "tổng >= 150000 và khu = Q1",
        "hạng = vàng hoặc tổng >= 150000 và khu = Q1",
        "(hạng = vàng hoặc tổng >= 150000) và khu = Q1",
        "tuổi >= 18",
    ];
    for s in sentences {
        println!("{s}");
        match parse(s) {
            // đọc một lần, dùng cho mọi đơn
            Ok(rule) => {
                println!("  đơn A: {}", verdict(rule.matches(&a)));
                println!("  đơn B: {}", verdict(rule.matches(&b)));
            }
            Err(e) => println!("  luật sai: {e}"),
        }
    }
}
