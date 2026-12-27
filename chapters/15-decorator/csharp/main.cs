#:property PublishAot=false
// Món Tới: chồng ưu đãi lên giá bằng Decorator. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

// [dung]
IPrice menu = new MenuPrice(200_000);
Print(menu);

// Cùng hai ưu đãi, khác thứ tự. Đọc từ trái sang phải là đúng thứ tự tính.
Print(menu.PercentOff(10).AmountOff(20_000));
Print(menu.AmountOff(20_000).PercentOff(10));

// Hai phiếu là hai lớp bọc cùng loại, thêm phí dịch vụ ở ngoài cùng.
Print(menu.AmountOff(20_000).AmountOff(10_000).ServiceFee(5_000));
// [/dung]

static void Print(IPrice p) => Console.WriteLine($"{p.Note}: {p.Amount}đ");

interface IPrice
{
    int Amount { get; }     // số tiền phải trả
    string Note { get; }    // giải thích cho khách vì sao ra số đó
}

// Giá gốc, nằm trong cùng. Không bọc ai cả.
record MenuPrice(int Amount) : IPrice
{
    public string Note => "Giá món";
}

// Giảm theo phần trăm của số tiền bên trong.
record PercentOff(IPrice Inner, int Percent) : IPrice
{
    public int Amount => Inner.Amount * (100 - Percent) / 100;
    public string Note => $"{Inner.Note}, giảm {Percent}%";
}

// Trừ một số tiền cố định, không bao giờ xuống dưới 0.
record AmountOff(IPrice Inner, int Off) : IPrice
{
    public int Amount => Math.Max(0, Inner.Amount - Off);
    public string Note => $"{Inner.Note}, trừ {Off}đ";
}

// Cộng phí dịch vụ.
record ServiceFee(IPrice Inner, int Fee) : IPrice
{
    public int Amount => Inner.Amount + Fee;
    public string Note => $"{Inner.Note}, phí dịch vụ {Fee}đ";
}

// [mo-rong]
// Phương thức mở rộng chỉ gọi new giúp, để chuỗi bọc đọc được từ trái sang phải.
static class PriceExtensions
{
    public static IPrice PercentOff(this IPrice p, int percent) => new PercentOff(p, percent);
    public static IPrice AmountOff(this IPrice p, int off) => new AmountOff(p, off);
    public static IPrice ServiceFee(this IPrice p, int fee) => new ServiceFee(p, fee);
}
// [/mo-rong]
