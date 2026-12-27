#:property PublishAot=false
// Món Tới: tính thuế và in nhãn bếp bằng Visitor. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

ILine[] order =
[
    new Dish("Cơm tấm", 50_000),
    new Drink("Trà đào", 30_000),
    new Combo("Combo trưa", [new Dish("Phở bò", 60_000), new Drink("Trà đá", 10_000)]),
];

var tax = new Tax();
var label = new KitchenLabel();
foreach (var line in order)
    Console.WriteLine($"{line.Name}: thuế {line.Accept(tax)}đ, nhãn: {line.Accept(label)}");
Console.WriteLine($"Tổng thuế: {order.Sum(line => line.Accept(tax))}đ");
Console.WriteLine($"Số phần phải làm: {order.Sum(Portions)}");

// [khop-mau]
// Việc thứ ba viết bằng switch. Trình biên dịch không biết ILine chỉ có ba loại,
// nên phải có dòng cuối, và dòng đó báo lỗi thật to thay vì trả về 0.
static int Portions(ILine line) => line switch
{
    Dish or Drink => 1,
    Combo c => c.Parts.Sum(Portions),
    _ => throw new NotSupportedException($"Chưa đếm được loại {line.GetType().Name}"),
};
// [/khop-mau]

// Một việc làm trên các dòng đơn. Mỗi loại dòng có một hàm riêng.
interface IVisitor<R>
{
    R Visit(Dish dish);
    R Visit(Drink drink);
    R Visit(Combo combo);
}

interface ILine
{
    string Name { get; }
    R Accept<R>(IVisitor<R> v);
}

// Trong mỗi lớp, this có kiểu cụ thể, nên trình biên dịch chọn đúng hàm Visit.
record Dish(string Name, int Price) : ILine
{
    public R Accept<R>(IVisitor<R> v) => v.Visit(this);
}

record Drink(string Name, int Price) : ILine
{
    public R Accept<R>(IVisitor<R> v) => v.Visit(this);
}

record Combo(string Name, ILine[] Parts) : ILine
{
    public R Accept<R>(IVisitor<R> v) => v.Visit(this);
}

// Món ăn 8%, đồ uống 10%, combo tính theo từng phần bên trong.
class Tax : IVisitor<int>
{
    public int Visit(Dish d) => d.Price * 8 / 100;
    public int Visit(Drink d) => d.Price * 10 / 100;
    public int Visit(Combo c) => c.Parts.Sum(p => p.Accept(this));
}

// Nhãn dán lên món: ai phải làm gì.
class KitchenLabel : IVisitor<string>
{
    public string Visit(Dish d) => $"bếp nấu {d.Name}";
    public string Visit(Drink d) => $"quầy pha {d.Name}";
    public string Visit(Combo c) => string.Join(" + ", c.Parts.Select(p => p.Accept(this)));
}
