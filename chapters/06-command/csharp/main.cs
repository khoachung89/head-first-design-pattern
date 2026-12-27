#:property PublishAot=false
// Món Tới: sửa đơn có hoàn tác và làm lại bằng Command. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var order = new Order();
var history = new History();

history.Run(new AddDish(order, "Phở", 2));
history.Run(new AddDish(order, "Trà đá", 3));
history.Run(new SetQuantity(order, "Trà đá", 5));
Console.WriteLine($"Sau 3 lần sửa: {order}");

history.Undo();
Console.WriteLine($"Hoàn tác: {order}");
history.Undo();
Console.WriteLine($"Hoàn tác: {order}");
history.Redo();
Console.WriteLine($"Làm lại: {order}");

history.Run(new Macro("Suất gia đình",      // một nút, ba việc
    new AddDish(order, "Cơm gà", 4),
    new AddDish(order, "Canh chua", 1),
    new SetNote(order, "thêm 4 chén")));
Console.WriteLine($"Suất gia đình: {order}");
history.Undo();
Console.WriteLine($"Hoàn tác: {order}");
Console.WriteLine($"Nhật ký: {history}");

// [menh-lenh]
interface ICommand
{
    string Name { get; }
    void Run();
    void Undo();
}

// Mỗi mệnh lệnh tự nhớ điều nó cần để quay lại.
class AddDish(Order order, string dish, int qty) : ICommand
{
    public string Name => $"thêm {qty} {dish}";
    public void Run() => order[dish] += qty;
    public void Undo() => order[dish] -= qty;
}

class SetQuantity(Order order, string dish, int qty) : ICommand
{
    int old;                                // chỉ biết được lúc chạy
    public string Name => $"đổi {dish} thành {qty}";
    public void Run() => (old, order[dish]) = (order[dish], qty);
    public void Undo() => order[dish] = old;
}

class SetNote(Order order, string note) : ICommand
{
    string old = "";
    public string Name => $"ghi chú: {note}";
    public void Run() => (old, order.Note) = (order.Note, note);
    public void Undo() => order.Note = old;
}

// Nhiều mệnh lệnh gộp thành một, nên hoàn tác một lần là hết.
class Macro(string name, params ICommand[] steps) : ICommand
{
    public string Name => name;
    public void Run() { foreach (var step in steps) step.Run(); }
    public void Undo()                      // lùi từ việc cuối
    {
        for (var i = steps.Length - 1; i >= 0; i--) steps[i].Undo();
    }
}
// [/menh-lenh]

// Nơi bấm nút. Nó không biết mệnh lệnh nào làm việc gì.
class History
{
    readonly Stack<ICommand> done = new(), undone = new();

    public void Run(ICommand c)
    {
        c.Run();
        done.Push(c);
        undone.Clear();                     // đã rẽ sang hướng khác, hết đường làm lại
    }
    public void Undo()
    {
        if (!done.TryPop(out var c)) return;
        c.Undo();
        undone.Push(c);
    }
    public void Redo()
    {
        if (!undone.TryPop(out var c)) return;
        c.Run();
        done.Push(c);
    }
    public override string ToString() => string.Join(" | ", done.Reverse().Select(c => c.Name));
}

// Nơi làm thật: đơn hàng không biết gì về mệnh lệnh hay lịch sử.
class Order
{
    readonly OrderedDictionary<string, int> dishes = [];
    public string Note { get; set; } = "";

    public int this[string dish]            // số 0 là không có món
    {
        get => dishes.GetValueOrDefault(dish);
        set => dishes[dish] = value;
    }
    public override string ToString() =>
        string.Join(", ", dishes.Where(d => d.Value > 0).Select(d => $"{d.Key} {d.Value}"))
        + (Note == "" ? "" : $" ({Note})");
}
