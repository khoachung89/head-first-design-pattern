#:property PublishAot=false
// Món Tới: đơn nhiều phần tùy chọn, C# dùng tham số có tên. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

// [dung]
Show("Đơn gọn", () => new Order("12 Lê Lợi", [new("Phở bò", 60_000, 2)]));

Show("Đơn đủ thứ", () => new Order(
    "12 Lê Lợi",
    [new("Phở bò", 60_000, 2), new("Trà đá", 5_000, 1)],
    voucher: "GIAM20",          // có tên nên không thể nhầm với ghi chú
    note: "Ít hành",
    time: "18:30",
    utensils: true,
    giftTo: "Lan"));
// [/dung]

Show("Cơm trưa", () => OfficeLunch("99 Hai Bà Trưng", 10, note: "Để ở lễ tân"));

Show("Quên món", () => new Order("12 Lê Lợi", [], note: "Ít hành"));
Show("Đơn nhỏ", () => new Order("12 Lê Lợi", [new("Trà đá", 5_000, 1)], voucher: "GIAM20"));

// Công thức dựng sẵn chỉ là một hàm.
static Order OfficeLunch(string address, int people, string? note = null) =>
    new(address, [new("Cơm gà", 45_000, people)], note: note, time: "11:30", utensils: true);

static void Show(string name, Func<Order> make)
{
    try { Console.WriteLine($"{name}: {make()}"); }
    catch (ArgumentException e) { Console.WriteLine($"{name}: không tạo được, {e.Message}"); }
}

record Line(string Dish, int Price, int Qty);

// [don]
class Order
{
    private readonly string address;
    private readonly Line[] lines;
    private readonly string? note, time, voucher, giftTo;
    private readonly bool utensils;

    // Constructor nhận đủ mọi thứ cùng lúc, nên kiểm tra được cả đơn ở đây.
    public Order(string address, IEnumerable<Line> lines, string? note = null,
        string? time = null, string? voucher = null, bool utensils = false, string? giftTo = null)
    {
        (this.address, this.lines) = (address, [.. lines]);
        (this.note, this.time, this.voucher) = (note, time, voucher);
        (this.utensils, this.giftTo) = (utensils, giftTo);

        if (this.lines.Length == 0) throw new ArgumentException("đơn chưa có món nào");
        if (voucher is not null && Subtotal < 100_000)
            throw new ArgumentException($"mã {voucher} cần đơn từ 100000đ");
    }
    // [/don]

    public int Subtotal => lines.Sum(l => l.Price * l.Qty);
    public int ToPay => Subtotal - (voucher is null ? 0 : 20_000);

    public override string ToString()
    {
        var parts = lines.Select(l => $"{l.Qty} x {l.Dish}").ToList();
        if (note is not null) parts.Add($"ghi chú: {note}");
        if (time is not null) parts.Add($"giao lúc {time}");
        if (utensils) parts.Add("có dụng cụ");
        if (giftTo is not null) parts.Add($"quà cho {giftTo}");
        return $"{string.Join(", ", parts)} | giao tới {address} | trả {ToPay}đ";
    }
}
