#:property PublishAot=false
// Món Tới: đặt hàng qua một Facade. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var kitchen = new Kitchen();
var desk = new OrderDesk(kitchen, new Pricing(), new Payment(), new Delivery(), new Notice());

// Ứng dụng và web giờ gọi cùng một hàm.
Print("Ứng dụng", desk.Place("Cơm Cô Ba", 2, "Q1"));
Print("Web", desk.Place("Bún Chú Tư", 2, "Q1"));
Print("Web", desk.Place("Cơm Cô Ba", 1, "Q9"));

// Trang danh sách quán chỉ cần một câu hỏi nhỏ, nên hỏi thẳng bộ phận bếp.
Console.WriteLine($"Cơm Cô Ba {(kitchen.IsOpen("Cơm Cô Ba") ? "mở cửa" : "đóng cửa")}");

static void Print(string who, string answer) => Console.WriteLine($"{who} nhận: {answer}");

// [facade]
// Mặt tiền: một câu "đặt hàng" cho năm bộ phận phía sau.
class OrderDesk(
    Kitchen kitchen, Pricing pricing, Payment payment, Delivery delivery, Notice notice)
{
    public string Place(string shop, int portions, string area)
    {
        if (!kitchen.IsOpen(shop)) return "quán đã đóng cửa";   // hỏi quán trước khi thu tiền
        var total = pricing.Total(portions);
        payment.Charge(total);
        if (!delivery.FindDriver(area))
        {
            payment.Refund(total);                              // hỏng giữa chừng thì trả tiền
            return "không có tài xế, đã hoàn tiền";
        }
        kitchen.Cook(shop, portions);
        notice.Send($"đơn {total}đ đang được nấu");
        return $"đã đặt, {total}đ";
    }
}
// [/facade]

class Kitchen
{
    public bool IsOpen(string shop) => shop == "Cơm Cô Ba";
    public void Cook(string shop, int portions) =>
        Console.WriteLine($"  bếp: {shop} nấu {portions} phần");
}

class Pricing
{
    public int Total(int portions) => portions * 50_000 + 15_000;
}

class Payment
{
    public void Charge(int amount) => Console.WriteLine($"  thanh toán: thu {amount}đ");
    public void Refund(int amount) => Console.WriteLine($"  thanh toán: hoàn {amount}đ");
}

class Delivery
{
    public bool FindDriver(string area)
    {
        var found = area == "Q1";
        Console.WriteLine($"  giao hàng: {(found ? "có tài xế" : "không có ai")} ở {area}");
        return found;
    }
}

class Notice
{
    public void Send(string text) => Console.WriteLine($"  tin nhắn: {text}");
}
