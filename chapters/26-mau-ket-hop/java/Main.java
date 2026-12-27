import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

// Món Tới: bảng bếp viết theo MVC. Chạy: java Main.java
public class Main {
    // [dung]
    public static void main(String[] args) {
        KitchenModel model = new KitchenModel(List.of("M1", "M2"));

        ListScreen chefScreen = new ListScreen(model, new ChefController(model));
        ListScreen wallScreen = new ListScreen(model, new ReadOnlyController());
        model.watch(chefScreen::draw);
        model.watch(new CountScreen(model)::draw);

        chefScreen.draw();
        System.out.println("-- đầu bếp chạm M1");
        chefScreen.tap("M1");
        System.out.println("-- đầu bếp chạm M1 lần nữa");
        chefScreen.tap("M1");
        System.out.println("-- chạm M2 trên màn hình treo tường");
        wallScreen.tap("M2");
    }
    // [/dung]
}

// [model]
/** Model: giữ dữ liệu và luật. Không biết có màn hình nào. */
class KitchenModel {
    private static final List<String> STEPS = List.of("chờ nấu", "đang nấu", "xong");

    static class Ticket {
        final String code;
        int step = 0;
        Ticket(String code) { this.code = code; }
        String status() { return STEPS.get(step); }
        boolean done() { return step == STEPS.size() - 1; }
    }

    private final List<Ticket> tickets;
    private final List<Runnable> watchers = new ArrayList<>();

    KitchenModel(List<String> codes) { tickets = codes.stream().map(Ticket::new).toList(); }

    void watch(Runnable watcher) { watchers.add(watcher); }

    void advance(String code) {
        for (Ticket t : tickets) if (t.code.equals(code) && !t.done()) t.step++;
        watchers.forEach(Runnable::run);        // Observer: báo là có thay đổi, ai nghe thì tự đọc
    }

    List<Ticket> tickets() { return tickets; }
}
// [/model]

// [controller]
/** Controller: dịch thao tác của người dùng thành việc trên model. */
interface Controller {
    void tapped(String code);
}

class ChefController implements Controller {
    private final KitchenModel model;
    ChefController(KitchenModel model) { this.model = model; }
    public void tapped(String code) { model.advance(code); }
}

class ReadOnlyController implements Controller {
    public void tapped(String code) { System.out.println("Màn hình này chỉ để xem"); }
}
// [/controller]

// [view]
/** View: vẽ model lên màn hình, chuyển thao tác cho controller. */
class ListScreen {
    private final KitchenModel model;
    private final Controller controller;        // Strategy: đổi controller là đổi cách phản ứng

    ListScreen(KitchenModel model, Controller controller) {
        this.model = model;
        this.controller = controller;
    }

    void draw() {
        System.out.println("[Danh sách] " + model.tickets().stream()
                .map(t -> t.code + ": " + t.status()).collect(Collectors.joining(" | ")));
    }

    void tap(String code) { controller.tapped(code); }
}

class CountScreen {
    private final KitchenModel model;
    CountScreen(KitchenModel model) { this.model = model; }

    void draw() {
        long left = model.tickets().stream().filter(t -> !t.done()).count();
        System.out.println("[Đếm] còn " + left + " món");
    }
}
// [/view]
