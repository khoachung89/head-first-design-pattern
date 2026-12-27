#:property PublishAot=false
// Món Tới: bảng bếp viết theo MVC. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var model = new KitchenModel("M1", "M2");
var chefScreen = new ListScreen(model, new ChefController(model));
var wallScreen = new ListScreen(model, new ReadOnlyController());
model.Changed += chefScreen.Draw;
model.Changed += new CountScreen(model).Draw;

chefScreen.Draw();
Console.WriteLine("-- đầu bếp chạm M1");
chefScreen.Tap("M1");
Console.WriteLine("-- đầu bếp chạm M1 lần nữa");
chefScreen.Tap("M1");
Console.WriteLine("-- chạm M2 trên màn hình treo tường");
wallScreen.Tap("M2");

class Ticket(string code)
{
    static readonly string[] Steps = ["chờ nấu", "đang nấu", "xong"];
    int step;
    public string Code => code;
    public string Status => Steps[step];
    public bool Done => step == Steps.Length - 1;
    public void Advance() { if (!Done) step++; }
}

// Model: giữ dữ liệu và luật. Không biết có màn hình nào.
class KitchenModel(params string[] codes)
{
    public IReadOnlyList<Ticket> Tickets { get; } = [.. codes.Select(c => new Ticket(c))];
    public event Action? Changed;               // event chính là Observer có sẵn trong C#

    public void Advance(string code)
    {
        Tickets.FirstOrDefault(t => t.Code == code)?.Advance();
        Changed?.Invoke();
    }
}

// Controller: dịch thao tác của người dùng thành việc trên model.
interface IController { void Tapped(string code); }

class ChefController(KitchenModel model) : IController
{
    public void Tapped(string code) => model.Advance(code);
}

class ReadOnlyController : IController
{
    public void Tapped(string code) => Console.WriteLine("Màn hình này chỉ để xem");
}

// View: vẽ model lên màn hình, chuyển thao tác cho controller.
class ListScreen(KitchenModel model, IController controller)
{
    public void Draw() => Console.WriteLine(
        "[Danh sách] " + string.Join(" | ", model.Tickets.Select(t => $"{t.Code}: {t.Status}")));

    public void Tap(string code) => controller.Tapped(code);
}

class CountScreen(KitchenModel model)
{
    public void Draw() =>
        Console.WriteLine($"[Đếm] còn {model.Tickets.Count(t => !t.Done)} món");
}
