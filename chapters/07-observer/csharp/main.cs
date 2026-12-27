#:property PublishAot=false
// Món Tới: báo tin đổi trạng thái đơn bằng Observer. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var order = new Order("DH01", 120_000);
var app = new CustomerApp();
var points = new LoyaltyPoints();

order.StatusChanged += app.OnChange;
order.StatusChanged += Kitchen;
order.StatusChanged += points.OnChange;

order.SetStatus("đang nấu");
order.SetStatus("đang giao");

Console.WriteLine("Bếp xong việc, thôi nghe");
order.StatusChanged -= Kitchen;             // hàm có tên thì mới gỡ ra được

app.Online = false;                         // điện thoại khách mất mạng
order.SetStatus("hoàn tất");
Console.WriteLine($"Tổng điểm: {points.Total}");

static void Kitchen(Order o, string status) => Console.WriteLine($"  Màn hình bếp: {status}");

// [don]
class Order(string code, int total)
{
    string status = "mới";

    public int Total => total;

    // Từ khóa event lo sẵn danh sách: bên ngoài chỉ được += và -=, không tự báo tin được.
    public event Action<Order, string>? StatusChanged;

    public void SetStatus(string next)
    {
        if (next == status) return;         // không có gì mới thì im lặng
        status = next;
        Console.WriteLine($"{code}: {status}");

        // Gọi thẳng StatusChanged?.Invoke(...) thì một người hỏng là những người sau mất tin.
        foreach (var listener in Delegate.EnumerateInvocationList(StatusChanged))
        {
            try
            {
                listener(this, status);
            }
            catch (Exception e)
            {
                Console.WriteLine($"  Ghi lỗi: {e.Message}");
            }
        }
    }
}
// [/don]

class CustomerApp
{
    public bool Online { get; set; } = true;

    public void OnChange(Order order, string status)
    {
        if (!Online) throw new InvalidOperationException("app khách mất kết nối");
        Console.WriteLine($"  App khách: {status}");
    }
}

// Mỗi 10.000đ được 1 điểm, chỉ cộng khi đơn hoàn tất.
class LoyaltyPoints
{
    public int Total { get; private set; }

    public void OnChange(Order order, string status)
    {
        if (status != "hoàn tất") return;
        var earned = order.Total / 10_000;  // cần thêm số tiền thì hỏi lại đơn
        Total += earned;
        Console.WriteLine($"  Điểm thưởng: +{earned}");
    }
}
