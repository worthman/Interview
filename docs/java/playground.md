# Java 在线演示 Playground 🧪

在浏览器中直接编辑并运行 Java 代码，实时验证面试题中的知识点。代码通过公共沙箱 [Compiler Explorer](https://godbolt.org/) 远程执行（先编译后运行），无需本地 JDK。

::: tip 使用说明
- 主类建议命名为 **Main** 并包含 `main` 方法作为入口（`public` 修饰符会在提交时自动兼容处理）
- 点击 **▶ 运行** 后需等待编译 + 执行，约 2~5 秒
- 支持 JDK 标准库，不支持 Maven 第三方依赖
:::

<script setup>
const demoString = `
// 字符串常量池与 == / equals（高频考点）
public class Main {
    public static void main(String[] args) {
        String a = "hello";
        String b = "hello";
        String c = new String("hello");
        String d = c.intern();

        System.out.println("a == b : " + (a == b));         // true, 同一常量池引用
        System.out.println("a == c : " + (a == c));         // false, c 在堆上新建
        System.out.println("a.equals(c) : " + a.equals(c)); // true, 内容相等
        System.out.println("a == d : " + (a == d));         // true, intern 回到常量池
    }
}
`

const demoHashMap = `
// HashMap 遍历与 Integer 缓存池
import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> map = new HashMap<>();
        map.put("java", 1995);
        map.put("python", 1991);
        map.put("go", 2009);

        map.forEach((k, v) -> System.out.println(k + " -> " + v));

        // Integer 缓存池 [-128, 127]
        Integer x = 127, y = 127;
        Integer m = 128, n = 128;
        System.out.println("127 == 127 : " + (x == y)); // true, 走缓存
        System.out.println("128 == 128 : " + (m == n)); // false, 新对象
    }
}
`

const demoStream = `
// Stream API：过滤、映射、聚合一条龙
import java.util.List;
import java.util.stream.Collectors;

public class Main {
    record Employee(String name, String dept, int salary) {}

    public static void main(String[] args) {
        List<Employee> staff = List.of(
            new Employee("Alice", "研发", 25000),
            new Employee("Bob", "研发", 18000),
            new Employee("Carol", "产品", 20000),
            new Employee("Dave", "产品", 15000)
        );

        // 按部门统计平均薪资
        var avgByDept = staff.stream()
            .collect(Collectors.groupingBy(
                Employee::dept,
                Collectors.averagingInt(Employee::salary)));
        System.out.println("部门平均薪资: " + avgByDept);

        // 薪资 Top2
        var top2 = staff.stream()
            .sorted((e1, e2) -> e2.salary() - e1.salary())
            .limit(2)
            .map(Employee::name)
            .collect(Collectors.joining(", "));
        System.out.println("薪资 Top2: " + top2);
    }
}
`

const demoThread = `
// 多线程竞态 vs AtomicInteger（JUC 高频考点）
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    static int unsafeCount = 0;
    static AtomicInteger safeCount = new AtomicInteger();

    public static void main(String[] args) throws Exception {
        Runnable task = () -> {
            for (int i = 0; i < 100_000; i++) {
                unsafeCount++;            // 非原子：读-改-写三步
                safeCount.incrementAndGet(); // CAS 原子操作
            }
        };

        Thread t1 = new Thread(task);
        Thread t2 = new Thread(task);
        t1.start(); t2.start();
        t1.join(); t2.join();

        System.out.println("期望值: 200000");
        System.out.println("int++  实际: " + unsafeCount + "  <- 大概率丢失更新");
        System.out.println("Atomic 实际: " + safeCount.get());
    }
}
`
</script>

## 1. 字符串常量池与 equals

对应考点：[Java 基础 · String](./basics)

<CodePlayground lang="java" :code="demoString" title="== 比引用，equals 比内容" />

## 2. HashMap 与 Integer 缓存

对应考点：[Java 集合 · HashMap](./collections)

<CodePlayground lang="java" :code="demoHashMap" title="Integer 缓存池 [-128, 127]" />

## 3. Stream API 实战

对应考点：[Java 集合 · Stream](./collections)

<CodePlayground lang="java" :code="demoStream" title="groupingBy + averagingInt 聚合统计" />

## 4. 线程安全：竞态条件实测

对应考点：[Java 并发 · 原子类](./concurrency)

<CodePlayground lang="java" :code="demoThread" title="int++ 非原子 vs AtomicInteger CAS" />
