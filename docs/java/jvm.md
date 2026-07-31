# JVM 虚拟机

## JVM 运行时内存区域是如何划分的？ <Badge type="danger" text="必考" />

::: details 参考答案
按《JVM 规范》分为五大区域：

**线程私有**：
1. **程序计数器**：记录当前线程执行的字节码行号，唯一不会 OOM 的区域；
2. **虚拟机栈**：每个方法调用创建一个栈帧（局部变量表、操作数栈、动态链接、返回地址）；栈深度超限抛 `StackOverflowError`；
3. **本地方法栈**：为 native 方法服务。

**线程共享**：

4. **堆（Heap）**：对象实例的主要存放地，GC 的主战场；逻辑上分新生代（Eden + 两个 Survivor）与老年代；
5. **方法区**：类元信息、运行时常量池、JIT 编译后的代码；JDK 8 起由**元空间（Metaspace）**实现，使用**本地内存**（取代了 JDK 7 的永久代 PermGen）。

**高频追问**：
- *为什么用元空间取代永久代？* → 永久代大小难以预估易 OOM、字符串常量池已移到堆（JDK 7）、与 JRockit 融合的需要；元空间用本地内存，默认只受物理内存限制；
- *对象一定分配在堆上吗？* → 不一定。JIT **逃逸分析**后可能标量替换（把对象拆散为局部变量分配在栈上）；
- *直接内存？* → NIO 的 DirectByteBuffer 使用堆外内存，不受堆大小限制但受 `-XX:MaxDirectMemorySize` 约束，也会 OOM。
:::

## 如何判断对象可以被回收？常见垃圾回收算法有哪些？ <Badge type="tip" text="必考" />

::: details 参考答案
**对象存活判定**：

1. **引用计数法**：简单但无法解决循环引用，JVM **不采用**；
2. **可达性分析**（JVM 采用）：从 **GC Roots** 出发遍历引用链，不可达的对象判定为可回收。
   - GC Roots 包括：虚拟机栈/本地方法栈中引用的对象、方法区静态属性与常量引用的对象、被 synchronized 持有的对象、JNI 引用等。

**四种引用强度**（高频追问）：
- **强引用**：`Object o = new Object()`，永不回收；
- **软引用**（SoftReference）：内存不足时回收，适合缓存；
- **弱引用**（WeakReference）：下次 GC 必回收（ThreadLocalMap 的 key）；
- **虚引用**（PhantomReference）：仅用于收到对象被回收的通知（管理堆外内存）。

**三大回收算法**：

| 算法 | 原理 | 优缺点 | 应用 |
| --- | --- | --- | --- |
| 标记-清除 | 标记存活，清除垃圾 | 产生内存碎片 | CMS |
| 标记-复制 | 存活对象复制到另一半空间 | 无碎片，浪费空间；存活率高时开销大 | 新生代（Eden:S0:S1 = 8:1:1） |
| 标记-整理 | 标记后将存活对象向一端移动 | 无碎片，但移动成本高 | 老年代 |

**分代收集理论**：绝大多数对象朝生夕灭（新生代用复制算法），熬过多次 GC 的对象长期存活（老年代用标记-清除/整理）——对象经历 15 次 Minor GC（默认）晋升老年代，大对象直接进入老年代。
:::

## G1 和 ZGC 垃圾收集器的原理与特点？ <Badge type="danger" text="高频" />

::: details 参考答案
**G1（Garbage-First，JDK 9+ 默认）**：
- 堆划分为约 2048 个等大的 **Region**（1~32MB），每个 Region 可动态扮演 Eden/Survivor/Old/Humongous（大对象）角色；
- **停顿时间可预测**：`-XX:MaxGCPauseMillis`（默认 200ms），G1 根据每个 Region 的"回收价值"（垃圾占比/回收耗时）**优先回收收益最高的 Region**——这是名字的由来；
- 回收过程：新生代 GC（并行复制）→ 并发标记周期 → **混合回收（Mixed GC）**：同时回收新生代与部分高价值老年代 Region；
- 整体基于标记-整理 + Region 间复制，**不产生碎片**。

