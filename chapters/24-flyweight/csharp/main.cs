#:property PublishAot=false
// Món Tới: mười nghìn ghim, bốn biểu tượng dùng chung. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

string[] kinds = ["Cơm", "Phở", "Bánh mì", "Chay"];
var shelf = new IconShelf();
var pins = Enumerable.Range(0, 10_000)
    .Select(i => new Pin($"Quán {i}", i, 2 * i, shelf.Get(kinds[i % 4])))
    .ToArray();

Console.WriteLine($"Số ghim: {pins.Length}");
Console.WriteLine($"Số biểu tượng: {shelf.Count}");
Console.WriteLine($"Điểm màu trong bộ nhớ: {shelf.Dots}");

Console.WriteLine(pins[1].Draw(false));
Console.WriteLine(pins[5].Draw(true));      // khách đang chạm vào ghim này
Console.WriteLine(pins[9].Draw(false));
var shared = ReferenceEquals(pins[1].Icon, pins[5].Icon);
Console.WriteLine($"Ghim 1 và ghim 5 chung biểu tượng: {(shared ? "có" : "không")}");

// Phần dùng chung. Không có hàm nào sửa được nó.
sealed class Icon(string kind)
{
    private readonly int[] dots = new int[32 * 32];     // thật ra thì tải hình ở đây
    public int Size => dots.Length;

    // Vị trí và viền là chuyện của từng ghim, nên đưa vào lúc vẽ.
    public string DrawAt(int x, int y, bool selected) =>
        $"biểu tượng {kind} tại ({x}, {y}){(selected ? ", viền đậm" : "")}";
}

// Nơi duy nhất tạo biểu tượng. Loại nào có rồi thì đưa lại cái cũ.
class IconShelf
{
    private readonly Dictionary<string, Icon> icons = [];

    public Icon Get(string kind)
    {
        if (!icons.TryGetValue(kind, out var icon)) icons[kind] = icon = new Icon(kind);
        return icon;
    }

    public int Count => icons.Count;
    public int Dots => icons.Values.Sum(i => i.Size);
}

// [ghim]
// struct: mười nghìn ghim nằm liền nhau trong mảng, không phải mười nghìn đối tượng rời.
readonly record struct Pin(string Name, int X, int Y, Icon Icon)
{
    public string Draw(bool selected) => $"{Name}: {Icon.DrawAt(X, Y, selected)}";
}
// [/ghim]
