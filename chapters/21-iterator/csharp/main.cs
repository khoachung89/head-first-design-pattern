#:property PublishAot=false
// Món Tới: đọc đơn từ ba nguồn bằng một vòng lặp. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

Order[] counter = [new("T1", 90_000), new("T2", 75_000)];
var app = new Dictionary<string, Order>
{
    ["A1"] = new("A1", 120_000),
    ["A2"] = new("A2", 60_000),
};

Report("Tại quầy", counter);
Report("Trên app", app.Values);
Report("Đối tác", PartnerOrders());

Console.WriteLine("Tìm đơn đầu tiên từ 200000đ của đối tác");
// First của LINQ dừng ngay khi thấy, trang sau không bị tải.
Console.WriteLine($"Thấy {PartnerOrders().First(o => o.Total >= 200_000).Code}");

// Một vòng lặp cho mọi nguồn đơn.
static void Report(string name, IEnumerable<Order> orders)
{
    int count = 0, sum = 0;
    foreach (var o in orders)
    {
        count++;
        sum += o.Total;
    }
    Console.WriteLine($"{name}: {count} đơn, {sum}đ");
}

// [bo-duyet]
// yield return đưa ra một đơn rồi tạm dừng. Trình biên dịch tự sinh lớp bộ duyệt.
static IEnumerable<Order> PartnerOrders()
{
    int? number = 1;
    while (number is int n)
    {
        var page = PartnerApi.Fetch(n);
        foreach (var order in page.Orders) yield return order;
        number = page.Next;
    }
}
// [/bo-duyet]

record Order(string Code, int Total);

// Next là số trang kế tiếp, null nếu đây là trang cuối.
record Page(Order[] Orders, int? Next);

// Giả lập API của đối tác. In ra mỗi lần bị gọi để thấy lúc nào trang được tải.
static class PartnerApi
{
    public static Page Fetch(int number)
    {
        Console.WriteLine($"  tải trang {number}");
        return number switch
        {
            1 => new([new("D1", 80_000), new("D2", 95_000)], 2),
            2 => new([new("D3", 210_000), new("D4", 55_000)], 3),
            _ => new([new("D5", 70_000)], null),
        };
    }
}
