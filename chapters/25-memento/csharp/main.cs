#:property PublishAot=false
// Món Tới: lưu nháp giỏ hàng và quay lại bằng Memento. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

var cart = new Cart { Note = "ít cay", Voucher = new("TRUA20", 20_000) };
var drafts = new Drafts(max: 20);
cart.Add(new("Cơm tấm", 50_000));
cart.Add(new("Trà đào", 30_000));
Console.WriteLine($"Ban đầu:   {cart}");

drafts.Push(cart.Save());
cart.Add(new("Lẩu bò", 250_000));
Console.WriteLine($"Sửa lần 1: {cart}");

drafts.Push(cart.Save());
cart.Remove("Trà đào");
cart.Voucher = null;
Console.WriteLine($"Sửa lần 2: {cart}");

while (drafts.TryPop(out var draft))
{
    cart.Restore(draft);
    Console.WriteLine($"Quay lại:  {cart}");
}

record Item(string Name, int Price);
record Voucher(string Code, int Amount);

// [gio]
// Thứ người ngoài thấy: một cái hộp trống trơn, chỉ để cất và trả lại.
interface IDraft { }

class Cart
{
    private List<Item> items = [];
    public string Note { get; set; } = "";
    public Voucher? Voucher { get; set; }

    // Ruột thật của bản nháp. private nên chỉ Cart biết kiểu này.
    private sealed record Draft(Item[] Items, string Note, Voucher? Voucher) : IDraft;

    public IDraft Save() => new Draft([.. items], Note, Voucher);

    public void Restore(IDraft draft)
    {
        if (draft is not Draft d) throw new ArgumentException("Không phải nháp của giỏ hàng");
        items = [.. d.Items];
        (Note, Voucher) = (d.Note, d.Voucher);
    }
    // [/gio]

    public void Add(Item item) => items.Add(item);
    public void Remove(string name) => items.RemoveAll(i => i.Name == name);
    public int ToPay => Math.Max(0, items.Sum(i => i.Price) - (Voucher?.Amount ?? 0));

    public override string ToString() =>
        $"{string.Join(", ", items.Select(i => i.Name))} | {Note} | "
        + $"{Voucher?.Code ?? "không mã"} | {ToPay}đ";
}

// Người giữ: cất và trả lại đúng thứ tự, không biết bên trong bản nháp có gì.
class Drafts(int max)
{
    private readonly LinkedList<IDraft> stack = [];

    public void Push(IDraft draft)
    {
        if (stack.Count == max) stack.RemoveFirst();        // đầy thì bỏ bản cũ nhất
        stack.AddLast(draft);
    }

    public bool TryPop([System.Diagnostics.CodeAnalysis.NotNullWhen(true)] out IDraft? draft)
    {
        draft = stack.Last?.Value;
        if (draft is null) return false;
        stack.RemoveLast();
        return true;
    }
}
