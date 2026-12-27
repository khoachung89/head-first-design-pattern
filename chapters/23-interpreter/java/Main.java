import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.function.ToIntFunction;

// Món Tới: luật khuyến mãi viết bằng câu ngắn, dùng Interpreter. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        Order a = new Order(180_000, 2, "Q1", "thường");
        Order b = new Order(120_000, 3, "Q3", "vàng");

        List<String> sentences = List.of(           // thật ra đọc từ cơ sở dữ liệu
            "tổng >= 150000 và khu = Q1",
            "hạng = vàng hoặc tổng >= 150000 và khu = Q1",
            "(hạng = vàng hoặc tổng >= 150000) và khu = Q1",
            "tuổi >= 18");

        for (String s : sentences) {
            System.out.println(s);
            try {
                Rule rule = Parser.parse(s);        // đọc một lần, dùng cho mọi đơn
                System.out.println("  đơn A: " + (rule.matches(a) ? "được giảm" : "không"));
                System.out.println("  đơn B: " + (rule.matches(b) ? "được giảm" : "không"));
            } catch (RuleException e) {
                System.out.println("  luật sai: " + e.getMessage());
            }
        }
    }
    // [/dung]
}

record Order(int total, int km, String area, String rank) {}

class RuleException extends RuntimeException {
    RuleException(String message) { super(message); }
}

// [luat]
/** Một luật, hoặc một mẩu của luật. Tất cả trả lời cùng một câu hỏi. */
interface Rule {
    boolean matches(Order order);
}

/** Lá: lấy một con số của đơn rồi so với một mức. */
record AtLeast(ToIntFunction<Order> read, int min) implements Rule {
    public boolean matches(Order o) { return read.applyAsInt(o) >= min; }
}

/** Lá: lấy một mẩu chữ của đơn rồi so. */
record Is(Function<Order, String> read, String text) implements Rule {
    public boolean matches(Order o) { return read.apply(o).equals(text); }
}

record And(Rule left, Rule right) implements Rule {
    public boolean matches(Order o) { return left.matches(o) && right.matches(o); }
}

record Or(Rule left, Rule right) implements Rule {
    public boolean matches(Order o) { return left.matches(o) || right.matches(o); }
}
// [/luat]

// [doc-cau]
/**
 * luật      = nhóm { "hoặc" nhóm }
 * nhóm      = điều kiện { "và" điều kiện }
 * điều kiện = "(" luật ")" | trường ">=" số | trường "=" chữ
 */
class Parser {
    // Chỉ những trường có trong hai bảng này mới được viết trong luật.
    private static final Map<String, ToIntFunction<Order>> NUMBERS =
        Map.of("tổng", Order::total, "km", Order::km);
    private static final Map<String, Function<Order, String>> TEXTS =
        Map.of("khu", Order::area, "hạng", Order::rank);

    private final String[] words;
    private int at = 0;                             // chữ sắp đọc

    private Parser(String s) {
        words = s.replace("(", " ( ").replace(")", " ) ").strip().split("\\s+");
    }

    static Rule parse(String sentence) {
        Parser p = new Parser(sentence);
        Rule rule = p.rule();
        if (p.at < p.words.length) throw new RuleException("thừa \"" + p.words[p.at] + "\"");
        return rule;
    }

    private Rule rule() {
        Rule left = group();
        while (take("hoặc")) left = new Or(left, group());
        return left;
    }

    private Rule group() {
        Rule left = condition();
        while (take("và")) left = new And(left, condition());
        return left;
    }

    private Rule condition() {
        if (take("(")) {
            Rule inside = rule();
            if (!take(")")) throw new RuleException("thiếu dấu )");
            return inside;
        }
        String field = next(), op = next(), value = next();
        if (NUMBERS.containsKey(field) && op.equals(">=")) {
            if (!value.matches("[0-9]{1,9}"))
                throw new RuleException("\"" + value + "\" không phải là số");
            return new AtLeast(NUMBERS.get(field), Integer.parseInt(value));
        }
        if (TEXTS.containsKey(field) && op.equals("=")) return new Is(TEXTS.get(field), value);
        throw new RuleException("không hiểu \"" + field + " " + op + "\"");
    }

    private boolean take(String word) {             // đúng chữ đang chờ thì đi tiếp
        if (at == words.length || !words[at].equals(word)) return false;
        at++;
        return true;
    }

    private String next() {
        if (at == words.length) throw new RuleException("câu chưa viết hết");
        return words[at++];
    }
}
// [/doc-cau]
