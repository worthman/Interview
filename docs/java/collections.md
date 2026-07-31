# Java 集合框架

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [HashMap 的底层实现原理是什么？（JDK 8）](#q1) | 必考 |
| 2 | [ConcurrentHashMap 是如何保证线程安全的？](#q2) | 必考 |
| 3 | [ArrayList 和 LinkedList 的区别？ArrayList 扩容机制是什么？](#q3) | 必考 |
| 4 | [HashMap、LinkedHashMap、TreeMap 有什么区别？](#q4) | 基础 |
| 5 | [fail-fast 和 fail-safe 是什么？](#q5) | 进阶 |
| 6 | [HashSet 的底层原理是什么？为什么它无序且不重复？](#q6) | 基础 |
| 7 | [什么是写时复制（Copy-On-Write）？适用什么场景？](#q7) | 进阶 |

## HashMap 的底层实现原理是什么？（JDK 8） <Badge type="danger" text="必考" /> {#q1}

::: details 参考答案
**数据结构**：数组 + 链表 + 红黑树。

**put 流程**：
1. 计算 key 的哈希：`(h = key.hashCode()) ^ (h >>> 16)`——高 16 位异或低 16 位（**扰动函数**，让高位也参与索引计算，减少冲突）；
2. 定位桶：`index = (n - 1) & hash`（n 为 2 的幂时等价于取模，但位运算更快）；
3. 桶为空 → 直接放入；桶非空 → 遍历比较（先 hash 再 equals）：
   - 找到相同 key → 覆盖旧值；
   - 是链表 → 尾插新节点，链表长度 ≥ 8 且数组长度 ≥ 64 → **树化**为红黑树（长度 < 64 时优先扩容）；
   - 是红黑树 → 按树的方式插入；
4. `size > capacity × 0.75`（负载因子） → **扩容**为原来的 2 倍。

**扩容（resize）细节**：JDK 8 的巧妙优化——元素新位置只有两种可能：**原位置** 或 **原位置 + 旧容量**，取决于 hash 在新增最高位上是 0 还是 1，无需重新计算哈希。

**关键参数**：默认容量 16、负载因子 0.75、树化阈值 8 / 退化阈值 6。

**高频追问**：
- *为什么容量必须是 2 的幂？* → 保证 `(n-1) & hash` 等价取模且分布均匀；
- *为什么树化阈值是 8？* → 理想哈希下桶内节点数服从泊松分布，长度达到 8 的概率约为 0.00000006，树化是极端情况的兜底；
- *为什么负载因子是 0.75？* → 空间利用率与冲突概率的折中；
- *JDK 7 vs 8 的区别？* → 7 是数组+链表、头插法（并发扩容会形成**死循环环形链表**）；8 改尾插法、引入红黑树；
- *HashMap 线程安全吗？* → 不安全：并发 put 丢数据、size 不准、并发修改抛 ConcurrentModificationException → 用 ConcurrentHashMap。
:::

## ConcurrentHashMap 是如何保证线程安全的？ <Badge type="danger" text="必考" /> {#q2}

::: details 参考答案
**JDK 7：分段锁（Segment）**
- 整个 Map 分为 16 个 Segment（可重入锁），不同段可并发写，锁粒度 = 段。

**JDK 8+：CAS + synchronized 锁单个桶头节点**
- **put 流程**：
  1. 桶为空 → **CAS** 无锁插入头节点，失败则重试；
  2. 桶非空 → `synchronized` 锁住**头节点**（锁粒度细化到单个桶），再执行链表/红黑树插入；
  3. 检测到 `ForwardingNode`（hash = MOVED）→ 当前线程**协助扩容**；
- **get 无锁**：Node 的 `val` 和 `next` 用 `volatile` 修饰，保证读的可见性；
- **size 统计**：`baseCount` + `CounterCell[]` 分散计数（LongAdder 思想），避免计数器成为竞争热点；
- **多线程协同扩容**：每个线程认领一段桶区间搬迁（transfer），搬完的桶放置 ForwardingNode 指路。

**与 Hashtable / Collections.synchronizedMap 的对比**：后两者对**整个 Map** 加一把锁，读写全部串行；CHM 锁粒度为单桶且读操作完全无锁，并发度天壤之别。

**高频追问**：
- *为什么 key/value 不允许 null？* → 并发环境下 `get(key) == null` 无法区分"不存在"还是"值为 null"（二义性），而 HashMap 单线程可用 containsKey 区分；
- *复合操作安全吗？* → 单个方法原子，但 `get 再 put` 的组合不原子 → 用 `computeIfAbsent`、`merge` 等原子复合方法。
:::

## ArrayList 和 LinkedList 的区别？ArrayList 扩容机制是什么？ <Badge type="tip" text="必考" /> {#q3}

::: details 参考答案
**核心区别**：

| 维度 | ArrayList | LinkedList |
| --- | --- | --- |
| 底层结构 | 动态数组 | 双向链表 |
| 随机访问 get(i) | O(1) | O(n)（从近端遍历） |
| 尾部插入 | 均摊 O(1) | O(1) |
| 中间插入/删除 | O(n)（数组搬移） | 定位 O(n) + 修改指针 O(1) |
| 内存 | 连续、紧凑、CPU 缓存友好 | 每节点额外两个指针，内存分散 |

**实践结论**：绝大多数场景 ArrayList 更优（缓存局部性优势巨大）；LinkedList 几乎只在头尾频繁增删（当 Deque 用）时有意义——连它的作者都说自己不用 LinkedList。

**ArrayList 扩容机制**：
1. 无参构造时内部是空数组，**首次 add 才分配容量 10**（懒加载）；
2. 容量不足时触发 `grow()`：**新容量 = 旧容量 × 1.5**（`oldCapacity + (oldCapacity >> 1)`）；
3. `Arrays.copyOf` 把旧数组复制到新数组（O(n) 开销）。

**高频追问**：
- *为什么建议 new ArrayList<>(预估容量)？* → 避免多次扩容复制；
- *foreach 中 remove 为什么抛 ConcurrentModificationException？* → fail-fast 机制：modCount 与迭代器 expectedModCount 不一致 → 正确做法：迭代器的 `remove()` 或 `removeIf()`；
- *线程安全的替代？* → `CopyOnWriteArrayList`（写时复制，读多写少场景）。
:::

## HashMap、LinkedHashMap、TreeMap 有什么区别？ <Badge type="tip" text="基础" /> {#q4}

::: details 参考答案
| 维度 | HashMap | LinkedHashMap | TreeMap |
| --- | --- | --- | --- |
| 底层结构 | 数组+链表+红黑树 | HashMap + 双向链表 | 红黑树 |
| 顺序 | 无序 | 插入顺序 / 访问顺序 | key 自然排序或 Comparator |
| 增删查复杂度 | O(1) | O(1) | O(log n) |
| null key | 允许 1 个 | 允许 1 个 | 不允许（要比较大小） |

**典型应用**：
- **LinkedHashMap 实现 LRU 缓存**（高频手写题）：

```java
class LRUCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LRUCache(int capacity) {
        super(16, 0.75f, true);   // accessOrder=true：按访问顺序排列
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity; // 超容量时自动移除最久未访问的条目
    }
}
```

- **TreeMap 范围查询**：`firstKey()`、`floorKey(k)`、`subMap(from, to)`，适合排行榜、区间统计。
:::

## fail-fast 和 fail-safe 是什么？ <Badge type="warning" text="进阶" /> {#q5}

::: details 参考答案
**fail-fast（快速失败）**：
- 迭代过程中检测到集合被**结构性修改**（非迭代器自身的 add/remove），立即抛出 `ConcurrentModificationException`；
- 实现：集合维护 `modCount`，迭代器持有 `expectedModCount`，每次 next() 校验两者是否一致；
- 代表：ArrayList、HashMap 等 java.util 包集合；
- 注意：这是**尽力而为**的检测（单线程 foreach 中 remove 也会触发），不能作为并发正确性的保证。

**fail-safe（安全失败）**：
- 迭代基于集合的**快照副本**，原集合修改不影响迭代、不抛异常；
- 代价：读到的可能是**过期数据**，且复制有内存开销；
- 代表：`CopyOnWriteArrayList`（迭代时持有旧数组引用）、`ConcurrentHashMap`（弱一致性迭代器，介于两者之间——不抛异常且可能反映部分修改）。

**高频追问**：*单线程下如何在遍历时安全删除？*

```java
list.removeIf(x -> x > 10);                    // 推荐
// 或
Iterator<Integer> it = list.iterator();
while (it.hasNext()) {
    if (it.next() > 10) it.remove();           // 迭代器自己的 remove 会同步 modCount
}
```
:::

## HashSet 的底层原理是什么？为什么它无序且不重复？ <Badge type="tip" text="基础" /> {#q6}

::: details 参考答案
**底层实现**：HashSet 内部完全基于 **HashMap** 实现——元素作为 HashMap 的 **key** 存储，value 统一是一个共享的哨兵对象 `PRESENT`：

```java
// HashSet 源码核心
private transient HashMap<E, Object> map;
private static final Object PRESENT = new Object();

public boolean add(E e) {
    return map.put(e, PRESENT) == null;  // put 返回 null 说明之前不存在，添加成功
}
```

**为什么不重复**：添加元素时先用 `hashCode()` 定位桶，再用 `equals()` 比较同桶内元素：
- hash 不同 → 直接存入新位置；
- hash 相同且 `equals()` 为 `true` → 视为重复，新值覆盖旧值（对 Set 而言就是"添加失败"）。

**为什么无序**：元素存储位置由 **hash 值映射到数组下标**决定（`(n-1) & hash`），与插入顺序无关；且扩容时元素会重新散列，遍历顺序还可能变化。

**需要有序怎么办**：

| 需求 | 选择 | 实现 |
| --- | --- | --- |
| 保持插入顺序 | `LinkedHashSet` | 哈希表 + 双向链表 |
| 自然/自定义排序 | `TreeSet` | 红黑树（元素需实现 Comparable 或传 Comparator） |

**高频追问**：*自定义对象存入 HashSet 要注意什么？* → 必须同时重写 `hashCode()` 和 `equals()`，否则两个逻辑相等的对象 hash 不同会被当成两个元素；且作为元素的字段应保持不可变，存入后修改参与 hash 计算的字段会导致元素"丢失"（查不到也删不掉）。
:::

## 什么是写时复制（Copy-On-Write）？适用什么场景？ <Badge type="warning" text="进阶" /> {#q7}

::: details 参考答案
**写时复制（COW）**是一种并发优化策略：读操作直接共享资源、完全不加锁；只有写操作时才复制一份副本，在副本上修改完成后再将引用指向新副本。

**以 `CopyOnWriteArrayList` 为例**：
- **读**（get/遍历）：直接访问底层不可变数组，全程无锁，多读线程并发无阻塞；
- **写**（add/remove/set）：先加独占锁（防多写线程同时复制）→ 复制新数组 → 在新数组上修改 → 替换底层数组引用 → 释放锁；
- 写期间原数组不变，读线程看到的始终是完整的旧数据，不会读到"半修改"状态，也不会抛 `ConcurrentModificationException`。

**优势与代价**：

| 优势 | 代价 |
| --- | --- |
| 读无锁，读多写少场景性能极高 | 每次写都复制整个数组，大集合/频繁写时内存和性能开销大 |
| 读写彻底分离，无并发修改异常 | **弱一致性**：写完到引用切换前，读线程看到的仍是旧数据 |

**适用场景**：读远多于写且能容忍短暂不一致——如黑白名单、监听器列表、配置缓存；写频繁或实时一致性要求高的场景不适用。

**面试加分点**：COW 思想不止于 Java 集合——Linux `fork()` 创建子进程时父子进程先共享内存页（标记只读），任一方写入时内核才复制新页，Redis RDB 持久化就依赖这一机制在不阻塞主进程的前提下生成快照。本质是“空间换时间”的取舍。
:::

