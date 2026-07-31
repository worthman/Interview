# Spring 生态

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [什么是 IoC 和 DI？Spring IoC 容器的启动流程是怎样的？](#q1) | 必考 |
| 2 | [Spring Bean 的生命周期是怎样的？](#q2) | 必考 |
| 3 | [Spring 如何解决循环依赖？为什么需要三级缓存？](#q3) | 高频 |
| 4 | [Spring AOP 的原理是什么？JDK 动态代理与 CGLIB 有什么区别？](#q4) | 必考 |
| 5 | [@Transactional 的传播行为有哪些？事务在哪些情况下会失效？](#q5) | 必考 |
| 6 | [Spring Boot 自动配置的原理是什么？](#q6) | 高频 |
| 7 | [简述 SpringMVC 请求处理过程的底层工作机制](#q7) | 必考 |
| 8 | [MyBatis 如何实现延迟加载？一级、二级缓存的访问顺序是什么？](#q8) | 进阶 |
| 9 | [说说你对 SpringBoot 外部化配置的理解](#q9) | 进阶 |

## 什么是 IoC 和 DI？Spring IoC 容器的启动流程是怎样的？ <Badge type="danger" text="必考" /> {#q1}

::: details 参考答案
**IoC（控制反转）**：对象的创建与依赖关系的管理权从代码本身**反转**给容器——不再 `new` 依赖，而是由容器注入。**DI（依赖注入）**是 IoC 的具体实现方式（构造器注入、Setter 注入、字段注入）。

**好处**：解耦、可测试（依赖可 mock 替换）、统一管理对象生命周期与横切逻辑。

**IoC 容器启动核心流程（refresh() 方法骨架）**：
1. 准备 BeanFactory；
2. **加载 BeanDefinition**：扫描 @Component / 解析 @Bean / XML，注册 Bean 的"图纸"；
3. 执行 **BeanFactoryPostProcessor**（如 ConfigurationClassPostProcessor 处理 @Configuration）；
4. 注册 **BeanPostProcessor**（AOP 代理创建器就在这里注册）;
5. 初始化事件广播器、国际化等基础设施；
6. **实例化所有非懒加载单例 Bean**（getBean → doCreateBean）；
7. 发布 ContextRefreshedEvent，容器就绪。

**注入方式对比**（高频追问）：

| 方式 | 优点 | 缺点 |
| --- | --- | --- |
| 构造器注入（官方推荐） | 依赖不可变、不为 null、便于单测 | 依赖多时构造器臃肿（这本身是坏味道信号） |
| Setter 注入 | 可选依赖、可重新配置 | 依赖可变、可能未注入就使用 |
| 字段注入（@Autowired 字段） | 简洁 | 无法脱离容器测试、隐藏依赖关系、不能 final |
:::

## Spring Bean 的生命周期是怎样的？ <Badge type="danger" text="必考" /> {#q2}

::: details 参考答案
**核心流程**（单例 Bean）：

```text
1. 实例化（Instantiation）：反射调用构造器创建对象
2. 属性填充（Populate）：注入 @Autowired/@Value 依赖
3. Aware 回调：BeanNameAware → BeanFactoryAware → ApplicationContextAware
4. BeanPostProcessor#postProcessBeforeInitialization（如 @PostConstruct 在此触发）
5. 初始化：InitializingBean#afterPropertiesSet → 自定义 init-method
6. BeanPostProcessor#postProcessAfterInitialization（★ AOP 代理通常在这里生成）
7. 使用中……
8. 销毁：@PreDestroy → DisposableBean#destroy → 自定义 destroy-method
```

**记忆主线**：实例化 → 填充 → Aware → 前置处理 → 初始化 → 后置处理（AOP）→ 销毁。

**高频追问**：
- *@PostConstruct 是怎么生效的？* → `CommonAnnotationBeanPostProcessor` 在前置处理阶段反射调用；
- *AOP 代理在哪一步创建？* → 一般在 `postProcessAfterInitialization`（AbstractAutoProxyCreator）；若存在循环依赖则可能提前在三级缓存的 ObjectFactory 中生成；
- *prototype Bean 的生命周期？* → 容器只负责创建与注入，**不管理销毁**（不会调用 destroy 回调）。
:::

## Spring 如何解决循环依赖？为什么需要三级缓存？ <Badge type="danger" text="高频" /> {#q3}

::: details 参考答案
**循环依赖**：A 依赖 B，B 又依赖 A。Spring **只能解决单例 + 属性注入（Setter/字段）**的循环依赖；构造器循环依赖与 prototype 循环依赖无解（直接抛异常）。

**三级缓存结构（DefaultSingletonBeanRegistry）**：

| 缓存 | 内容 |
| --- | --- |
| 一级 singletonObjects | 完全初始化好的成品 Bean |
| 二级 earlySingletonObjects | 提前曝光的半成品 Bean（已实例化未填充） |
| 三级 singletonFactories | ObjectFactory 工厂（能按需生成早期引用/代理） |

**解决流程**（A ↔ B）：
1. 创建 A：实例化后，把"能生产 A 早期引用的工厂"放入**三级缓存**；
2. A 填充属性 → 需要 B → 创建 B；
3. B 填充属性 → 需要 A → 依次查一级（无）、二级（无）、**三级缓存命中** → 调用工厂获取 A 的早期引用（若 A 需要 AOP，此时**提前生成代理**），放入二级缓存；
4. B 完成初始化 → 入一级缓存；
5. A 拿到 B 完成初始化 → 入一级缓存。

**为什么需要第三级（工厂）而不是直接两级？**
- 关键在 **AOP**：正常情况下代理应在初始化后生成（保持生命周期语义）；只有真的发生循环依赖时才需要**提前**生成代理。三级缓存的 ObjectFactory 把"是否生成代理"的决策**延迟**到真正被别人引用的那一刻，避免了对所有 Bean 无差别提前代理。

**高频追问**：*Spring Boot 2.6+ 默认禁止循环依赖*（`allow-circular-references=false`），官方态度是：循环依赖是设计坏味道，应通过重构（提取第三个类、@Lazy）解决。
:::

## Spring AOP 的原理是什么？JDK 动态代理与 CGLIB 有什么区别？ <Badge type="danger" text="必考" /> {#q4}

::: details 参考答案
**AOP（面向切面编程）**：将日志、事务、权限等**横切关注点**从业务逻辑中分离，通过**动态代理**在运行时织入。

**两种代理方式**：

| 维度 | JDK 动态代理 | CGLIB |
| --- | --- | --- |
| 原理 | 实现目标类的**接口**（Proxy + InvocationHandler） | **继承**目标类生成子类（字节码增强） |
| 要求 | 目标必须实现接口 | 类和方法不能是 final |
| 选择 | Spring 默认：有接口时使用 | 无接口时使用；**Spring Boot 2.x+ 默认全用 CGLIB**（`proxy-target-class=true`） |

**核心概念**：切面（Aspect）、切点（Pointcut）、通知（Advice：@Before/@After/@Around 等）、连接点（JoinPoint）、织入（Weaving）。

**AOP 失效场景（必考！）——本质都是绕过了代理对象**：

```java
@Service
public class OrderService {
    public void a() {
        this.b();   // ❌ this 是原始对象，不是代理 → b() 的 @Transactional 失效
    }

    @Transactional
    public void b() { ... }
}
```

失效场景汇总：
1. **同类内部调用**（this 调用）→ 解决：注入自身代理（`AopContext.currentProxy()` 或自我注入）；
2. 方法非 public（CGLIB 无法拦截 private，JDK 代理要求接口方法）；
3. 方法/类被 final 修饰（CGLIB 无法覆写）；
4. 未被 Spring 管理的对象（自己 new 的）。
:::

## @Transactional 的传播行为有哪些？事务在哪些情况下会失效？ <Badge type="danger" text="必考" /> {#q5}

::: details 参考答案
**七种传播行为（Propagation）**，重点掌握三个：

| 传播行为 | 行为 |
| --- | --- |
| **REQUIRED**（默认） | 有事务加入，没有则新建 |
| **REQUIRES_NEW** | 总是新建事务，挂起当前事务（内外事务独立提交/回滚） |
| **NESTED** | 嵌套事务（保存点）：子回滚不影响父，父回滚连带子 |
| SUPPORTS / NOT_SUPPORTED / MANDATORY / NEVER | 支持/不支持/强制要求/禁止事务 |

**REQUIRES_NEW vs NESTED**（高频追问）：REQUIRES_NEW 是完全独立的新事务（新连接），外层回滚不影响它；NESTED 是同一事务内的保存点，外层回滚它必回滚。

**事务失效场景（必背）**：
1. **同类内部调用**（AOP 失效的经典原因）；
2. 方法非 public；
3. **异常被 try-catch 吞掉**，没有抛出到代理层；
4. **异常类型不匹配**：默认只回滚 `RuntimeException` 和 `Error`，Checked 异常（如 IOException）不回滚 → `@Transactional(rollbackFor = Exception.class)`；
5. 数据库引擎不支持事务（MyISAM）；
6. 传播行为配置不当（如 NOT_SUPPORTED）；
7. 多线程调用：事务上下文绑定在 ThreadLocal，子线程不在同一事务中；
8. Bean 未被 Spring 管理。

```java
@Transactional(rollbackFor = Exception.class)   // 生产推荐写法
public void transfer(...) { ... }
```
:::

## Spring Boot 自动配置的原理是什么？ <Badge type="danger" text="高频" /> {#q6}

::: details 参考答案
**核心：@SpringBootApplication = 三个注解的组合**：
- `@SpringBootConfiguration`：本质是 @Configuration；
- `@ComponentScan`：扫描主类所在包及子包；
- `@EnableAutoConfiguration`：自动配置的入口。

**自动配置加载流程**：
1. `@EnableAutoConfiguration` 通过 `@Import(AutoConfigurationImportSelector.class)` 导入选择器；
2. 选择器读取所有依赖 jar 中的**候选自动配置类清单**：
   - Spring Boot 2.7 之前：`META-INF/spring.factories`；
   - **2.7+/3.x**：`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`（面试提到版本差异是加分项）；
3. 按**条件注解**过滤，只有满足条件的配置类才生效：
   - `@ConditionalOnClass`：classpath 存在某类（引入了对应依赖）；
   - `@ConditionalOnMissingBean`：用户没自定义该 Bean 时才用默认的（**用户配置优先**的关键）；
   - `@ConditionalOnProperty`：配置项开关；
4. 生效的配置类通过 `@EnableConfigurationProperties` 绑定 `application.yml` 中的属性（如 `spring.datasource.*`）。

**一句话总结**：**约定优于配置**——"看你引了什么依赖（OnClass），看你自己配了什么（OnMissingBean），再把默认 Bean 按 yml 参数装配好"。

**高频追问**：
- *如何排除某个自动配置？* → `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)`；
- *自定义 Starter 怎么做？* → 写自动配置类 + 条件注解 + `AutoConfiguration.imports` 注册文件 + `spring-configuration-metadata` 提示。
:::

## 简述 SpringMVC 请求处理过程的底层工作机制 <Badge type="danger" text="必考" /> {#q7}

::: details 参考答案
核心：由 **DispatcherServlet（前端控制器）** 统一调度，按"请求 → 查找映射 → 执行处理 → 渲染响应"的标准化流程完成：

```text
客户端请求
  │
  ▼
DispatcherServlet（入口，只负责调度）
  │ ① 从 HandlerMapping 按 URL 找到 Controller 方法，返回处理器执行链（Handler + 拦截器）
  │ ② 找到匹配的 HandlerAdapter，适配调用目标方法（参数绑定/类型转换），得到 ModelAndView
  │ ③ 过程中有异常 → 交给 HandlerExceptionResolver 统一处理
  │ ④ ModelAndView 交给 ViewResolver 解析出具体视图
  │ ⑤ View 渲染（模型数据填充视图），返回响应
  ▼
客户端响应
```

**关键设计**：DispatcherServlet 只负责调度不处理业务，真正的逻辑由映射器、适配器、视图解析器等组件协作完成（责任链模式），这是 SpringMVC 架构清晰、易于扩展的原因。

**高频追问**：
- *前后端分离项目还走视图解析吗？* → `@ResponseBody`/`@RestController` 场景下跳过 ④⑤，由 `HttpMessageConverter` 直接把返回值序列化为 JSON 写入响应体；
- *拦截器在哪里执行？* → `preHandle`（适配器调用前）→ `postHandle`（返回 ModelAndView 后）→ `afterCompletion`（渲染完成后，异常也执行）。
:::

## MyBatis 如何实现延迟加载？一级、二级缓存的访问顺序是什么？ <Badge type="warning" text="进阶" /> {#q8}

::: details 参考答案
**延迟加载（懒加载）**：针对关联查询（一对一/一对多）场景，让关联数据在**真正被使用时**才触发 SQL，减少不必要的数据库交互。

**开启方式**（全局配置两个参数）：
```yaml
mybatis:
  configuration:
    lazy-loading-enabled: true        # 开启全局懒加载
    aggressive-lazy-loading: false    # 关闭积极懒加载，只有直接访问关联属性才加载
```

**核心实现：分步查询（嵌套查询）**——只有拆成"主查询 + 关联查询"两条独立 SQL 才能懒加载：

```xml
<resultMap id="UserResultMap" type="User">
    <id column="id" property="id"/>
    <!-- 订单列表：分步查询 + 懒加载 -->
    <collection property="orders" ofType="Order"
                select="com.mapper.OrderMapper.getOrdersByUserId"
                column="id"
                fetchType="lazy"/>  <!-- 优先级高于全局配置 -->
</resultMap>
```

查用户时只执行"查用户"SQL，调用 `user.getOrders()` 时才触发"查订单"SQL。**底层通过动态代理实现**：加载主数据时为关联属性生成代理对象，调用其方法时代理触发 SQL 查询并赋值。

**缓存访问顺序：先二级 → 再一级 → 最后数据库**：

```text
查询请求
  │ ① 查二级缓存（跨 SqlSession，Mapper/namespace 级别）——命中直接返回
  │ ② 查一级缓存（SqlSession 级别，会话内本地缓存）——命中直接返回
  │ ③ 执行 SQL 查数据库 → 结果先存一级缓存；若开启了二级缓存，提交时同步到二级缓存
```

**高频追问**：
- *一级缓存什么时候失效？* → 执行增删改、`sqlSession.clearCache()`、不同 SqlSession 间本就不共享；Spring 集成下每次查询默认新开 SqlSession，一级缓存基本失效；
- *二级缓存为什么生产慎用？* → 按 namespace 隔离，多表关联查询时另一个 namespace 的更新不会失效本 namespace 缓存，容易读到脏数据；分布式环境下应用多实例缓存不一致，通常用 Redis 等外部缓存替代。
:::

## 说说你对 SpringBoot 外部化配置的理解 <Badge type="warning" text="进阶" /> {#q9}

::: details 参考答案
**核心思想**：把配置从代码中抽离到外部文件/环境中，不改代码、不重新打包就能调整运行参数——开发/测试/生产一套代码，切换配置即可适配不同环境。

**常用配置源优先级（高 → 低，高优先级覆盖低优先级）**：

| 优先级 | 配置源 | 示例 |
| --- | --- | --- |
| 1 | 命令行参数 | `java -jar app.jar --server.port=9090` |
| 2 | Java 系统属性 | `-Dserver.port=9090` |
| 3 | 操作系统环境变量 | `SERVER_PORT=9090` |
| 4 | jar 包**外**的 `application-{profile}.yml` | 部署目录下的配置 |
| 5 | jar 包**内**的 `application-{profile}.yml` | 打包进去的 profile 配置 |
| 6 | jar 包外的 `application.yml` | — |
| 7 | jar 包内的 `application.yml` | — |
| 8 | `@PropertySource`、默认属性 | — |

**三条实用规律**：
1. **命令行 > 环境变量 > 配置文件**：线上应急改参数不用重新打包；
2. **包外 > 包内**：运维可在部署目录放配置覆盖 jar 内默认值；
3. **profile 配置 > 通用配置**：`application-prod.yml` 覆盖 `application.yml` 同名项。

**使用方式**：`@Value("${key}")` 单个注入；`@ConfigurationProperties(prefix = "xx")` 批量绑定到对象（推荐，支持校验与 IDE 提示）；`Environment` 编程式读取。

**高频追问**：*配置中心（Nacos/Apollo）的配置优先级？* → 配置中心作为远程配置源通常优先级高于本地文件（可配置），且支持动态刷新（`@RefreshScope`），这是外部化配置思想在微服务下的延伸。
:::

