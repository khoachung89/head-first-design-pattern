#:property PublishAot=false
// Món Tới: tính phí giao bằng Strategy. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var order = new Order(120_000, 4, new ByDistance().Of);
Print("Theo quãng đường", order);

order.FeeRule = new FlatFee(15_000).Of;     // khu mới mở: đồng giá
Print("Đồng giá", order);

order.FeeRule = MemberFee;                  // khách là hội viên
Print("Hội viên", order);

order.FeeRule = o => 8_000 * o.Km;          // trời mưa
Print("Trời mưa", order);

static void Print(string name, Order o) =>
    Console.WriteLine($"{name}: phí {o.Fee}đ, khách trả {o.ToPay}đ");

// Miễn phí khi đơn từ 100.000đ, còn lại 10.000đ. Một hàm thường cũng là một chiến lược.
static int MemberFee(Order o) => o.Total >= 100_000 ? 0 : 10_000;

// [hop-dong]
// Hợp đồng chỉ có một hàm, nên trong C# một delegate là đủ, không cần interface.
delegate int ShippingFee(Order order);
// [/hop-dong]

// 12.000đ cho 2 km đầu, mỗi km sau đó thêm 5.000đ.
class ByDistance
{
    public int Of(Order o) => 12_000 + 5_000 * Math.Max(0, o.Km - 2);
}

// Một giá cho mọi quãng đường. Cần nhớ con số nên là một lớp.
class FlatFee(int amount)
{
    public int Of(Order o) => amount;
}

class Order(int total, int km, ShippingFee feeRule)
{
    public int Total => total;
    public int Km => km;
    public ShippingFee FeeRule { get; set; } = feeRule;

    public int Fee => FeeRule(this);        // giao việc tính cho chiến lược
    public int ToPay => Total + Fee;
}
