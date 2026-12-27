#:property PublishAot=false
// Món Tới: luật khuyến mãi viết bằng câu ngắn, dùng Interpreter. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var a = new Order(180_000, 2, "Q1", "thường");
var b = new Order(120_000, 3, "Q3", "vàng");

string[] sentences =                            // thật ra đọc từ cơ sở dữ liệu
[
    "tổng >= 150000 và khu = Q1",
    "hạng = vàng hoặc tổng >= 150000 và khu = Q1",
    "(hạng = vàng hoặc tổng >= 150000) và khu = Q1",
    "tuổi >= 18",
];

foreach (var s in sentences)
{
    Console.WriteLine(s);
    try
    {
        var rule = Parser.Parse(s);             // đọc một lần, dùng cho mọi đơn
        Console.WriteLine($"  đơn A: {(rule.Matches(a) ? "được giảm" : "không")}");
        Console.WriteLine($"  đơn B: {(rule.Matches(b) ? "được giảm" : "không")}");
    }
    catch (FormatException e)
    {
        Console.WriteLine($"  luật sai: {e.Message}");
    }
}

record Order(int Total, int Km, string Area, string Rank);

// Một luật, hoặc một mẩu của luật. Tất cả trả lời cùng một câu hỏi.
abstract record Rule
{
    public abstract bool Matches(Order o);
}

// Lá: giữ luôn cách lấy số từ đơn, nên lúc chạy không phải tra tên trường nữa.
record AtLeast(Func<Order, int> Read, int Min) : Rule
{
    public override bool Matches(Order o) => Read(o) >= Min;
}

record Is(Func<Order, string> Read, string Text) : Rule
{
    public override bool Matches(Order o) => Read(o) == Text;
}

record And(Rule Left, Rule Right) : Rule
{
    public override bool Matches(Order o) => Left.Matches(o) && Right.Matches(o);
}

record Or(Rule Left, Rule Right) : Rule
{
    public override bool Matches(Order o) => Left.Matches(o) || Right.Matches(o);
}

// luật      = nhóm { "hoặc" nhóm }
// nhóm      = điều kiện { "và" điều kiện }
// điều kiện = "(" luật ")" | trường ">=" số | trường "=" chữ
class Parser
{
    private static readonly Dictionary<string, Func<Order, int>> Numbers = new()
    {
        ["tổng"] = o => o.Total,
        ["km"] = o => o.Km,
    };
    private static readonly Dictionary<string, Func<Order, string>> Texts = new()
    {
        ["khu"] = o => o.Area,
        ["hạng"] = o => o.Rank,
    };

    private readonly string[] words;
    private int at;                             // chữ sắp đọc

    private Parser(string s) =>
        words = s.Replace("(", " ( ").Replace(")", " ) ")
            .Split(' ', StringSplitOptions.RemoveEmptyEntries);

    public static Rule Parse(string sentence)
    {
        var p = new Parser(sentence);
        var rule = p.WholeRule();
        if (p.at < p.words.Length) throw new FormatException($"thừa \"{p.words[p.at]}\"");
        return rule;
    }

    private Rule WholeRule()
    {
        var left = Group();
        while (Take("hoặc")) left = new Or(left, Group());
        return left;
    }

    private Rule Group()
    {
        var left = Condition();
        while (Take("và")) left = new And(left, Condition());
        return left;
    }

    private Rule Condition()
    {
        if (Take("("))
        {
            var inside = WholeRule();
            return Take(")") ? inside : throw new FormatException("thiếu dấu )");
        }
        string field = Next(), op = Next(), value = Next();
        if (op == ">=" && Numbers.TryGetValue(field, out var number))
            return int.TryParse(value, out var min)
                ? new AtLeast(number, min)
                : throw new FormatException($"\"{value}\" không phải là số");
        if (op == "=" && Texts.TryGetValue(field, out var text)) return new Is(text, value);
        throw new FormatException($"không hiểu \"{field} {op}\"");
    }

    private bool Take(string word)              // đúng chữ đang chờ thì đi tiếp
    {
        if (at == words.Length || words[at] != word) return false;
        at++;
        return true;
    }

    private string Next() =>
        at < words.Length ? words[at++] : throw new FormatException("câu chưa viết hết");
}
