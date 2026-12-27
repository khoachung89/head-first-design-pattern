#:property PublishAot=false
// Món Tới: doanh thu theo khu vực bằng Composite. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var market = new Group("Chợ đêm")
{
    new Shop("Chè Bà Tư", 1_500_000),
    new Shop("Bánh tráng Chị Năm", 2_500_000),
};
var bunCha = new Shop("Bún chả Anh Ba", 3_000_000);
var city = new Group("TP.HCM")
{
    new Group("Quận 1")
    {
        new Shop("Cơm tấm Dì Sáu", 4_000_000),
        new Shop("Phở Cô Hạnh", 2_500_000),
        market,                             // nhóm nằm trong nhóm
    },
    new Group("Quận 3") { bunCha },
};

city.Print("");

Report(bunCha);                             // một quán
Report(market);                             // một khu chợ
Report(new Group("Cả nước")                 // thêm hẳn một cấp ở trên
{
    city,
    new Group("Đà Nẵng") { new Shop("Mì Quảng Cô Ba", 2_000_000) },
});

// Nhận quán hay nhóm đều được, vì chỉ dùng hợp đồng chung.
static void Report(IArea a) =>
    Console.WriteLine($"Báo cáo {a.Name}: {a.Revenue}đ, {a.ShopCount} quán");

interface IArea
{
    string Name { get; }
    long Revenue { get; }
    int ShopCount { get; }
    void Print(string indent);
}

// Lá: không chứa ai, tự trả lời bằng số liệu của mình.
record Shop(string Name, long Revenue) : IArea
{
    public int ShopCount => 1;
    public void Print(string indent) => Console.WriteLine($"{indent}{Name}: {Revenue}đ");
}

// [nhom]
// Có Add và IEnumerable nên dùng được cú pháp { ... } để dựng cây.
class Group(string name) : IArea, IEnumerable<IArea>
{
    private readonly List<IArea> children = [];

    public void Add(IArea child) => children.Add(child);

    public string Name => name;
    public long Revenue => children.Sum(c => c.Revenue);        // hỏi lại đúng câu đó
    public int ShopCount => children.Sum(c => c.ShopCount);

    public void Print(string indent)
    {
        Console.WriteLine($"{indent}{Name}: {Revenue}đ");
        foreach (var child in children) child.Print(indent + "  ");
    }

    public IEnumerator<IArea> GetEnumerator() => children.GetEnumerator();
    System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() =>
        GetEnumerator();
}
// [/nhom]
