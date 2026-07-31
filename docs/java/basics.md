# Java 语言基础

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [== 和 equals() 的区别？为什么重写 equals() 必须重写 hashCode()？](#q1) | 必考 |
| 2 | [String、StringBuilder、StringBuffer 的区别？String 为什么设计为不可变？](#q2) | 必考 |
| 3 | [Java 异常体系是怎样的？Checked 和 Unchecked 异常有什么区别？](#q3) | 基础 |
| 4 | [泛型擦除是什么？为什么 Java 泛型不支持基本类型？](#q4) | 进阶 |
| 5 | [接口和抽象类的区别？什么时候用哪个？](#q5) | 基础 |
| 6 | [JDK 8 → 21 有哪些重要新特性？](#q6) | 高频 |

## == 和 equals() 的区别？为什么重写 equals() 必须重写 hashCode()？ <Badge type="tip" text="必考" /> {#q1}

::: details 参考答案
**== 与 equals 的区别**：
- `==`：基本类型比较**值**；引用类型比较**内存地址**（是否同一对象）；
- `equals()`：Object 默认实现等同于 `==`；类可以重写它来定义**逻辑相等**（如 String 比较字符内容）。

**为什么必须同时重写 hashCode()？**

Java 规范约定：**equals 相等的两个对象，hashCode 必须相等**（反之不要求）。

违反后果——基于哈希的集合会出现诡异行为：

```java
class Point {
    int x, y;
    // 只重写了 equals，没重写 hashCode
    @Override
    public boolean equals(Object o) { /* 比较 x、y */ }
}

Set<Point> set = new HashSet<>();
set.add(new Point(1, 2));
set.contains(new Point(1, 2));   // false！
// 两个"相等"的对象 hashCode 不同 → 落到不同桶 → 根本找不到
```

HashMap 查找流程是"先按 hashCode 定位桶，再在桶内用 equals 精确匹配"，两者不一致会破坏这个前提。

**常见追问**：
- *hashCode 相等，equals 一定相等吗？* → 不一定（哈希冲突）；
- *实践建议？* → 用 IDE 生成 / `Objects.hash()` / Lombok `@EqualsAndHashCode` / **record 类型自动生成**（JDK 16+ 推荐）。
:::

## String、StringBuilder、StringBuffer 的区别？String 为什么设计为不可变？ <Badge type="tip" text="必考" /> {#q2}

::: details 参考答案
| 类 | 可变性 | 线程安全 | 适用场景 |
| --- | --- | --- | --- |
| String | 不可变 | 天然安全 | 少量字符串操作 |
| StringBuilder | 可变 | 不安全 | 单线程大量拼接（**首选**） |
| StringBuffer | 可变 | 安全（方法加 synchronized） | 多线程拼接（实际很少用） |

**String 不可变的设计原因**：
1. **字符串常量池**：不可变才能安全共享，`String s = "abc"` 复用池中对象，节省内存；
2. **hashCode 缓存**：String 的 hash 只需计算一次并缓存——这是它适合做 HashMap 键的原因；
3. **线程安全**：不可变对象天然线程安全，无需同步；
4. **安全性**：类加载器、网络连接、文件路径大量使用 String 参数，不可变防止传入后被篡改。

**实现细节**：`value` 数组为 `private final`（JDK 9+ 为 `byte[]`，配合 Latin-1/UTF-16 双编码节省内存），且类被 `final` 修饰防止子类破坏不可变性。

**常见追问**：
- *`new String("abc")` 创建了几个对象？* → 最多两个：常量池的 "abc"（若不存在）+ 堆中的新对象；
- *循环里用 `+` 拼接为什么慢？* → 每次 `+` 都会创建新的 StringBuilder 与 String 对象（编译器优化后仍在循环内重复创建）；
- *`intern()` 的作用？* → 将字符串放入/引用常量池，可用于大量重复字符串的内存优化。
:::

## Java 异常体系是怎样的？Checked 和 Unchecked 异常有什么区别？ <Badge type="tip" text="基础" /> {#q3}

::: details 参考答案
**异常体系结构**：

```text
Throwable
├── Error                    // 严重错误，程序不应捕获（OutOfMemoryError、StackOverflowError）
└── Exception
    ├── RuntimeException     // Unchecked：NPE、IndexOutOfBounds、ClassCastException...
    └── 其他 Exception        // Checked：IOException、SQLException...
```

**Checked vs Unchecked**：

| 维度 | Checked 异常 | Unchecked 异常（RuntimeException） |
| --- | --- | --- |
| 编译器检查 | 必须 try-catch 或 throws 声明 | 不强制 |
| 语义 | 可预期、可恢复的外部问题（文件不存在、网络中断） | 编程错误（空指针、数组越界） |
| 处理建议 | 捕获后做有意义的恢复/转换 | 修代码而不是捕获 |

**最佳实践**：
- 不要捕获后吞掉异常（空 catch 块是大忌）；
- 优先使用**具体异常**而非笼统的 `catch (Exception e)`；
- 自定义业务异常通常继承 RuntimeException（Spring 事务默认只回滚 RuntimeException 和 Error——高频考点！）；
- `try-with-resources` 自动关闭资源，替代 finally 手动关闭。

**常见追问**：*finally 一定执行吗？* → 除非 JVM 退出（`System.exit`）或线程被杀；*finally 中 return 会怎样？* → 覆盖 try 中的返回值并吞掉异常，严禁这样写。
:::

## 泛型擦除是什么？为什么 Java 泛型不支持基本类型？ <Badge type="warning" text="进阶" /> {#q4}

::: details 参考答案
**类型擦除（Type Erasure）**：Java 泛型只存在于编译期，编译后泛型参数被**擦除**为原始类型（无界擦除为 Object，有界擦除为上界类型），并在必要处插入强制类型转换。

```java
List<String> a = new ArrayList<>();
List<Integer> b = new ArrayList<>();
a.getClass() == b.getClass();   // true！运行时都是 ArrayList
```

**擦除带来的限制**：
- 不能 `new T()`、`new T[]`（运行时不知道 T 是什么）；
- 不能 `instanceof List<String>`（只能 `instanceof List<?>`）；
- 不能用基本类型作类型参数：`List<int>` ❌ → 因为擦除后要转成 Object，基本类型不是对象，只能用包装类 `List<Integer>`（隐含自动装箱的性能开销）；
- 静态方法/字段不能引用类的泛型参数。

**为什么这样设计？** 为了与 Java 5 之前的字节码**向后兼容**，让泛型代码与旧库无缝互操作。

**面试加分点**：
- 提及通配符 PECS 原则：**Producer Extends（`? extends T` 只读取）、Consumer Super（`? super T` 只写入）**；
- 提及 Valhalla 项目正在解决基本类型泛型化问题。
:::

## 接口和抽象类的区别？什么时候用哪个？ <Badge type="tip" text="基础" /> {#q5}

::: details 参考答案
| 维度 | 抽象类 | 接口 |
| --- | --- | --- |
| 继承 | 单继承 | 可多实现 |
| 字段 | 任意字段（含实例状态） | 只能 `public static final` 常量 |
| 方法 | 任意方法 | 抽象方法 + default/static 方法（JDK 8+）+ private 方法（JDK 9+） |
| 构造器 | 有 | 无 |
| 语义 | **is-a**：模板复用、共享状态 | **can-do**：能力契约 |

**选择原则**：
- 需要**共享字段/状态**或提供部分骨架实现 → 抽象类（如 `AbstractList`）；
- 定义**跨继承树的能力**（`Comparable`、`Serializable`）或需要多继承 → 接口；
- 现代 Java 倾向"接口 + default 方法"优先，组合优于继承。

**常见追问**：*JDK 8 接口有了 default 方法，抽象类还有必要吗？* → 有——接口仍不能持有实例状态、没有构造器、default 方法不能覆盖 Object 方法；模板方法模式仍需抽象类。
:::

## JDK 8 → 21 有哪些重要新特性？ <Badge type="danger" text="高频" /> {#q6}

::: details 参考答案
**JDK 8（基石版本）**：
- Lambda 表达式与函数式接口、Stream API、Optional、新日期时间 API（java.time）、接口 default 方法、Metaspace 取代永久代。

**JDK 9~11（LTS: 11）**：
- 模块化系统（JPMS）、`var` 局部变量类型推断（10）、单文件源码直接运行（11）、String/集合工具方法增强、ZGC 实验版（11）。

**JDK 12~17（LTS: 17）**：
- Switch 表达式（14 正式）、文本块 `"""`（15 正式）、**Records 记录类**（16 正式）、**Sealed Classes 密封类**（17 正式）、instanceof 模式匹配（16）、ZGC/Shenandoah 转正（15）。

**JDK 18~21（LTS: 21）**：
- **虚拟线程（Virtual Threads，21 正式）**——最重要的特性，轻量级线程支撑百万级并发；
- 结构化并发（预览）、Scoped Values（预览）；
- Record 模式与 switch 模式匹配（21 正式）、分代 ZGC（21）。

```java
// 虚拟线程：用同步写法获得异步性能
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    IntStream.range(0, 100_000).forEach(i ->
        executor.submit(() -> {
            Thread.sleep(Duration.ofSeconds(1));  // 阻塞的是虚拟线程，不占内核线程
            return i;
        }));
}
```

**面试加分点**：能说清虚拟线程的原理——由 JVM 调度、阻塞时自动 unmount 让出载体线程（Carrier Thread），以及不适用场景（`synchronized` 块内阻塞会 pin 住载体线程，JDK 24 已解决；CPU 密集型无收益）。
:::
