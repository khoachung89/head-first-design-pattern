#:property PublishAot=false
// Món Tới ở hai nước: mỗi nước một bộ đồ đi cùng nhau. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var vietnam = new Checkout(KitFor("VN"));
vietnam.Place("D-41", new("12 Lê Lợi", "phường Bến Thành", "TP.HCM"), 65_000, 55_000);

var thailand = new Checkout(KitFor("TH"));
thailand.Place("D-42", new("99 Sukhumvit Rd", "Khlong Toei", "Bangkok", "10110"), 120, 60);

// Nơi duy nhất hỏi đang ở nước nào.
static ICountryKit KitFor(string country) => country switch
{
    "VN" => new VietnamKit(),
    "TH" => new ThailandKit(),
    _ => throw new ArgumentException($"Chưa mở ở {country}"),
};

record Address(string Street, string Area, string City, string Postcode = "");

// Nhà máy trừu tượng: một lần hỏi, đủ bộ cho một nước.
interface ICountryKit
{
    IPayment Payment { get; }
    IAddressFormat AddressFormat { get; }
    Invoice NewInvoice(string code);                    // mỗi đơn một hóa đơn mới
}

interface IPayment { string Ask(int amount); }

interface IAddressFormat { string Format(Address a); }

// Phần cộng tiền giống nhau ở mọi nước, nên hợp đồng này là một lớp trừu tượng.
abstract class Invoice
{
    protected int Items { get; private set; }
    public int Total { get; private set; }

    public void Add(int price) { Items++; Total += price; }
    public abstract string Text { get; }
}

class Checkout(ICountryKit kit)
{
    public void Place(string code, Address to, params int[] prices)
    {
        var invoice = kit.NewInvoice(code);
        foreach (var price in prices) invoice.Add(price);

        Console.WriteLine($"Giao tới {kit.AddressFormat.Format(to)}");
        Console.WriteLine($"  {kit.Payment.Ask(invoice.Total)}");
        Console.WriteLine($"  {invoice.Text}");
    }
}

class VietnamKit : ICountryKit
{
    public IPayment Payment { get; } = new VietQr();
    public IAddressFormat AddressFormat { get; } = new VietnamAddress();
    public Invoice NewInvoice(string code) => new VietnamInvoice(code);
}

class VietQr : IPayment
{
    public string Ask(int amount) => $"Quét VietQR {amount}đ";
}

class VietnamAddress : IAddressFormat
{
    public string Format(Address a) => $"{a.Street}, {a.Area}, {a.City}";
}

class VietnamInvoice(string code) : Invoice
{
    public override string Text => $"Hóa đơn {code}: {Items} món, tổng {Total}đ";
}

class ThailandKit : ICountryKit
{
    public IPayment Payment { get; } = new PromptPay();
    public IAddressFormat AddressFormat { get; } = new ThaiAddress();
    public Invoice NewInvoice(string code) => new ThaiInvoice(code);
}

class PromptPay : IPayment
{
    public string Ask(int amount) => $"Quét PromptPay {amount} THB";
}

class ThaiAddress : IAddressFormat
{
    public string Format(Address a) => $"{a.Street}, {a.Area}, {a.City} {a.Postcode}";
}

class ThaiInvoice(string code) : Invoice
{
    public override string Text => $"Receipt {code}: {Items} items, total {Total} THB";
}
