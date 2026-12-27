#:property PublishAot=false
// Món Tới: loại tin và kênh gửi nối nhau bằng Bridge. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

IChannel[] channels = [new Sms(), new Email(), new App()];

Console.WriteLine("Tin thường qua ba kênh");
foreach (var c in channels) new PlainNotice(c).Send("tài xế đang tới");

Console.WriteLine("Tin khẩn qua ba kênh");
foreach (var c in channels) new UrgentNotice(c).Send("quán hết món");

// Phía kênh: chỉ biết đưa một dòng chữ đi, và báo lại đã tới hay chưa.
interface IChannel
{
    bool Deliver(string line);
}

class Sms : IChannel
{
    public bool Deliver(string line)
    {
        Console.WriteLine($"  SMS: {line}");
        return true;
    }
}

class Email : IChannel
{
    public bool Deliver(string line)
    {
        Console.WriteLine($"  Email: {line}");
        return true;
    }
}

// Giả lập máy khách hay ngủ: ba lần gửi mới tới một lần.
class App : IChannel
{
    int count;

    public bool Deliver(string line)
    {
        var arrived = ++count % 3 == 0;
        Console.WriteLine($"  Ứng dụng: {line}{(arrived ? "" : " (chưa tới)")}");
        return arrived;
    }
}

// [tin]
// Phía loại tin: quyết định nói gì và gửi thế nào. Giữ một kênh, không biết kênh nào.
abstract class Notice(IChannel channel)
{
    protected IChannel Channel { get; } = channel;
    public abstract void Send(string text);
}

// Gửi một lần, trượt thì thôi.
class PlainNotice(IChannel channel) : Notice(channel)
{
    public override void Send(string text) => Channel.Deliver(text);
}

// Ghi chữ KHẨN, và gửi lại tới khi khách nhận được, tối đa ba lần.
class UrgentNotice(IChannel channel) : Notice(channel)
{
    public override void Send(string text)
    {
        for (var i = 0; i < 3; i++)
            if (Channel.Deliver($"KHẨN, {text}")) return;
    }
}
// [/tin]
