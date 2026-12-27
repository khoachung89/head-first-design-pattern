#:property PublishAot=false
// Món Tới: đặt lại đơn cũ bằng Prototype. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var bun = new Dish("Bún bò", 55_000);
var com = new Dish("Cơm gà", 45_000);
var tra = new Dish("Trà đá", 5_000);
var cam = new Dish("Nước cam", 20_000);

var old = new Order(101, "đã giao", [
    new DishLine(bun, 2, ["ít cay"]),
    new ComboLine("Combo trưa", 65_000, [com, tra])]);
Console.WriteLine($"Đơn cũ, trước: {old}");

var again = old.Reorder(205);
var first = (DishLine)again.Lines[0];
first.Qty = 5;
first.Notes.Add("nhiều bún");
((ComboLine)again.Lines[1]).Picks[1] = cam;

Console.WriteLine($"Đơn mới: {again}");
Console.WriteLine($"Đơn cũ, sau: {old}");
var shared = ReferenceEquals(first.Dish, ((DishLine)old.Lines[0]).Dish);
Console.WriteLine($"Hai đơn dùng chung món trong thực đơn: {(shared ? "có" : "không")}");

// Món trong thực đơn không bao giờ đổi, nên các đơn cứ dùng chung.
record Dish(string Name, int Price);

// [dong]
abstract record Line
{
    public abstract int Total { get; }
    public abstract Line Copy();
}

record DishLine(Dish Dish, int Qty, List<string> Notes) : Line
{
    public int Qty { get; set; } = Qty;
    public override int Total => Dish.Price * Qty;

    // `with` một mình chỉ chép nông: Notes sẽ là danh sách chung. Phải chép riêng nó.
    public override Line Copy() => this with { Notes = [.. Notes] };

    public override string ToString() => $"{Qty} x {Dish.Name} ({string.Join(", ", Notes)})";
}
// [/dong]

record ComboLine(string Name, int Price, List<Dish> Picks) : Line
{
    public override int Total => Price;
    public override Line Copy() => this with { Picks = [.. Picks] };
    public override string ToString() =>
        $"{Name} ({string.Join(" + ", Picks.Select(d => d.Name))})";
}

record Order(int Id, string Status, IReadOnlyList<Line> Lines)
{
    // Chép các dòng, nhưng số đơn và trạng thái là chuyện của đơn mới.
    public Order Reorder(int newId) =>
        new(newId, "mới", [.. Lines.Select(line => line.Copy())]);

    public override string ToString() =>
        $"số {Id}, {Status}, {string.Join(", ", Lines)}, tổng {Lines.Sum(l => l.Total)}đ";
}