**ZGC（JDK 15 转正，21 引入分代 ZGC）**：
- 目标：**停顿时间 < 1ms（亚毫秒级）**，且与堆大小无关（支持 TB 级堆）；
- 核心技术：
  - **着色指针（Colored Pointers）**：在 64 位指针中嵌入标记位（Marked0/Marked1/Remapped）；
  - **读屏障（Load Barrier）**：应用线程读引用时触发自愈（指针重定位），使**并发整理**成为可能——移动对象时应用线程无需停顿；
- 几乎所有阶段（标记、转移、重定位）都与应用线程**并发**执行，STW 仅剩极短的根扫描；
- 分代 ZGC（JDK 21+）：引入新生代/老年代，吞吐显著提升。

**选型建议**：
- 通用服务端、堆 4~32GB → G1；
- 超大堆、延迟极敏感（交易、实时风控） → ZGC；
- 小堆、吞吐优先的批处理 → Parallel GC。
:::

## 类加载过程是怎样的？什么是双亲委派模型？ <Badge type="danger" text="必考" />

::: details 参考答案
**类加载五阶段**：

1. **加载**：读取 .class 字节流，生成方法区的类元信息与堆中的 Class 对象；
2. **验证**：校验字节码合法性（文件格式、元数据、字节码、符号引用）；
3. **准备**：为**静态变量**分配内存并赋**零值**（`static int a = 1` 此时 a = 0；但 `static final` 常量直接赋终值）；
4. **解析**：符号引用转直接引用；
5. **初始化**：执行 `<clinit>()`（静态变量赋值 + static 块，按代码顺序），JVM 保证其线程安全——这是"静态内部类单例"线程安全的原因。

**双亲委派模型**：

```text
Bootstrap ClassLoader（核心库 java.*）
    ↑
Platform ClassLoader（JDK 9+，原 Ext）
    ↑
Application ClassLoader（classpath）
    ↑
自定义 ClassLoader
```

收到加载请求时，先**委派给父加载器**，父加载器无法完成时子加载器才自己加载。

**好处**：
1. **避免重复加载**：保证一个类全局唯一（类的唯一性 = 类加载器 + 全限定名）；
2. **安全**：防止用户自定义 `java.lang.String` 冒充核心类。

**打破双亲委派的场景**（高频追问）：
- **SPI 机制**：JDBC 的 DriverManager（核心库）需要加载厂商驱动（classpath）→ 通过**线程上下文类加载器**"逆向"加载；
- **热部署/模块隔离**：Tomcat 为每个 Web 应用配独立 WebappClassLoader（优先自己加载，隔离不同应用的同名类）；OSGi、Arthas 热更新。
:::

## 线上 CPU 飙高 / 内存溢出（OOM）如何排查？ <Badge type="danger" text="实战必考" />

::: details 参考答案
**CPU 飙高排查（经典四步法）**：

```bash
# 1. 找到高 CPU 的 Java 进程
top

# 2. 找到进程内最耗 CPU 的线程
top -Hp <pid>

# 3. 线程号转 16 进制
printf "%x\n" <tid>       # 如 25234 → 6292

# 4. 抓线程栈，定位到具体代码行
jstack <pid> | grep -A 30 "nid=0x6292"
```

常见元凶：死循环、正则回溯、频繁 Full GC（GC 线程占满 CPU）、锁竞争自旋。

**OOM 排查**：

```bash
# 事前预防：启动参数加上自动堆转储
-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/data/dump/

# 事中观察
jstat -gcutil <pid> 1000     # 每秒打印 GC 情况，看老年代占用与 FGC 频率
jmap -histo:live <pid> | head -20   # 存活对象直方图，看哪个类实例最多

# 事后分析：用 MAT / JProfiler / VisualVM 分析 heap dump
# 关注：Dominator Tree（支配树找大对象）、Leak Suspects（泄漏嫌疑报告）、GC Roots 引用链
```

**常见 OOM 类型与原因**：

| 类型 | 常见原因 |
| --- | --- |
| Java heap space | 内存泄漏（静态集合持有对象、未关闭资源）、大查询一次加载过多数据 |
| Metaspace | 动态生成类过多（CGLIB 代理、Groovy 脚本） |
| Direct buffer memory | NIO 堆外内存未释放 |
| unable to create native thread | 线程数超系统限制（线程池滥用） |

**面试加分点**：提及现代工具 **Arthas**（`thread -n 3` 一条命令搞定 CPU 排查、`heapdump`、`watch` 观测方法出入参）与 JFR（Java Flight Recorder）低开销的生产环境持续剖析。
:::
