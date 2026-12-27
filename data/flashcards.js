// The original question/answer pairs, in the original deck order.
export const flashcards = [
  {
    "id": "lecture-1-card-001",
    "chapterId": "lecture-1-notes",
    "question": "Queue",
    "answer": "Один заказ — один сотрудник."
  },
  {
    "id": "lecture-1-card-002",
    "chapterId": "lecture-1-notes",
    "question": "Topic",
    "answer": "Одна публикация — множество подписчиков."
  },
  {
    "id": "lecture-1-card-003",
    "chapterId": "lecture-1-notes",
    "question": "Synchronous",
    "answer": "Телефонный звонок. Жду ответа."
  },
  {
    "id": "lecture-1-card-004",
    "chapterId": "lecture-1-notes",
    "question": "Asynchronous",
    "answer": "Переписка. Могу заниматься другими делами."
  },
  {
    "id": "lecture-1-card-005",
    "chapterId": "lecture-1-notes",
    "question": "Backlog",
    "answer": "Накопившиеся необработанные сообщения."
  },
  {
    "id": "lecture-1-card-006",
    "chapterId": "lecture-1-notes",
    "question": "Modularity",
    "answer": "Квартира разделена на комнаты."
  },
  {
    "id": "lecture-1-card-007",
    "chapterId": "lecture-1-notes",
    "question": "High cohesion",
    "answer": "В каждой комнате находятся вещи одного назначения."
  },
  {
    "id": "lecture-1-card-008",
    "chapterId": "lecture-1-notes",
    "question": "Low coupling",
    "answer": "Ремонт одной комнаты не требует ремонта всей квартиры."
  },
  {
    "id": "lecture-1-card-009",
    "chapterId": "lecture-1-notes",
    "question": "Excessive coupling",
    "answer": "Одно изменение заставляет переделывать множество частей системы."
  },
  {
    "id": "lecture-2-card-001",
    "chapterId": "lecture-2-notes",
    "question": "Afferent Coupling (Ca)",
    "answer": "Incoming dependencies. Кто зависит от меня? Afferent = Arrive."
  },
  {
    "id": "lecture-2-card-002",
    "chapterId": "lecture-2-notes",
    "question": "Efferent Coupling (Ce)",
    "answer": "Outgoing dependencies. От кого завишу я? Efferent = Exit."
  },
  {
    "id": "lecture-2-card-003",
    "chapterId": "lecture-2-notes",
    "question": "Instability",
    "answer": "I = Ce / (Ca + Ce). Оценивает относительную долю исходящих зависимостей."
  },
  {
    "id": "lecture-2-card-004",
    "chapterId": "lecture-2-notes",
    "question": "Abstractness",
    "answer": "Доля абстрактных элементов. Классическая формула: abstract / (abstract + concrete)."
  },
  {
    "id": "lecture-2-card-005",
    "chapterId": "lecture-2-notes",
    "question": "Distance from Main Sequence",
    "answer": "D = |A + I − 1|. Отклонение от баланса."
  },
  {
    "id": "lecture-2-card-006",
    "chapterId": "lecture-2-notes",
    "question": "Zone of Pain",
    "answer": "Низкие A и I. Concrete + Stable."
  },
  {
    "id": "lecture-2-card-007",
    "chapterId": "lecture-2-notes",
    "question": "Zone of Uselessness",
    "answer": "Высокие A и I. Abstract + Unstable."
  },
  {
    "id": "lecture-2-card-008",
    "chapterId": "lecture-2-notes",
    "question": "Connascence",
    "answer": "Изменение одного компонента требует согласованного изменения другого для корректной работы."
  },
  {
    "id": "lecture-2-card-009",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Name",
    "answer": "Необходимо согласовать название сущности или метода."
  },
  {
    "id": "lecture-2-card-010",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Type",
    "answer": "Необходимо согласовать тип данных."
  },
  {
    "id": "lecture-2-card-011",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Meaning",
    "answer": "Необходимо согласовать смысл значения. Например, status = 2."
  },
  {
    "id": "lecture-2-card-012",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Position",
    "answer": "Необходимо согласовать порядок аргументов в вызове."
  },
  {
    "id": "lecture-2-card-013",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Algorithm",
    "answer": "Необходимо согласовать алгоритм вычисления."
  },
  {
    "id": "lecture-2-card-014",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Execution",
    "answer": "Необходимо соблюдать порядок выполнения операций."
  },
  {
    "id": "lecture-2-card-015",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Timing",
    "answer": "Необходимо согласовать относительное время выполнения. Race conditions."
  },
  {
    "id": "lecture-2-card-016",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Values",
    "answer": "Взаимосвязанные значения должны изменяться согласованно."
  },
  {
    "id": "lecture-2-card-017",
    "chapterId": "lecture-2-notes",
    "question": "Connascence of Identity",
    "answer": "Компоненты должны работать с одним и тем же объектом или ресурсом."
  },
  {
    "id": "lecture-2-card-018",
    "chapterId": "lecture-2-notes",
    "question": "Strength, Locality, Degree",
    "answer": "Сила зависимости, близость связанных элементов, количество затронутых элементов."
  },
  {
    "id": "lecture-2-card-019",
    "chapterId": "lecture-2-notes",
    "question": "Performance vs Scalability",
    "answer": "Скорость и эффективность работы vs способность справляться с ростом нагрузки."
  },
  {
    "id": "lecture-2-card-020",
    "chapterId": "lecture-2-notes",
    "question": "Scalability vs Elasticity",
    "answer": "Способность масштабироваться vs динамическая адаптация ресурсов к пикам и спадам."
  },
  {
    "id": "lecture-2-card-021",
    "chapterId": "lecture-2-notes",
    "question": "Availability vs Reliability",
    "answer": "Доля времени доступности vs корректная работа без отказов за определённый период."
  },
  {
    "id": "lecture-2-card-022",
    "chapterId": "lecture-2-notes",
    "question": "Fault Tolerance vs Recoverability",
    "answer": "Продолжение работы при отказе vs восстановление после отказа."
  },
  {
    "id": "lecture-2-card-023",
    "chapterId": "lecture-2-notes",
    "question": "Latency vs Throughput",
    "answer": "Время обработки запроса vs количество операций за единицу времени."
  },
  {
    "id": "lecture-2-card-024",
    "chapterId": "lecture-2-notes",
    "question": "p99 Latency",
    "answer": "99% запросов выполняются не дольше этого значения. Помогает оценить хвост распределения."
  },
  {
    "id": "lecture-2-card-025",
    "chapterId": "lecture-2-notes",
    "question": "Explicit vs Implicit",
    "answer": "Явно указанные vs неявные, но важные требования."
  },
  {
    "id": "lecture-2-card-026",
    "chapterId": "lecture-2-notes",
    "question": "Modifiability vs Extensibility",
    "answer": "Лёгкость изменения существующего поведения vs добавления нового."
  },
  {
    "id": "lecture-2-card-027",
    "chapterId": "lecture-2-notes",
    "question": "Authentication vs Authorization",
    "answer": "Кто ты? vs что тебе разрешено?"
  },
  {
    "id": "lecture-2-card-028",
    "chapterId": "lecture-2-notes",
    "question": "Quality Attribute Scenario",
    "answer": "Source, Stimulus, Environment, Artifact, Response, Response Measure."
  },
  {
    "id": "lecture-2-card-029",
    "chapterId": "lecture-2-notes",
    "question": "Cyclomatic Complexity",
    "answer": "CC = E − N + 2 для одного связного графа. Для простых функций: число решений + 1."
  },
  {
    "id": "lecture-2-card-030",
    "chapterId": "lecture-2-notes",
    "question": "Fitness Function",
    "answer": "Объективный механизм проверки определённой архитектурной характеристики."
  },
  {
    "id": "lecture-2-card-031",
    "chapterId": "lecture-2-notes",
    "question": "ADR vs Fitness Function",
    "answer": "Документирует решение vs проверяет его соблюдение или соответствующее свойство."
  },
  {
    "id": "lecture-2-card-032",
    "chapterId": "lecture-2-notes",
    "question": "Cyclic Dependency",
    "answer": "Круговая зависимость A → B → C → A. Ухудшает независимость модулей."
  },
  {
    "id": "lecture-3-card-001",
    "chapterId": "lecture-3-notes",
    "question": "Architecture Quantum",
    "answer": "Независимо развёртываемая архитектурная единица с высокой функциональной связностью и синхронной связанностью внутри операционной границы."
  },
  {
    "id": "lecture-3-card-002",
    "chapterId": "lecture-3-notes",
    "question": "Does each container form its own quantum?",
    "answer": "Нет. Общая обязательная БД и другие зависимости могут связывать контейнеры операционно."
  },
  {
    "id": "lecture-3-card-003",
    "chapterId": "lecture-3-notes",
    "question": "Shared Database",
    "answer": "Общая база данных может быть coupling point, препятствующей независимости сервисов."
  },
  {
    "id": "lecture-3-card-004",
    "chapterId": "lecture-3-notes",
    "question": "Static vs Dynamic Coupling",
    "answer": "Static — обязательные операционные зависимости. Dynamic — взаимодействие сервисов во время выполнения."
  },
  {
    "id": "lecture-3-card-005",
    "chapterId": "lecture-3-notes",
    "question": "Synchronous Connascence",
    "answer": "Отправитель ждёт ответа другого сервиса. Их характеристики могут оказаться связаны во время операции."
  },
  {
    "id": "lecture-3-card-006",
    "chapterId": "lecture-3-notes",
    "question": "Module vs Component vs Service",
    "answer": "Логическая группировка кода vs архитектурный строительный блок vs отдельная единица выполнения."
  },
  {
    "id": "lecture-3-card-007",
    "chapterId": "lecture-3-notes",
    "question": "Library vs Service",
    "answer": "Библиотека обычно работает внутри процесса вызывающего приложения, сервис — в собственном процессе."
  },
  {
    "id": "lecture-3-card-008",
    "chapterId": "lecture-3-notes",
    "question": "Technical Partitioning",
    "answer": "Разделение по техническим обязанностям: UI, Business, Persistence."
  },
  {
    "id": "lecture-3-card-009",
    "chapterId": "lecture-3-notes",
    "question": "Domain Partitioning",
    "answer": "Разделение по бизнес-обязанностям: Orders, Payments, Courses."
  },
  {
    "id": "lecture-3-card-010",
    "chapterId": "lecture-3-notes",
    "question": "Does domain partitioning require microservices?",
    "answer": "Нет. Modular Monolith тоже может быть организован по бизнес-доменам."
  },
  {
    "id": "lecture-3-card-011",
    "chapterId": "lecture-3-notes",
    "question": "Conway's Law",
    "answer": "Структура системы часто отражает структуру коммуникаций организации."
  },
  {
    "id": "lecture-3-card-012",
    "chapterId": "lecture-3-notes",
    "question": "Bounded Context",
    "answer": "Граница, внутри которой действуют собственная бизнес-модель, понятия и правила."
  },
  {
    "id": "lecture-3-card-013",
    "chapterId": "lecture-3-notes",
    "question": "Entity Trap",
    "answer": "Компоненты копируют сущности БД вместо реальных бизнес-процессов."
  },
  {
    "id": "lecture-3-card-014",
    "chapterId": "lecture-3-notes",
    "question": "Actor/Actions Approach",
    "answer": "Определяем участников системы и выполняемые ими действия."
  },
  {
    "id": "lecture-3-card-015",
    "chapterId": "lecture-3-notes",
    "question": "Event Storming",
    "answer": "Выявляем важные бизнес-события и связи между ними."
  },
  {
    "id": "lecture-3-card-016",
    "chapterId": "lecture-3-notes",
    "question": "Workflow Approach",
    "answer": "Анализируем бизнес-процесс от начала до конца."
  },
  {
    "id": "lecture-3-card-017",
    "chapterId": "lecture-3-notes",
    "question": "Component Identification Flow",
    "answer": "Identify → Assign requirements → Analyze responsibilities → Analyze characteristics → Restructure. Итеративно."
  },
  {
    "id": "lecture-3-card-018",
    "chapterId": "lecture-3-notes",
    "question": "Coarse-grained vs Fine-grained",
    "answer": "Крупные vs мелкие компоненты. Чрезмерная крупность осложняет изменения; чрезмерная детализация увеличивает коммуникации."
  },
  {
    "id": "lecture-3-card-019",
    "chapterId": "lecture-3-notes",
    "question": "Big Ball of Mud",
    "answer": "Хаотичная архитектура без ясных границ с чрезмерными зависимостями."
  },
  {
    "id": "lecture-3-card-020",
    "chapterId": "lecture-3-notes",
    "question": "Unitary Architecture",
    "answer": "Программное обеспечение работает в рамках единой вычислительной системы."
  },
  {
    "id": "lecture-3-card-021",
    "chapterId": "lecture-3-notes",
    "question": "Layer vs Tier",
    "answer": "Логическое разделение vs физическое размещение."
  },
  {
    "id": "lecture-3-card-022",
    "chapterId": "lecture-3-notes",
    "question": "Layered Architecture",
    "answer": "Presentation → Business → Persistence → Database."
  },
  {
    "id": "lecture-3-card-023",
    "chapterId": "lecture-3-notes",
    "question": "Closed Layer",
    "answer": "Запрос не может пропустить этот слой при движении к слоям ниже."
  },
  {
    "id": "lecture-3-card-024",
    "chapterId": "lecture-3-notes",
    "question": "Open Layer",
    "answer": "Запрос может пропустить этот слой, если это допускают другие правила архитектуры."
  },
  {
    "id": "lecture-3-card-025",
    "chapterId": "lecture-3-notes",
    "question": "Layers of Isolation",
    "answer": "Слои скрывают внутреннюю реализацию и ограничивают распространение изменений при стабильных контрактах."
  },
  {
    "id": "lecture-3-card-026",
    "chapterId": "lecture-3-notes",
    "question": "Architecture Sinkhole",
    "answer": "Запросы проходят через слои без полезной промежуточной обработки."
  },
  {
    "id": "lecture-3-card-027",
    "chapterId": "lecture-3-notes",
    "question": "80/20 Rule",
    "answer": "20% pass-through запросов могут быть приемлемыми; 80% — повод пересмотреть архитектуру."
  },
  {
    "id": "lecture-3-card-028",
    "chapterId": "lecture-3-notes",
    "question": "Layered: strengths",
    "answer": "Simplicity, familiarity, relatively low cost."
  },
  {
    "id": "lecture-3-card-029",
    "chapterId": "lecture-3-notes",
    "question": "Layered: weaknesses",
    "answer": "Особенно в крупных монолитах: scalability, elasticity, deployability, fault tolerance."
  },
  {
    "id": "lecture-3-card-030",
    "chapterId": "lecture-3-notes",
    "question": "Partial Failure",
    "answer": "Один компонент распределённой системы работает, а другой недоступен."
  },
  {
    "id": "lecture-3-card-031",
    "chapterId": "lecture-3-notes",
    "question": "Correlation ID",
    "answer": "Идентификатор, позволяющий связать операции и логи одного запроса между сервисами."
  },
  {
    "id": "lecture-3-card-032",
    "chapterId": "lecture-3-notes",
    "question": "Circuit Breaker vs Retry",
    "answer": "Circuit Breaker временно блокирует вызовы неисправного сервиса. Retry повторяет запрос."
  },
  {
    "id": "lecture-3-card-033",
    "chapterId": "lecture-3-notes",
    "question": "Fallacies of Distributed Computing",
    "answer": "Ложные предположения об идеальной сети: нулевая задержка, отсутствие сбоев, бесконечная пропускная способность и т. д."
  },
  {
    "id": "lecture-4-card-001",
    "chapterId": "lecture-4-notes",
    "question": "Pipeline Architecture",
    "answer": "Конвейер независимых компонентов, обрабатывающих и передающих данные через pipes."
  },
  {
    "id": "lecture-4-card-002",
    "chapterId": "lecture-4-notes",
    "question": "Pipe",
    "answer": "Однонаправленный, обычно point-to-point канал передачи данных между фильтрами."
  },
  {
    "id": "lecture-4-card-003",
    "chapterId": "lecture-4-notes",
    "question": "Filter",
    "answer": "Самодостаточный компонент, выполняющий одну операцию обработки данных."
  },
  {
    "id": "lecture-4-card-004",
    "chapterId": "lecture-4-notes",
    "question": "Producer",
    "answer": "Источник данных. Начало конвейера."
  },
  {
    "id": "lecture-4-card-005",
    "chapterId": "lecture-4-notes",
    "question": "Transformer",
    "answer": "Преобразует или обогащает данные."
  },
  {
    "id": "lecture-4-card-006",
    "chapterId": "lecture-4-notes",
    "question": "Tester",
    "answer": "Проверяет условие и решает, куда направить данные."
  },
  {
    "id": "lecture-4-card-007",
    "chapterId": "lecture-4-notes",
    "question": "Consumer",
    "answer": "Конечная точка. Сохраняет или отображает результат."
  },
  {
    "id": "lecture-4-card-008",
    "chapterId": "lecture-4-notes",
    "question": "Stateless",
    "answer": "Не требует сохранённого состояния предыдущей операции для обработки следующей."
  },
  {
    "id": "lecture-4-card-009",
    "chapterId": "lecture-4-notes",
    "question": "ETL",
    "answer": "Extract, Transform, Load. Классический пример Pipeline Architecture."
  },
  {
    "id": "lecture-4-card-010",
    "chapterId": "lecture-4-notes",
    "question": "Microkernel",
    "answer": "Стабильное ядро + независимые подключаемые плагины."
  },
  {
    "id": "lecture-4-card-011",
    "chapterId": "lecture-4-notes",
    "question": "Core System",
    "answer": "Минимальный функционал, необходимый для работы приложения."
  },
  {
    "id": "lecture-4-card-012",
    "chapterId": "lecture-4-notes",
    "question": "Plug-in Registry",
    "answer": "Каталог, содержащий информацию о доступных плагинах и способах их вызова."
  },
  {
    "id": "lecture-4-card-013",
    "chapterId": "lecture-4-notes",
    "question": "Plug-in Contract",
    "answer": "Соглашение о поведении, входных и выходных данных плагина."
  },
  {
    "id": "lecture-4-card-014",
    "chapterId": "lecture-4-notes",
    "question": "Adapter",
    "answer": "Преобразует несовместимый контракт стороннего плагина в стандартный."
  },
  {
    "id": "lecture-4-card-015",
    "chapterId": "lecture-4-notes",
    "question": "Runtime-based plug-in",
    "answer": "Может добавляться или удаляться во время работы приложения без redeployment ядра."
  },
  {
    "id": "lecture-4-card-016",
    "chapterId": "lecture-4-notes",
    "question": "Compile-based plug-in",
    "answer": "При изменении обычно требуется повторная сборка и развёртывание приложения."
  },
  {
    "id": "lecture-4-card-017",
    "chapterId": "lecture-4-notes",
    "question": "Microkernel partitioning",
    "answer": "Technical или domain partitioning."
  },
  {
    "id": "lecture-4-card-018",
    "chapterId": "lecture-4-notes",
    "question": "Microkernel quantum",
    "answer": "Обычно один: все плагины зависят от ядра."
  },
  {
    "id": "lecture-4-card-019",
    "chapterId": "lecture-4-notes",
    "question": "Coarse-grained",
    "answer": "Крупный сервис, объединяющий несколько связанных бизнес-функций."
  },
  {
    "id": "lecture-4-card-020",
    "chapterId": "lecture-4-notes",
    "question": "Fine-grained",
    "answer": "Мелкий, более узкоспециализированный сервис."
  },
  {
    "id": "lecture-4-card-021",
    "chapterId": "lecture-4-notes",
    "question": "Service-Based Architecture",
    "answer": "Независимо развёртываемые крупные доменные сервисы, часто использующие общую БД."
  },
  {
    "id": "lecture-4-card-022",
    "chapterId": "lecture-4-notes",
    "question": "Typical number of domain services",
    "answer": "4–12 сервисов, в среднем около 7. Не обязательный предел."
  },
  {
    "id": "lecture-4-card-023",
    "chapterId": "lecture-4-notes",
    "question": "API Facade",
    "answer": "Упрощённая точка доступа к бизнес-операциям конкретного сервиса."
  },
  {
    "id": "lecture-4-card-024",
    "chapterId": "lecture-4-notes",
    "question": "API Gateway",
    "answer": "Общая точка входа, маршрутизирующая запросы между сервисами."
  },
  {
    "id": "lecture-4-card-025",
    "chapterId": "lecture-4-notes",
    "question": "ACID",
    "answer": "Atomicity, Consistency, Isolation, Durability."
  },
  {
    "id": "lecture-4-card-026",
    "chapterId": "lecture-4-notes",
    "question": "BASE",
    "answer": "Basically Available, Soft State, Eventual Consistency."
  },
  {
    "id": "lecture-4-card-027",
    "chapterId": "lecture-4-notes",
    "question": "Eventual Consistency",
    "answer": "Данные могут временно различаться, но со временем приходят к согласованному состоянию."
  },
  {
    "id": "lecture-4-card-028",
    "chapterId": "lecture-4-notes",
    "question": "Logical Database Partitioning",
    "answer": "Разделение общей БД на логические домены с отдельными схемами/библиотеками."
  },
  {
    "id": "lecture-4-card-029",
    "chapterId": "lecture-4-notes",
    "question": "Service-Based architecture quanta",
    "answer": "От одного до нескольких. Общая БД или другие зависимости могут связывать сервисы в один quantum."
  },
  {
    "id": "lecture-4-card-030",
    "chapterId": "lecture-4-notes",
    "question": "Pipeline partitioning",
    "answer": "Technical. Типичная реализация — монолит с одним quantum."
  },
  {
    "id": "lecture-4-card-031",
    "chapterId": "lecture-4-notes",
    "question": "Service-Based partitioning",
    "answer": "Domain partitioning — деление по бизнес-областям."
  },
  {
    "id": "lecture-4-card-032",
    "chapterId": "lecture-4-notes",
    "question": "Почему Service-Based менее эластична, чем Microservices?",
    "answer": "При масштабировании приходится копировать крупный доменный сервис, а не только нужную мелкую функцию."
  },
  {
    "id": "lecture-4-card-033",
    "chapterId": "lecture-4-notes",
    "question": "Service-Based vs Microservices",
    "answer": "Service-Based: coarse-grained и часто shared DB. Microservices: более fine-grained и service-owned data."
  },
  {
    "id": "lecture-4-card-034",
    "chapterId": "lecture-4-notes",
    "question": "Какую архитектуру выбрать для extensions?",
    "answer": "Microkernel."
  },
  {
    "id": "lecture-4-card-035",
    "chapterId": "lecture-4-notes",
    "question": "Какую архитектуру выбрать для последовательных преобразований данных?",
    "answer": "Pipeline."
  },
  {
    "id": "lecture-4-card-036",
    "chapterId": "lecture-4-notes",
    "question": "Какую архитектуру выбрать для крупных независимо развёртываемых доменов?",
    "answer": "Service-Based."
  },
  {
    "id": "lecture-5-card-001",
    "chapterId": "lecture-5-notes",
    "question": "Event-Driven Architecture",
    "answer": "Архитектура, в которой относительно независимые компоненты реагируют на события."
  },
  {
    "id": "lecture-5-card-002",
    "chapterId": "lecture-5-notes",
    "question": "Event vs Command",
    "answer": "Event сообщает о факте: OrderCreated. Command требует действия: CreateOrder."
  },
  {
    "id": "lecture-5-card-003",
    "chapterId": "lecture-5-notes",
    "question": "Initiating Event",
    "answer": "Начальное событие, запускающее workflow."
  },
  {
    "id": "lecture-5-card-004",
    "chapterId": "lecture-5-notes",
    "question": "Processing Event",
    "answer": "Событие, которое возникает в процессе обработки. В Broker сообщает о выполненном действии; у Mediator часто выступает командой."
  },
  {
    "id": "lecture-5-card-005",
    "chapterId": "lecture-5-notes",
    "question": "Broker Topology",
    "answer": "Децентрализованное взаимодействие компонентов через message broker, без центрального управления workflow."
  },
  {
    "id": "lecture-5-card-006",
    "chapterId": "lecture-5-notes",
    "question": "Mediator Topology",
    "answer": "Центральный координатор управляет последовательностью бизнес-операций и получает их результаты."
  },
  {
    "id": "lecture-5-card-007",
    "chapterId": "lecture-5-notes",
    "question": "Orchestration",
    "answer": "Координация через центральный управляющий компонент. Оркестр с дирижёром."
  },
  {
    "id": "lecture-5-card-008",
    "chapterId": "lecture-5-notes",
    "question": "Choreography",
    "answer": "Координация самостоятельных компонентов без центрального управляющего."
  },
  {
    "id": "lecture-5-card-009",
    "chapterId": "lecture-5-notes",
    "question": "Broker или Mediator для workflow control?",
    "answer": "Mediator."
  },
  {
    "id": "lecture-5-card-010",
    "chapterId": "lecture-5-notes",
    "question": "Broker или Mediator для высокой scalability и extensibility?",
    "answer": "Broker."
  },
  {
    "id": "lecture-5-card-011",
    "chapterId": "lecture-5-notes",
    "question": "Queue",
    "answer": "Каждая задача доставляется одному из конкурирующих потребителей за попытку передачи."
  },
  {
    "id": "lecture-5-card-012",
    "chapterId": "lecture-5-notes",
    "question": "Topic",
    "answer": "Одно событие может доставляться нескольким независимым подпискам."
  },
  {
    "id": "lecture-5-card-013",
    "chapterId": "lecture-5-notes",
    "question": "Competing Consumers",
    "answer": "Несколько обработчиков, распределяющих задачи из одной очереди."
  },
  {
    "id": "lecture-5-card-014",
    "chapterId": "lecture-5-notes",
    "question": "Synchronous",
    "answer": "Отправитель ждёт завершения или ответа, прежде чем продолжить."
  },
  {
    "id": "lecture-5-card-015",
    "chapterId": "lecture-5-notes",
    "question": "Asynchronous",
    "answer": "Отправитель может продолжить работу, не ожидая завершения обработки."
  },
  {
    "id": "lecture-5-card-016",
    "chapterId": "lecture-5-notes",
    "question": "Responsiveness vs Performance",
    "answer": "Responsiveness — скорость реакции. Performance — эффективность выполнения работы."
  },
  {
    "id": "lecture-5-card-017",
    "chapterId": "lecture-5-notes",
    "question": "Accepted vs Completed",
    "answer": "Подтверждение приёма запроса не гарантирует успешное завершение операции."
  },
  {
    "id": "lecture-5-card-018",
    "chapterId": "lecture-5-notes",
    "question": "Backlog",
    "answer": "Накопившиеся необработанные задачи."
  },
  {
    "id": "lecture-5-card-019",
    "chapterId": "lecture-5-notes",
    "question": "Backpressure",
    "answer": "Ограничение или замедление входящей нагрузки при перегрузке получателя."
  },
  {
    "id": "lecture-5-card-020",
    "chapterId": "lecture-5-notes",
    "question": "Producer = 80/s, Consumer = 10/s",
    "answer": "Очередь растёт на 70 сообщений в секунду при постоянной нагрузке."
  },
  {
    "id": "lecture-5-card-021",
    "chapterId": "lecture-5-notes",
    "question": "Durable Queue",
    "answer": "Очередь с устойчивым хранением сообщений при соответствующей конфигурации."
  },
  {
    "id": "lecture-5-card-022",
    "chapterId": "lecture-5-notes",
    "question": "Publisher Confirmation",
    "answer": "Подтверждение брокером приёма/сохранения сообщения."
  },
  {
    "id": "lecture-5-card-023",
    "chapterId": "lecture-5-notes",
    "question": "Client Acknowledge",
    "answer": "Consumer явно подтверждает успешную обработку сообщения."
  },
  {
    "id": "lecture-5-card-024",
    "chapterId": "lecture-5-notes",
    "question": "Когда отправляется ACK?",
    "answer": "После успешного выполнения требуемой обработки и фиксации данных."
  },
  {
    "id": "lecture-5-card-025",
    "chapterId": "lecture-5-notes",
    "question": "Consumer упал после Commit, но до ACK",
    "answer": "Сообщение может быть доставлено повторно."
  },
  {
    "id": "lecture-5-card-026",
    "chapterId": "lecture-5-notes",
    "question": "Idempotency",
    "answer": "Повторное выполнение одной операции не создаёт дополнительного эффекта."
  },
  {
    "id": "lecture-5-card-027",
    "chapterId": "lecture-5-notes",
    "question": "Deduplication",
    "answer": "Обнаружение повторно доставленных событий по уникальному Event ID."
  },
  {
    "id": "lecture-5-card-028",
    "chapterId": "lecture-5-notes",
    "question": "At-most-once",
    "answer": "Сообщение доставляется не более одного раза, возможна потеря."
  },
  {
    "id": "lecture-5-card-029",
    "chapterId": "lecture-5-notes",
    "question": "At-least-once",
    "answer": "При выполнении условий надёжной доставки сообщение приходит минимум один раз, возможны дубликаты."
  },
  {
    "id": "lecture-5-card-030",
    "chapterId": "lecture-5-notes",
    "question": "Exactly-once effect",
    "answer": "Бизнес-эффект возникает ровно один раз. Не гарантируется одним только фактом использования брокера."
  },
  {
    "id": "lecture-5-card-031",
    "chapterId": "lecture-5-notes",
    "question": "Transactional Outbox",
    "answer": "Бизнес-изменение и запись будущего события атомарно сохраняются в одной БД."
  },
  {
    "id": "lecture-5-card-032",
    "chapterId": "lecture-5-notes",
    "question": "Workflow Event Pattern",
    "answer": "Проблемное сообщение передаётся отдельному обработчику ошибок, а основной процесс продолжает работу."
  },
  {
    "id": "lecture-5-card-033",
    "chapterId": "lecture-5-notes",
    "question": "Dead Letter Queue",
    "answer": "Очередь для сообщений, которые не удалось успешно обработать."
  },
  {
    "id": "lecture-5-card-034",
    "chapterId": "lecture-5-notes",
    "question": "Message Ordering",
    "answer": "Контроль последовательности обработки связанных сообщений."
  },
  {
    "id": "lecture-5-card-035",
    "chapterId": "lecture-5-notes",
    "question": "Request-Reply",
    "answer": "Взаимодействие через запрос и ответ, обычно с двумя очередями."
  },
  {
    "id": "lecture-5-card-036",
    "chapterId": "lecture-5-notes",
    "question": "Correlation ID",
    "answer": "Идентификатор, связывающий ответ с соответствующим запросом."
  },
  {
    "id": "lecture-5-card-037",
    "chapterId": "lecture-5-notes",
    "question": "Temporary Reply Queue",
    "answer": "Временная отдельная очередь для ответа на конкретный запрос."
  },
  {
    "id": "lecture-5-card-038",
    "chapterId": "lecture-5-notes",
    "question": "Pseudo-synchronous",
    "answer": "Асинхронная доставка сообщений, но отправитель ожидает ответ для продолжения."
  },
  {
    "id": "lecture-5-card-039",
    "chapterId": "lecture-5-notes",
    "question": "EDA partitioning type",
    "answer": "Technical partitioning по классификации Richards & Ford."
  },
  {
    "id": "lecture-5-card-040",
    "chapterId": "lecture-5-notes",
    "question": "EDA architecture quanta",
    "answer": "От одного до нескольких, в зависимости от сильных зависимостей компонентов."
  },
  {
    "id": "lecture-5-card-041",
    "chapterId": "lecture-5-notes",
    "question": "Сильные стороны EDA",
    "answer": "Performance, Scalability, Fault Tolerance, Evolutionary."
  },
  {
    "id": "lecture-5-card-042",
    "chapterId": "lecture-5-notes",
    "question": "Слабые стороны EDA",
    "answer": "Simplicity, Testability, сложность отладки, согласованности данных и обработки ошибок."
  },
  {
    "id": "lecture-6-card-001",
    "chapterId": "lecture-6-notes",
    "question": "Space-Based Architecture",
    "answer": "Архитектура для экстремального масштабирования: in-memory data grids и асинхронное сохранение данных в БД."
  },
  {
    "id": "lecture-6-card-002",
    "chapterId": "lecture-6-notes",
    "question": "Tuple Space",
    "answer": "Логическое пространство общих данных для взаимодействующих процессов. Источник названия Space-Based."
  },
  {
    "id": "lecture-6-card-003",
    "chapterId": "lecture-6-notes",
    "question": "Bottleneck",
    "answer": "Узкое место, ограничивающее производительность всей системы."
  },
  {
    "id": "lecture-6-card-004",
    "chapterId": "lecture-6-notes",
    "question": "Processing Unit",
    "answer": "Экземпляр приложения с бизнес-логикой, in-memory cache и механизмом репликации."
  },
  {
    "id": "lecture-6-card-005",
    "chapterId": "lecture-6-notes",
    "question": "Messaging Grid",
    "answer": "Распределяет входящие запросы между доступными Processing Units."
  },
  {
    "id": "lecture-6-card-006",
    "chapterId": "lecture-6-notes",
    "question": "Data Grid",
    "answer": "Управляет кэшированными данными и их синхронизацией."
  },
  {
    "id": "lecture-6-card-007",
    "chapterId": "lecture-6-notes",
    "question": "Processing Grid",
    "answer": "Координирует операции между несколькими Processing Units. Необязательный компонент."
  },
  {
    "id": "lecture-6-card-008",
    "chapterId": "lecture-6-notes",
    "question": "Deployment Manager",
    "answer": "Динамически запускает и отключает экземпляры в зависимости от нагрузки."
  },
  {
    "id": "lecture-6-card-009",
    "chapterId": "lecture-6-notes",
    "question": "Data Pump",
    "answer": "Асинхронно передаёт обновления данных к Data Writer."
  },
  {
    "id": "lecture-6-card-010",
    "chapterId": "lecture-6-notes",
    "question": "Data Writer",
    "answer": "Получает обновления и записывает их в базу данных."
  },
  {
    "id": "lecture-6-card-011",
    "chapterId": "lecture-6-notes",
    "question": "Data Reader",
    "answer": "Читает данные из БД и возвращает их через reverse data pump."
  },
  {
    "id": "lecture-6-card-012",
    "chapterId": "lecture-6-notes",
    "question": "Когда нужен Data Reader?",
    "answer": "Потеря всех экземпляров cache, полный redeployment или получение архивных данных."
  },
  {
    "id": "lecture-6-card-013",
    "chapterId": "lecture-6-notes",
    "question": "Replicated Cache",
    "answer": "Каждый Processing Unit содержит локальную копию данных, которая синхронизируется с другими."
  },
  {
    "id": "lecture-6-card-014",
    "chapterId": "lecture-6-notes",
    "question": "Distributed Cache",
    "answer": "В модели курса — внешнее общее хранилище кэшированных данных."
  },
  {
    "id": "lecture-6-card-015",
    "chapterId": "lecture-6-notes",
    "question": "Near-cache",
    "answer": "Гибрид: небольшие локальные front caches + общий full backing cache."
  },
  {
    "id": "lecture-6-card-016",
    "chapterId": "lecture-6-notes",
    "question": "Data Collision",
    "answer": "Конфликт одновременных обновлений одной записи в разных реплицированных копиях."
  },
  {
    "id": "lecture-6-card-017",
    "chapterId": "lecture-6-notes",
    "question": "Replication Latency",
    "answer": "Задержка распространения изменений между копиями данных."
  },
  {
    "id": "lecture-6-card-018",
    "chapterId": "lecture-6-notes",
    "question": "Collision Rate formula",
    "answer": "N × UR² / S × RL."
  },
  {
    "id": "lecture-6-card-019",
    "chapterId": "lecture-6-notes",
    "question": "Если Update Rate увеличивается в 2 раза",
    "answer": "При прочих равных расчётное количество коллизий увеличивается в 4 раза."
  },
  {
    "id": "lecture-6-card-020",
    "chapterId": "lecture-6-notes",
    "question": "Если Cache Size увеличивается",
    "answer": "При прочих равных оценочный collision rate уменьшается."
  },
  {
    "id": "lecture-6-card-021",
    "chapterId": "lecture-6-notes",
    "question": "SBA — Strengths",
    "answer": "Scalability, Elasticity, Performance."
  },
  {
    "id": "lecture-6-card-022",
    "chapterId": "lecture-6-notes",
    "question": "SBA — Weaknesses",
    "answer": "Simplicity, Testability, сложность согласованности и стоимость."
  },
  {
    "id": "lecture-6-card-023",
    "chapterId": "lecture-6-notes",
    "question": "SOA — главная философия",
    "answer": "Enterprise-level Reuse — повторное использование сервисов всей организацией."
  },
  {
    "id": "lecture-6-card-024",
    "chapterId": "lecture-6-notes",
    "question": "Business Services",
    "answer": "Описывают крупные бизнес-операции и их контракты, обычно без собственной реализации."
  },
  {
    "id": "lecture-6-card-025",
    "chapterId": "lecture-6-notes",
    "question": "Enterprise Services",
    "answer": "Мелкие повторно используемые реализации бизнес-функций."
  },
  {
    "id": "lecture-6-card-026",
    "chapterId": "lecture-6-notes",
    "question": "Application Services",
    "answer": "Уникальный функционал для конкретного приложения."
  },
  {
    "id": "lecture-6-card-027",
    "chapterId": "lecture-6-notes",
    "question": "Infrastructure Services",
    "answer": "Мониторинг, logging, authentication, authorization."
  },
  {
    "id": "lecture-6-card-028",
    "chapterId": "lecture-6-notes",
    "question": "Orchestration Engine",
    "answer": "Центральный координатор бизнес-процессов, взаимодействий и интеграции сервисов."
  },
  {
    "id": "lecture-6-card-029",
    "chapterId": "lecture-6-notes",
    "question": "ESB",
    "answer": "Enterprise Service Bus — корпоративная сервисная шина."
  },
  {
    "id": "lecture-6-card-030",
    "chapterId": "lecture-6-notes",
    "question": "Canonical Data Model",
    "answer": "Общая стандартизированная модель данных для разных частей организации."
  },
  {
    "id": "lecture-6-card-031",
    "chapterId": "lecture-6-notes",
    "question": "Почему reuse может быть проблемой?",
    "answer": "Общий компонент создаёт связанность. Его изменение влияет на множество потребителей."
  },
  {
    "id": "lecture-6-card-032",
    "chapterId": "lecture-6-notes",
    "question": "Classical SOA — Partitioning / Quantum",
    "answer": "Technical partitioning, 1 quantum."
  },
  {
    "id": "lecture-6-card-033",
    "chapterId": "lecture-6-notes",
    "question": "Bounded Context",
    "answer": "Граница бизнес-домена, внутри которой данные и термины имеют определённое значение."
  },
  {
    "id": "lecture-6-card-034",
    "chapterId": "lecture-6-notes",
    "question": "Microservices — философия",
    "answer": "Высокая независимость, domain partitioning, bounded contexts и data ownership."
  },
  {
    "id": "lecture-6-card-035",
    "chapterId": "lecture-6-notes",
    "question": "Database per service",
    "answer": "Каждый сервис управляет своими данными; другим сервисам не следует обращаться к ним напрямую."
  },
  {
    "id": "lecture-6-card-036",
    "chapterId": "lecture-6-notes",
    "question": "Granularity",
    "answer": "Степень детализации и размер ответственности сервиса."
  },
  {
    "id": "lecture-6-card-037",
    "chapterId": "lecture-6-notes",
    "question": "Sidecar",
    "answer": "Компонент рядом с микросервисом для инфраструктурных функций."
  },
  {
    "id": "lecture-6-card-038",
    "chapterId": "lecture-6-notes",
    "question": "Service Mesh",
    "answer": "Общая инфраструктура управления коммуникациями и операционными аспектами сервисов."
  },
  {
    "id": "lecture-6-card-039",
    "chapterId": "lecture-6-notes",
    "question": "Service Discovery",
    "answer": "Механизм динамического поиска доступных экземпляров сервисов."
  },
  {
    "id": "lecture-6-card-040",
    "chapterId": "lecture-6-notes",
    "question": "Partial Failure",
    "answer": "Одна часть распределённой системы работает, другая недоступна."
  },
  {
    "id": "lecture-6-card-041",
    "chapterId": "lecture-6-notes",
    "question": "Saga",
    "answer": "Последовательность локальных транзакций с возможными компенсирующими операциями."
  },
  {
    "id": "lecture-6-card-042",
    "chapterId": "lecture-6-notes",
    "question": "Compensating Transaction",
    "answer": "Новая операция, логически компенсирующая эффект уже завершённой операции."
  },
  {
    "id": "lecture-6-card-043",
    "chapterId": "lecture-6-notes",
    "question": "Circuit Breaker",
    "answer": "Временно блокирует вызовы неисправного сервиса."
  },
  {
    "id": "lecture-6-card-044",
    "chapterId": "lecture-6-notes",
    "question": "Circuit Breaker — 3 states",
    "answer": "Closed (вызовы разрешены), Open (вызовы блокируются), Half-Open (пробные вызовы)."
  },
  {
    "id": "lecture-6-card-045",
    "chapterId": "lecture-6-notes",
    "question": "Cascading Failure",
    "answer": "Сбой одного компонента распространяется на другие."
  },
  {
    "id": "lecture-6-card-046",
    "chapterId": "lecture-6-notes",
    "question": "Failover",
    "answer": "Переключение на здоровый резервный компонент."
  },
  {
    "id": "lecture-6-card-047",
    "chapterId": "lecture-6-notes",
    "question": "RTO",
    "answer": "Recovery Time Objective — целевое время восстановления."
  },
  {
    "id": "lecture-6-card-048",
    "chapterId": "lecture-6-notes",
    "question": "RPO",
    "answer": "Recovery Point Objective — целевой допустимый объём потери данных через интервал времени."
  },
  {
    "id": "lecture-6-card-049",
    "chapterId": "lecture-6-notes",
    "question": "Failure Domain",
    "answer": "Группа компонентов, которые могут одновременно пострадать от общей причины сбоя."
  }
];
