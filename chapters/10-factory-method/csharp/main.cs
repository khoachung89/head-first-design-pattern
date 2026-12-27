#:property PublishAot=false
// Món Tới: gửi tin bằng Factory Method. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

const string text = "Đơn D-31 còn khoảng 5 phút nữa tới. "
    + "Tài xế Nam sẽ chờ ở sảnh tòa B, bạn xuống nhận giúp nhé.";
foreach (var choice in new[] { "sms", "email", "app" })
{
    Console.WriteLine($"Khách chọn {choice}");
    NotifierFor(choice).Send(text);
}

// Đây là simple factory: một hàm gom việc chọn lớp vào một chỗ.
static Notifier NotifierFor(string choice) => choice switch
{
    "sms" => new SmsNotifier(),
    "email" => new EmailNotifier(),
    "app" => new AppNotifier(),
    _ => throw new ArgumentException($"Không có kênh {choice}"),
};

interface IChannel
{
    int Limit { get; }                                  // số ký tự tối đa của một tin
    bool Deliver(string text);                          // false khi gửi hỏng
}

abstract class Notifier
{
    // Factory method: lớp cha gọi, lớp con quyết định tạo kênh nào.
    protected abstract IChannel CreateChannel();

    // Không có virtual, nên lớp con không đổi được luồng gửi.
    public void Send(string text)
    {
        for (var attempt = 1; attempt <= 2; attempt++)
        {
            var channel = CreateChannel();              // kênh hỏng thì bỏ, lần sau kênh mới
            if (channel.Deliver(Shorten(text, channel.Limit))) return;
        }
        Console.WriteLine("  Không gửi được, chuyển cho tổng đài");
    }

    private static string Shorten(string text, int limit) =>
        text.Length <= limit ? text : text[..(limit - 3)] + "...";
}

class SmsNotifier : Notifier
{
    private int opened;
    protected override IChannel CreateChannel() => new SmsChannel("MONTOI", ++opened);
}

class EmailNotifier : Notifier
{
    protected override IChannel CreateChannel() => new EmailChannel("donhang@montoi.example");
}

class AppNotifier : Notifier
{
    protected override IChannel CreateChannel() => new AppChannel();
}

class SmsChannel(string sender, int line) : IChannel
{
    public int Limit => 70;                             // một tin SMS có dấu dài tối đa 70 ký tự

    public bool Deliver(string text)
    {
        var busy = line == 1;                           // giả lập: đường truyền đầu tiên bận
        Console.WriteLine(busy ? "  SMS đường 1: bận" : $"  SMS từ {sender}: {text}");
        return !busy;
    }
}

class EmailChannel(string from) : IChannel
{
    public int Limit => 10_000;

    public bool Deliver(string text)
    {
        Console.WriteLine($"  Email từ {from}: {text}");
        return true;
    }
}

class AppChannel : IChannel
{
    public int Limit => 45;                             // vừa một dòng trên màn hình khóa

    public bool Deliver(string text)
    {
        Console.WriteLine($"  Thông báo trên app: {text}");
        return true;
    }
}
