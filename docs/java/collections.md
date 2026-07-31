# Java 集合框架

## HashMap 的底层实现原理是什么？（JDK 8） <Badge type="danger" text="必考" />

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

## ConcurrentHashMap 是如何保证线程安全的？ <Badge type="danger" text="必考" />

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

## ArrayList 和 LinkedList 的区别？ArrayList 扩容机制是什么？ <Badge type="tip" text="必考" />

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

## HashMap、LinkedHashMap、TreeMap 有什么区别？ <Badge type="tip" text="基础" />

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

## fail-fast 和 fail-safe 是什么？ <Badge type="warning" text="进阶" />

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
