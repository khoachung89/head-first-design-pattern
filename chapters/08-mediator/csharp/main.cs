#:property PublishAot=false
// Món Tới: khách, quán và tài xế nói chuyện qua bàn điều phối. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var desk = new DispatchDesk();
var lan = new Customer("Khách Lan", desk);
var coBa = new Restaurant("Quán Cô Ba", desk);
var nam = new Driver("Tài xế Nam", desk);
var ha = new Driver("Tài xế Hà", desk);
desk.Connect(lan, coBa, nam, ha);

lan.Order("bún bò");
nam.BreakDown();
coBa.OutOfStock();

lan.Order("cơm tấm");
lan.Cancel();

// Những việc một bên được phép báo. Chỉ báo chuyện của mình, không bảo ai phải làm gì.
interface IDispatch
{
    void Placed(string dish);
    void DriverLost(Driver from);
    void Cancelled(Party from);
}

abstract class Party(string name, IDispatch desk)
{
    public string Name => name;
    protected IDispatch Desk => desk;                   // người quen duy nhất

    public abstract void OrderCancelled();
    protected void Does(string what) => Console.WriteLine($"  {name}: {what}");
    protected void Says(string what) => Console.WriteLine($"{name} {what}");
}

class Customer(string name, IDispatch desk) : Party(name, desk)
{
    public void Order(string dish) { Says($"đặt {dish}"); Desk.Placed(dish); }
    public void Cancel() { Says("hủy đơn"); Desk.Cancelled(this); }
    public void DriverChanged(string driver) => Does($"người giao mới: {driver}");
    public override void OrderCancelled() => Does("được hoàn tiền");
}

class Restaurant(string name, IDispatch desk) : Party(name, desk)
{
    public void OutOfStock() { Says("báo hết món"); Desk.Cancelled(this); }
    public void Cook(string dish) => Does($"bắt đầu nấu {dish}");
    public override void OrderCancelled() => Does("ngừng nấu");
}

class Driver(string name, IDispatch desk) : Party(name, desk)
{
    public void BreakDown() { Says("báo hỏng xe"); Desk.DriverLost(this); }
    public void PickUp() => Does("tới quán lấy món");
    public override void OrderCancelled() => Does("quay về, chờ đơn khác");
}

// Nơi duy nhất biết đủ mọi bên và luật phối hợp. Để ngắn, mỗi lúc chỉ lo một đơn.
class DispatchDesk : IDispatch
{
    private readonly Queue<Driver> free = new();
    private Customer? customer;
    private Restaurant? restaurant;
    private Driver? driver;                             // null khi chưa tìm được ai

    public void Connect(Customer c, Restaurant r, params Driver[] drivers)
    {
        (customer, restaurant) = (c, r);
        foreach (var d in drivers) free.Enqueue(d);
    }

    public void Placed(string dish)
    {
        restaurant?.Cook(dish);
        AssignDriver();
    }

    public void DriverLost(Driver from)
    {
        if (from != driver) return;                     // người này không giữ đơn nào
        AssignDriver();
        if (driver != null) customer?.DriverChanged(driver.Name);
    }

    public void Cancelled(Party from)
    {
        if (from != customer) customer?.OrderCancelled();
        if (from != restaurant) restaurant?.OrderCancelled();
        if (driver == null) return;
        driver.OrderCancelled();
        free.Enqueue(driver);
        driver = null;
    }

    private void AssignDriver()
    {
        driver = free.TryDequeue(out var next) ? next : null;
        driver?.PickUp();
    }
}
