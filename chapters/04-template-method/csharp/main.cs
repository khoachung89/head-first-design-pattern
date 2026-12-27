#:property PublishAot=false
// Món Tới: báo cáo cuối ngày bằng Template Method. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

Order[] orders =
[
    new("DH01", 120_000, false),
    new("DH02", 85_000, true),      // khách đã hủy
    new("DH03", 64_000, false),
];

DailyReport[] reports = [new TextReport(), new CsvReport(), new HtmlReport()];
foreach (var report in reports)
{
    Console.WriteLine(report.Export(orders));
    Console.WriteLine("---");
}

record Order(string Code, int Total, bool Cancelled);

// [khung]
abstract class DailyReport
{
    // Không ghi virtual thì lớp con không override được, nên không cần từ khóa khóa lại.
    public string Export(IReadOnlyList<Order> orders)
    {
        var sold = orders.Where(o => !o.Cancelled).ToList();
        List<string> lines =
        [
            Header(),
            .. sold.Select(Row),
            Total(sold.Sum(o => o.Total)),
        ];
        if (Note(orders.Count - sold.Count) is { } note) lines.Add(note);
        return string.Join("\n", lines);
    }

    // Ba bước bắt buộc.
    protected abstract string Header();
    protected abstract string Row(Order o);
    protected abstract string Total(int sum);

    // Bước tùy chọn: null nghĩa là không có ghi chú.
    protected virtual string? Note(int cancelled) => null;
}
// [/khung]

// Tin nhắn cho chủ quán đọc, nên nói rõ có đơn hủy.
class TextReport : DailyReport
{
    protected override string Header() => "Báo cáo cuối ngày";
    protected override string Row(Order o) => $"{o.Code}  {o.Total}đ";
    protected override string Total(int sum) => $"Tổng: {sum}đ";
    protected override string? Note(int cancelled) =>
        cancelled == 0 ? null : $"Không tính {cancelled} đơn hủy";
}

// File cho phần mềm kế toán, thêm một dòng lạ là đọc lỗi, nên không ghi chú.
class CsvReport : DailyReport
{
    protected override string Header() => "ma,tien";
    protected override string Row(Order o) => $"{o.Code},{o.Total}";
    protected override string Total(int sum) => $"tong,{sum}";
}

// Bảng trên trang quản lý, thêm sau cùng.
class HtmlReport : DailyReport
{
    protected override string Header() => "<table>";
    protected override string Row(Order o) =>
        $"<tr><td>{o.Code}</td><td>{o.Total}đ</td></tr>";
    protected override string Total(int sum) =>
        $"<tr><th>Tổng</th><th>{sum}đ</th></tr></table>";
}
