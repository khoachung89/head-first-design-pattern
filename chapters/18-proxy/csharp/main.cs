#:property PublishAot=false
// Món Tới: ba kiểu Proxy cho ảnh món và doanh thu. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.WriteLine("Khách mở thực đơn ba món");
IPhoto[] menu = [new LazyPhoto("cơm tấm"), new LazyPhoto("bún bò"), new LazyPhoto("chè")];
Console.WriteLine("Khách bấm vào bún bò, hai lần");
menu[1].Show();
menu[1].Show();

IRevenue shared = new CachedRevenue(new RevenueTable());    // cả hai người dùng chung
Print("chủ quán", new GuardedRevenue(shared, "chủ quán"));
Print("chủ quán", new GuardedRevenue(shared, "chủ quán"));
Print("tài xế", new GuardedRevenue(shared, "tài xế"));

static void Print(string who, IRevenue revenue)
{
    try
    {
        Console.WriteLine($"{who} xem tháng 5: {revenue.Of(5)}đ");
    }
    catch (UnauthorizedAccessException e)
    {
        Console.WriteLine($"{who} xem tháng 5: {e.Message}");
    }
}

interface IPhoto
{
    void Show();
}

// Ảnh thật. Tạo ra là phải tải, nên tốn.
class RealPhoto : IPhoto
{
    readonly string dish;

    public RealPhoto(string dish)
    {
        this.dish = dish;
        Console.WriteLine($"  tải ảnh {dish}");
    }

    public void Show() => Console.WriteLine($"  hiện ảnh {dish}");
}

// [anh]
// Lazy<T> của .NET lo việc chỉ tạo một lần, kể cả khi nhiều luồng cùng hỏi.
class LazyPhoto(string dish) : IPhoto
{
    readonly Lazy<RealPhoto> real = new(() => new RealPhoto(dish));

    public void Show() => real.Value.Show();
}
// [/anh]

interface IRevenue
{
    int Of(int month);
}

// Đối tượng thật: cộng sổ mỗi lần được hỏi.
class RevenueTable : IRevenue
{
    public int Of(int month)
    {
        Console.WriteLine($"  cộng sổ tháng {month}");
        return 84_000_000;
    }
}

// Đã hỏi tháng nào thì nhớ tháng đó.
class CachedRevenue(IRevenue real) : IRevenue
{
    readonly Dictionary<int, int> known = [];

    public int Of(int month)
    {
        if (!known.TryGetValue(month, out var amount)) known[month] = amount = real.Of(month);
        return amount;
    }
}

// Canh cửa: không phải chủ quán thì dừng ở đây.
class GuardedRevenue(IRevenue real, string role) : IRevenue
{
    public int Of(int month) => role == "chủ quán"
        ? real.Of(month)
        : throw new UnauthorizedAccessException("không có quyền");
}
