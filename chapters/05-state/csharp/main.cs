#:property PublishAot=false
// Món Tới: vòng đời đơn hàng bằng State. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var first = new Order(120_000);
Console.WriteLine($"Đơn 1: {first}");
Step("Nhận đơn", first, o => o.Accept());
Step("Giao tài xế", first, o => o.HandOver("Tú"));
Step("Hủy", first, o => o.Cancel());
Step("Hoàn tất", first, o => o.Complete());

var second = new Order(120_000);
Console.WriteLine($"Đơn 2: {second}");
Step("Nhận đơn", second, o => o.Accept());
Step("Hủy", second, o => o.Cancel());
Step("Hoàn tất", second, o => o.Complete());

static void Step(string label, Order order, Action<Order> action)
{
    try
    {
        action(order);
        Console.WriteLine($"  {label}: {order}");
    }
    catch (InvalidOperationException e)
    {
        Console.WriteLine($"  {label}: từ chối, {e.Message}");
    }
}

// [trang-thai]
// Mỗi hàm trả về trạng thái kế tiếp. Không override nghĩa là không cho phép.
abstract record OrderState(string Name)
{
    public virtual OrderState Accept() => throw Refuse("nhận");
    public virtual OrderState HandOver(string driver) => throw Refuse("giao tài xế");
    public virtual OrderState Complete() => throw Refuse("hoàn tất");
    public virtual OrderState Cancel(Order order) => throw Refuse("hủy");

    InvalidOperationException Refuse(string action) =>
        new($"đơn {Name} thì không thể {action}");
}

record New() : OrderState("mới")
{
    public override OrderState Accept() => new Cooking();
    public override OrderState Cancel(Order order)
    {
        order.Refund(order.Total);              // chưa nấu gì: trả đủ
        return new Cancelled();
    }
}

record Cooking() : OrderState("đang nấu")
{
    public override OrderState HandOver(string driver) => new Delivering(driver);
    public override OrderState Cancel(Order order)
    {
        order.Refund(order.Total / 2);          // quán đã tốn nguyên liệu
        return new Cancelled();
    }
}

// Chỉ lúc đang giao mới có tài xế, nên tên tài xế nằm ở đây.
record Delivering(string Driver) : OrderState($"đang giao ({Driver})")
{
    public override OrderState Complete() => new Done();
}

record Done() : OrderState("hoàn tất");
record Cancelled() : OrderState("đã hủy");
// [/trang-thai]

class Order(int total)
{
    OrderState state = new New();               // luôn có đúng một trạng thái
    int refunded;

    public int Total => total;
    public void Refund(int amount) => refunded += amount;

    public void Accept() => state = state.Accept();
    public void HandOver(string driver) => state = state.HandOver(driver);
    public void Complete() => state = state.Complete();
    public void Cancel() => state = state.Cancel(this);

    public override string ToString() =>
        state.Name + (refunded > 0 ? $", hoàn lại {refunded}đ" : "");
}
