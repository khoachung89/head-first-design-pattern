#:property PublishAot=false
// Món Tới: bộ đếm số đơn và cấu hình, mỗi thứ một bản duy nhất. Chạy: dotnet run main.cs
using System.Collections.Concurrent;

Console.OutputEncoding = System.Text.Encoding.UTF8;

var numbers = new ConcurrentDictionary<int, bool>();
var places = Enumerable.Range(0, 4).Select(i => new Thread(() =>
{
    _ = AppConfig.Instance;
    for (var k = 0; k < 250; k++) numbers.TryAdd(OrderNumbers.Instance.Next(), true);
})).ToList();
places.ForEach(t => t.Start());         // app, web, tổng đài, quầy
places.ForEach(t => t.Join());

Console.WriteLine($"Số bộ đếm đã tạo: {OrderNumbers.Made}");
Console.WriteLine($"4 nơi nhận đơn lấy 1000 số, khác nhau: {numbers.Count}");
var openHour = AppConfig.Instance.OpenHour;
Console.WriteLine($"Cấu hình đọc {AppConfig.Reads} lần, mở cửa lúc {openHour} giờ");

var real = new Checkout(OrderNumbers.Instance.Next);    // chỉ một nơi biết tới Instance
Console.WriteLine($"Đơn của khách: {real.PlaceOrder()}");

var test = new Checkout(() => 7);                       // kiểm thử: đưa số giả vào
Console.WriteLine($"Đơn trong bài kiểm thử: {test.PlaceOrder()}");

class Checkout(Func<int> nextNumber)
{
    public string PlaceOrder() => $"số {nextNumber()}";
}

// [hai-cach]
// Cách ngắn nhất: thuộc tính static. .NET bảo đảm phần khởi tạo chỉ chạy một lần.
sealed class OrderNumbers
{
    public static int Made;
    public static OrderNumbers Instance { get; } = new();

    private int last = 1000;
    private OrderNumbers() => Interlocked.Increment(ref Made);
    public int Next() => Interlocked.Increment(ref last);
}

// Lazy<T> nói rõ ý định: chỉ tạo khi có người đọc Value, và chỉ một luồng được tạo.
sealed class AppConfig
{
    public static int Reads;
    private static readonly Lazy<AppConfig> lazy = new(() => new AppConfig());
    public static AppConfig Instance => lazy.Value;

    public int OpenHour { get; }
    private AppConfig()
    {
        Interlocked.Increment(ref Reads);
        OpenHour = 7;                   // thật ra thì đọc từ file
    }
}
// [/hai-cach]
