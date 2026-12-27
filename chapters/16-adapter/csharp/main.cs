#:property PublishAot=false
// Món Tới: nối cổng thanh toán ViDuPay bằng Adapter. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

IPaymentGateway gateway = new ViDuPayAdapter(new ViDuPayClient());
Print("Thu đơn A1", gateway.Charge("A1", 150_000));
Print("Thu đơn A2", gateway.Charge("A2", 900_000));
Print("Hoàn đơn A1", gateway.Refund("A1", 150_000));
Print("Hoàn đơn A9", gateway.Refund("A9", 80_000));

gateway = new CashOnDelivery();     // khớp sẵn hợp đồng, không cần adapter
Print("Thu đơn A3", gateway.Charge("A3", 60_000));

static void Print(string what, PayResult result)
{
    var text = result switch
    {
        PayResult.Ok => "thành công",
        PayResult.NotEnough => "không đủ tiền",
        _ => "thất bại",
    };
    Console.WriteLine($"{what}: {text}");
}

// Hợp đồng do Món Tới viết: tiền là số nguyên đồng, kết quả có tên rõ ràng.
interface IPaymentGateway
{
    PayResult Charge(string order, int amount);
    PayResult Refund(string order, int amount);
}

enum PayResult { Ok, NotEnough, Failed }

// [adapter]
class ViDuPayAdapter(ViDuPayClient client) : IPaymentGateway
{
    public PayResult Charge(string order, int amount) =>
        Result(client.CreateTxn(order, Money(amount)));

    public PayResult Refund(string order, int amount) =>
        Result(client.ReverseTxn(order, Money(amount)));

    // ViDuPay muốn số tiền dạng chữ, đã nhân 100. Cả ứng dụng chỉ có dòng này biết.
    static string Money(int amount) => $"{amount * 100L}";

    static PayResult Result(int code) => code switch
    {
        0 => PayResult.Ok,
        51 => PayResult.NotEnough,
        _ => PayResult.Failed,      // mã lạ thì không bao giờ coi là thành công
    };
}
// [/adapter]

// Tiền mặt do Món Tới tự viết, nên khớp hợp đồng ngay từ đầu.
class CashOnDelivery : IPaymentGateway
{
    public PayResult Charge(string order, int amount) => PayResult.Ok;
    public PayResult Refund(string order, int amount) => PayResult.Ok;
}

// Thư viện của ViDuPay, giả lập. Món Tới không được sửa file này.
class ViDuPayClient
{
    readonly HashSet<string> paid = [];

    public int CreateTxn(string reference, string amount)
    {
        var code = long.Parse(amount) > 50_000_000 ? 51 : 0;    // thẻ thử chỉ có 500.000đ
        if (code == 0) paid.Add(reference);
        return Log("createTxn", reference, amount, code);
    }

    public int ReverseTxn(string reference, string amount) =>
        Log("reverseTxn", reference, amount, paid.Contains(reference) ? 0 : 91);

    static int Log(string name, string reference, string amount, int code)
    {
        Console.WriteLine($"  ViDuPay {name}({reference}, \"{amount}\") = {code}");
        return code;
    }
}
