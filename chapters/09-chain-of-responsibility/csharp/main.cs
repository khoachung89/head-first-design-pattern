#:property PublishAot=false
// Món Tới: kiểm tra đơn bằng một chuỗi bước. Chạy: dotnet run main.cs
Console.OutputEncoding = System.Text.Encoding.UTF8;

HashSet<string> areas = ["Quận 1", "Quận 3"];
HashSet<string> live = ["GIAM20"];                      // voucher còn dùng được

// [chuoi]
// Mỗi bước nhận đơn và phần còn lại của chuỗi. Trả về null nghĩa là nhận đơn.
Step log = (o, next) =>
{
    var why = next(o);
    Console.WriteLine($"{o.Code}: {(why is null ? "nhận đơn" : $"từ chối, {why}")}");
    return why;
};
Step notEmpty = (o, next) => o.Items == 0 ? "giỏ đang trống" : next(o);
Step open = (o, next) => o.Hour is < 7 or >= 22 ? "quán đã đóng cửa" : next(o);
Step inArea = (o, next) => areas.Contains(o.Area) ? next(o) : "ngoài vùng giao";
Step useVoucher = (o, next) =>
{
    if (o.Voucher is null) return next(o);
    if (!live.Contains(o.Voucher)) return $"voucher {o.Voucher} không còn dùng được";
    var why = next(o);
    if (why is null) live.Remove(o.Voucher);            // chỉ trừ khi đơn được nhận
    return why;
};

// Gói từ bước cuối lên bước đầu, mỗi bước cầm sẵn phần đứng sau nó.
static Handler Chain(params Step[] steps) =>
    steps.Reverse().Aggregate<Step, Handler>(_ => null, (next, step) => o => step(o, next));
// [/chuoi]

var delivery = Chain(log, notEmpty, open, inArea, useVoucher);
delivery(new("D-21", 0, 12, "Quận 1"));
delivery(new("D-22", 2, 23, "Quận 1"));
delivery(new("D-23", 2, 12, "Thủ Đức", "GIAM20"));
delivery(new("D-23", 2, 12, "Quận 3", "GIAM20"));       // sửa địa chỉ
delivery(new("D-24", 2, 12, "Quận 1", "TET"));

// Khách tự tới lấy: cùng các bước, chỉ bỏ vùng giao.
var pickup = Chain(log, notEmpty, open, useVoucher);
pickup(new("D-25", 1, 12, "Thủ Đức"));

record Order(string Code, int Items, int Hour, string Area, string? Voucher = null);

delegate string? Handler(Order order);
delegate string? Step(Order order, Handler next);
