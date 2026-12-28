// Lecture 9. Original examples, diagrams, flashcards and multi-select practice.
export const bookLectures = [
  {
    "id": "aa-lecture-9",
    "number": 9,
    "title": "Book Supplement",
    "color": "warning",
    "description": "12 дополнений по четырём книгам. От ловушек в асимптотике до гарантии для metric TSP.",
    "chapters": [
      {
        "id": "aa-lecture-9-notes",
        "title": "Конспект Lecture 9",
        "summary": "Разборы, связанные с F25, V0 и мидтермом. Ссылки на разделы четырёх учебников.",
        "duration": "12–15 минут",
        "content": "**Если у тебя 7 минут**, пройди темы 1–6 и проверь себя по карточкам 1, 3, 5, 7, 9 и 11. За 12–15 минут можно прочитать все 12 тем. Тест с длинными вариантами потребует ещё около 15 минут.\n\n**Как читать пометки.** F25 означает прошлогодний файнал, V0 — нулевой вариант, M26 — мидтерм. Номер указывает на близкую тему. Все примеры и тренировочные вопросы здесь новые. В варианте ответа проверяй и вывод, и причину, которой его объясняют.\n\n## 1. Когда можно отбросить тройку?\n\nПусть алгоритм делает **3n² + n** операций. Встретила знак **∼**? Подели левую часть на правую. Если результат стремится к единице, запись верна.\n\n- Делим на n² и получаем 3 + 1/n → 3. Поэтому **Θ(n²)** верно, а **∼ n²** ложно.\n- Делим на 3n² и получаем 1 + 1/(3n) → 1. Поэтому верно **∼ 3n²**.\n- Для **little-o** доля должна стремиться к нулю. Например, n/n² → 0, так что n = o(n²).\n\n**Ловушка.** n² = O(n²) верно. Запись n² = o(n²) ложна, ведь доля равна 1 при любом положительном n.\n\n*Sedgewick и Flajolet, §4.1, с. 153–155 · Л1 · V0 №1, F25 №9 и 38, M26 №10*\n\n## 2. Quicksort. Что именно случайно?\n\nВозьми 100 разных чисел. Отсортированный массив — один из возможных порядков.\n\n1. **Average over inputs.** Зафиксировали правило «первый элемент» и усредняем по перестановкам. На отсортированном массиве первый элемент каждый раз минимальный. Получатся части 0 и 99, потом 0 и 98.\n2. **Expected over random choices.** Зафиксировали отсортированный массив и случайно выбираем опорный элемент на каждом шаге. Для любого фиксированного входа ожидаемое время составляет Θ(n log n). Отдельный запуск всё ещё может занять Θ(n²).\n3. **Median of three.** Из значений 1, 2, 100 выберем 2. Она лучше минимума, но оставит 1 и 98 элементов.\n\n**Ловушка.** Слова «для любого входа» совместимы с expected time. Слова «для любого исхода случайного выбора» уже требуют гарантии для каждого запуска.\n\n*Sedgewick и Flajolet, §§1.4–1.5, 1.8 · Agarwal, §7.4, с. 99–101 · Л3 и Л5 · F25 №3, 22, 28, 37, M26 №5*\n\n## 3. Почему Radix Sort может обойти n log n?\n\nНужно отсортировать **пять разных** ключей. Известны только результаты попарных сравнений.\n\n1. Есть 5! = 120 возможных порядков. Каждому нужен свой конечный исход в **decision tree**.\n2. Сравнение даёт два исхода. За шесть сравнений можно различить максимум 2⁶ = 64 порядка. За семь возможны до 128 исходов.\n3. Значит, хотя бы на одном входе потребуется **минимум семь** сравнений. Вообще высота дерева h удовлетворяет 2ʰ ≥ n!, отсюда нижняя граница Ω(n log n).\n\n**Ловушка.** Подсчёт листьев сам по себе не даёт алгоритма на семь сравнений. Radix Sort читает разряды ключа и распределяет записи по корзинам. К нему это доказательство неприменимо. При сортировке результатов забегов важны и число разрядов d, и основание b. Типичная оценка для LSD с Counting Sort равна Θ(d(n + b)).\n\n*Sen и соавт., §3.6 · Agarwal, гл. 8 · Л2 и Л3 · V0 №7, M26 №4 и 14*\n\n## 4. Два способа выбрать опорный элемент в Quickselect\n\nИщем элемент **одного ранга**, например четвёртый по возрастанию среди разных ключей. После разбиения в нужной части продолжаем поиск. Если слева два ключа, опорный стоит третьим. Значит, справа теперь нужен **первый**.\n\n**Randomized Quickselect** выбирает опору случайно. Ожидаемое время Θ(n), худший случай Θ(n²). У **median of medians** есть способ ограничить размер оставшейся части.\n\n1. Разбей ключи на пятёрки. Пусть после сортировки внутри групп вышло [1, 2, 3, 4, 5], [6, 7, 12, 13, 14], [8, 9, 10, 11, 15].\n2. Медианы равны 3, 12, 10. Их медиана равна 10. Настоящая медиана всех 15 ключей равна 8.\n3. Используй 10 как опорное значение. Примерно половина медиан не больше опоры. В каждой такой пятёрке минимум три числа не больше опоры. Это около 3/10 всего массива. С другой стороны действует та же логика. Для поиска остаётся максимум 70% элементов плюс небольшая константа.\n\n**Как прочитать оценку T(n) ≤ T(⌈n/5⌉) + T(7n/10 + O(1)) + O(n)?** Сначала ищем опору среди медиан, потом нужный ранг в оставшейся части. Последнее слагаемое учитывает обработку пятёрок и разбиение. Доли дают 0,2 + 0,7 = 0,9. Суммарная работа убывает по уровням, поэтому даже худший случай линейный.\n\n*Sen и соавт., §3.2.2 · Agarwal, §§9.3–9.4 · Л2 · V0 №4*\n\n## 5. External sort. Что изменит один дополнительный буфер?\n\nНа диске 17 отсортированных серий (**runs**). Используем обычное сбалансированное слияние. Для каждого входа нужен один буфер, для выхода тоже один. Каждый проход читает и заново записывает весь файл.\n\n| Буферы | Сколько серий сливаем за раз | Осталось серий | Проходы |\n| --- | --- | --- | --- |\n| 5 | 4 | 17 → 5 → 2 → 1 | 3 |\n| 6 | 5 | 17 → 4 → 1 | 2 |\n\nПосле каждого шага делим число серий на число входов и округляем вверх. Если весь файл занимает 100 блоков, один сэкономленный проход убирает **100 чтений и 100 записей**. Создание начальных серий сюда не входит.\n\n**Ловушка.** При 16 сериях хватило бы двух проходов в обоих случаях. Больше памяти иногда ничего не меняет. У polyphase входы и выход меняются по мере опустошения файлов, поэтому такую таблицу нельзя переносить на каждую фазу.\n\n*McConnell, §4.8 и §4.8.3, с. 121–126 · Л3 · F25 №13 и 20, M26 №18*\n\n## 6. DFS. Одна прогулка, две компоненты\n\nВ **strongly connected component** из каждой вершины можно добраться до любой другой и вернуться. Включаем в группу всех, кто подходит.\n\n~~~svg\n<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"560\" viewBox=\"0 0 560 126\" role=\"img\" aria-label=\"Группы A и B, C и D связаны только в одном направлении\"><rect width=\"560\" height=\"126\" rx=\"15\" fill=\"#f1f4fb\"/><rect x=\"24\" y=\"14\" width=\"197\" height=\"62\" rx=\"10\" fill=\"#ccebe2\"/><rect x=\"339\" y=\"14\" width=\"197\" height=\"62\" rx=\"10\" fill=\"#e0dcff\"/><text x=\"122\" y=\"54\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"26\" text-anchor=\"middle\" fill=\"#1a3152\">A  ↔  B</text><text x=\"437\" y=\"54\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"26\" text-anchor=\"middle\" fill=\"#1a3152\">C  ↔  D</text><path d=\"M226 45 H332 M319 35 L332 45 L319 55\" stroke=\"#425582\" fill=\"none\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"122\" y=\"104\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"18\" text-anchor=\"middle\" fill=\"#1a3152\">SCC 1</text><text x=\"438\" y=\"104\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"18\" text-anchor=\"middle\" fill=\"#1a3152\">SCC 2</text><text x=\"280\" y=\"27\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"15\" text-anchor=\"middle\" fill=\"#1a3152\">B → C</text></svg>\n~~~\n\n1. Начни DFS с A. Обход увидит A, B, C, D. Получилось одно дерево DFS.\n2. Попробуй из D вернуться в A. Не выйдет. Получились две компоненты сильной связности.\n3. Сожми каждую группу в вершину. Останется одно ребро из первой группы во вторую. Такой граф всегда **DAG**. Цикл между группами означал бы, что их можно объединить.\n\n**Ловушка.** Топологически упорядочить можно группы. В исходном графе есть циклы, поэтому порядка для всех четырёх вершин нет.\n\n*Sen и соавт., §10.2.1 · Л6 и Л7 · F25 №11, 15, 18 и 24, V0 №17–18*\n\n## 7. Минимум и максимум за один проход по парам\n\nДля восьми чисел два отдельных поиска потребуют 7 + 7 = 14 сравнений. Можно уложиться в **10**.\n\n1. Сравни внутри каждой пары (8, 3), (5, 9), (2, 7), (1, 4). Потратили четыре сравнения.\n2. Ищи минимум среди меньших чисел [3, 5, 2, 1]. Ещё три сравнения дают 1.\n3. Ищи максимум среди больших [8, 9, 7, 4]. Ещё три сравнения дают 9.\n\nДля чётного n получаем **n/2 + 2(n/2 − 1) = 3n/2 − 2**. При нечётном n оставшийся без пары элемент сразу становится кандидатом в обе группы. Для семи чисел это 3 + 3 + 3 = 9 сравнений.\n\n*Agarwal, §9.3, с. 112 · Л2 · дополнительная задача на число сравнений*\n\n## 8. Convex hull. Когда важно число точек на границе?\n\nПредставь 1000 точек на листе. Натяни вокруг них резинку. Пусть она повернула всего в четырёх местах. Тогда вход **n = 1000**, а число вершин оболочки **h = 4**.\n\n- **Jarvis March** начинает с крайней точки. Для следующей вершины просматривает остальные точки. Четыре вершины означают примерно четыре полных просмотра. Время O(nh).\n- **Graham Scan** сначала сортирует точки по углу, затем убирает из стека повороты в неверную сторону. Время O(n log n) при обычной сортировке сравнениями.\n\n**Output-sensitive** означает, что оценка зависит ещё и от размера результата. Если все точки оказались вершинами выпуклого многоугольника, Jarvis потратит Θ(n²). Если в условии прямо сказано brute force с проверкой всех пар против всех остальных точек, помни исходную оценку O(n³).\n\n*Sen и соавт., §§7.4.1–7.4.2 · Л6 · V0 №13 посвящён brute force*\n\n## 9. Floyd–Warshall. Можно ли сэкономить через B?\n\nНужны расстояния **между всеми парами**. В таблице строка задаёт старт, столбец — финиш. В начале поставь нули на диагонали, веса прямых рёбер в нужных ячейках и ∞, где пути пока нет.\n\n~~~svg\n<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"560\" viewBox=\"0 0 560 164\" role=\"img\" aria-label=\"Прямой путь A–C стоит 8, через B стоит 2 плюс 3\"><rect width=\"560\" height=\"164\" rx=\"15\" fill=\"#f1f4fb\"/><path d=\"M88 113 L250 44 M232 43 L250 44 L239 57 M310 44 L472 113 M460 99 L472 113 L455 115\" stroke=\"#087664\" fill=\"none\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M90 124 H470 M457 115 L470 124 L457 133\" stroke=\"#425582\" fill=\"none\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"60\" cy=\"124\" r=\"24\" fill=\"#20365e\"/><text x=\"60\" y=\"131\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"21\" text-anchor=\"middle\" fill=\"white\">A</text><circle cx=\"280\" cy=\"34\" r=\"24\" fill=\"#20365e\"/><text x=\"280\" y=\"41\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"21\" text-anchor=\"middle\" fill=\"white\">B</text><circle cx=\"500\" cy=\"124\" r=\"24\" fill=\"#20365e\"/><text x=\"500\" y=\"131\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"21\" text-anchor=\"middle\" fill=\"white\">C</text><text x=\"150\" y=\"65\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"21\" text-anchor=\"middle\" fill=\"#1a3152\">2</text><text x=\"410\" y=\"65\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"21\" text-anchor=\"middle\" fill=\"#1a3152\">3</text><text x=\"280\" y=\"150\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"21\" text-anchor=\"middle\" fill=\"#1a3152\">8</text><text x=\"280\" y=\"101\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"22\" text-anchor=\"middle\" fill=\"#087664\">2 + 3 = 5</text></svg>\n~~~\n\nРазрешаем B как промежуточную вершину. Для A → C сравниваем 8 и 2 + 3. Вписываем **5**. Точно так же проверяем каждую пару для каждой новой промежуточной вершины k.\n\n**D[i,j] ← min(D[i,j], D[i,k] + D[k,j])**. В стандартной реализации k — внешний цикл. Три цикла дают Θ(V³) времени, одна таблица занимает Θ(V²) памяти.\n\n**Ловушка.** Отрицательное ребро допустимо. Если после вычисления D[v,v] < 0, обнаружен отрицательный цикл. Для маршрутов, которые могут пройти через этот цикл, конечного минимума нет.\n\n*McConnell, §11.5.3, с. 391–392 · Sen и соавт., §10.3.3 · Л8 · M26 №12 о Дейкстре*\n\n## 10. Parallel maximum. Сколько работы сделали за три раунда?\n\nВосемь чисел соревнуются за максимум. За раунд каждый процессор может сравнить одну пару. Победители идут дальше.\n\n| Раунд | Кандидатов до раунда | Сравнений | Осталось |\n| --- | --- | --- | --- |\n| 1 | 8 | 4 | 4 |\n| 2 | 4 | 2 | 2 |\n| 3 | 2 | 1 | 1 |\n\n**Work = 7** выполненных сравнений. **Span = 3** последовательных раунда при достаточном числе процессоров. Если все четыре процессора зарезервированы на три раунда, получаем **12 процессорных тактов** для операций. Из них пять тактов процессоры простаивают.\n\nС двумя процессорами на первый раунд уйдут два шага, дальше ещё по одному. Получится четыре шага. При отсутствии накладных расходов ускорение относительно семи последовательных сравнений равно 7/4 = 1,75.\n\n*McConnell, §9.3.3, с. 277–278 · Sen и соавт., §14.1.1 · Л8 · M26 №13 и 20*\n\n## 11. Greedy. Когда самая короткая встреча мешает?\n\nВ одной аудитории нужно провести как можно **больше встреч**. Можно начинать ровно в момент окончания предыдущей.\n\n~~~svg\n<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"560\" viewBox=\"0 0 560 166\" role=\"img\" aria-label=\"Две совместимые встречи A и B против одной короткой C\"><rect width=\"560\" height=\"166\" rx=\"15\" fill=\"#f1f4fb\"/><text x=\"70\" y=\"28\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"16\" text-anchor=\"middle\" fill=\"#1a3152\">0</text><line x1=\"70\" y1=\"38\" x2=\"70\" y2=\"148\" stroke=\"#c8d1e1\"/><text x=\"140\" y=\"28\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"16\" text-anchor=\"middle\" fill=\"#1a3152\">1</text><line x1=\"140\" y1=\"38\" x2=\"140\" y2=\"148\" stroke=\"#c8d1e1\"/><text x=\"210\" y=\"28\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"16\" text-anchor=\"middle\" fill=\"#1a3152\">2</text><line x1=\"210\" y1=\"38\" x2=\"210\" y2=\"148\" stroke=\"#c8d1e1\"/><text x=\"280\" y=\"28\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"16\" text-anchor=\"middle\" fill=\"#1a3152\">3</text><line x1=\"280\" y1=\"38\" x2=\"280\" y2=\"148\" stroke=\"#c8d1e1\"/><text x=\"350\" y=\"28\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"16\" text-anchor=\"middle\" fill=\"#1a3152\">4</text><line x1=\"350\" y1=\"38\" x2=\"350\" y2=\"148\" stroke=\"#c8d1e1\"/><text x=\"420\" y=\"28\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"16\" text-anchor=\"middle\" fill=\"#1a3152\">5</text><line x1=\"420\" y1=\"38\" x2=\"420\" y2=\"148\" stroke=\"#c8d1e1\"/><text x=\"490\" y=\"28\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"16\" text-anchor=\"middle\" fill=\"#1a3152\">6</text><line x1=\"490\" y1=\"38\" x2=\"490\" y2=\"148\" stroke=\"#c8d1e1\"/><rect x=\"70\" y=\"46\" width=\"209\" height=\"41\" rx=\"10\" fill=\"#167563\"/><rect x=\"281\" y=\"46\" width=\"209\" height=\"41\" rx=\"10\" fill=\"#167563\"/><rect x=\"210\" y=\"100\" width=\"140\" height=\"41\" rx=\"10\" fill=\"#805237\"/><text x=\"175\" y=\"73\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"19\" text-anchor=\"middle\" fill=\"white\">A · 0–3</text><text x=\"385\" y=\"73\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"19\" text-anchor=\"middle\" fill=\"white\">B · 3–6</text><text x=\"280\" y=\"127\" font-family=\"Arial, sans-serif\" font-weight=\"600\" font-size=\"19\" text-anchor=\"middle\" fill=\"white\">C · 2–4</text></svg>\n~~~\n\n1. Самая короткая C пересекается и с A, и с B. Взяв её, получим одну встречу.\n2. Раньше всех заканчивается A. После неё помещается B. Получились две встречи.\n3. Почему правило работает? Замени первую встречу оптимального расписания на ту, что заканчивается раньше всех. Все последующие встречи по-прежнему помещаются. Повторяй для оставшихся.\n\n**Ловушка.** Если за A и B платят по 3, а за C платят 10, максимальную выручку даёт C. Для **weighted interval scheduling** обычно применяют динамическое программирование.\n\n*Agarwal, §22.2, с. 271–273 · Л8 · M26 №6 и 15 проверяют границы жадного выбора на другой задаче*\n\n## 12. Metric TSP. Откуда берётся двойка?\n\nНужно посетить каждый город ровно один раз и вернуться. Пусть граф полный, расстояния неотрицательны и симметричны, а прямая дорога не длиннее пути через другой город. Это **triangle inequality**.\n\n1. Мысленно убери одно ребро из оптимального тура. Останется дерево. Минимальное остовное дерево MST стоит не дороже него. Значит, **MST ≤ OPT**.\n2. Удвой рёбра MST. Теперь можно обойти каждую копию ребра ровно один раз и вернуться в начало, ведь степень каждой вершины стала чётной. Цена обхода равна **2 × MST**.\n3. Пропускай повторные посещения городов, сохраняя возврат в начало. По неравенству треугольника цена не вырастет.\n\nЕсли MST стоит 14, а оптимальный тур 20, построенный тур стоит **от 20 до 28**. Общая гарантия 2 × OPT дала бы более слабую верхнюю границу 40.\n\n**Ловушка.** 2-approximation означает «не дороже двух оптимумов». Реальный тур может оказаться и оптимальным. Без неравенства треугольника прямой переезд при пропуске города может оказаться дороже объезда.\n\n*Sen и соавт., §12.6.3 · Л6 и Л8 · V0 №14, M26 №1 и 8 охватывают TSP и приближения по отдельности*\n\n## Что дала сверка четырёх книг\n\nВ списке литературы силлабуса на с. 2 прямо указаны Agarwal и Sedgewick. У McConnell особенно близок порядок глав по темам курса, включая matching, графы и параллельные алгоритмы. Совпадение тем не устанавливает авторство экзаменационных вопросов.\n\n| Книга | Что уже есть в Л1–8 | Что добавлено здесь |\n| --- | --- | --- |\n| McConnell · Analysis of Algorithms | Внешняя сортировка, графы, параллелизм | Расчёт буферов, матрица расстояний, турнир. №5, 9, 10 |\n| Sedgewick и Flajolet · An Introduction to the Analysis of Algorithms | Порядки роста, средний случай Quicksort | Знаки ∼ и o, выбор того, что усредняем. №1–2 |\n| Agarwal · Algorithms Design and Analysis | Выбор ранга, сортировки, greedy и DP | Экономия сравнений и контрпример для жадного выбора. №2–4, 7, 11 |\n| Sen и соавт. · Design and Analysis of Algorithms | Обходы, геометрия, MST, TSP | Дерево сравнений, гарантии, SCC, алгоритмы оболочки. №3–4, 6, 8–10, 12 |\n\n**Что оставить на потом.** При жёстком лимите времени я бы пропустила производящие функции из Sedgewick и Flajolet и подробные доказательства сложных геометрических алгоритмов. В трёх просмотренных вариантах у них нет прямых аналогов. Если ошибаешься на базовых вопросах про Θ, DFS или сортировки, сначала повтори Л1, Л3 и Л6.\n\nСверка выборочная. Я сопоставила оглавления и профильные разделы четырёх книг с восемью конспектами, карточками и вопросами SA Study. Приоритет отражает близость к темам экзаменов. Указаны разделы и печатные страницы, где они приведены. Числа и разборы в примерах подобраны для тренировки."
      }
    ]
  }
];

export const bookFlashcards = [
  {
    "id": "aa-lecture-9-card-001",
    "chapterId": "aa-lecture-9-notes",
    "question": "Если f/g → 5, верны ли f ∼ g и f = Θ(g) для положительных функций?",
    "answer": "Верна только Θ. Знак ∼ требует предела 1."
  },
  {
    "id": "aa-lecture-9-card-002",
    "chapterId": "aa-lecture-9-notes",
    "question": "Что означает f = o(g) для положительных функций?",
    "answer": "Доля f/g стремится к 0. Например, n log n = o(n²)."
  },
  {
    "id": "aa-lecture-9-card-003",
    "chapterId": "aa-lecture-9-notes",
    "question": "Вход фиксирован. По чему усредняем время randomized Quicksort?",
    "answer": "По случайным выборам опорных элементов внутри алгоритма."
  },
  {
    "id": "aa-lecture-9-card-004",
    "chapterId": "aa-lecture-9-notes",
    "question": "Что гарантирует медиана трёх разных ключей?",
    "answer": "У неё есть хотя бы один меньший и один больший ключ. Равенство частей она не гарантирует."
  },
  {
    "id": "aa-lecture-9-card-005",
    "chapterId": "aa-lecture-9-notes",
    "question": "Что обозначает лист в дереве сравнений для сортировки разных ключей?",
    "answer": "Конечный вывод об их порядке. Надо различить как минимум n! порядков."
  },
  {
    "id": "aa-lecture-9-card-006",
    "chapterId": "aa-lecture-9-notes",
    "question": "Почему нижняя граница Ω(n log n) не запрещает линейный Radix Sort?",
    "answer": "Она относится к сортировке только сравнениями. Radix Sort использует разряды. При фиксированных d и b время линейное."
  },
  {
    "id": "aa-lecture-9-card-007",
    "chapterId": "aa-lecture-9-notes",
    "question": "У опоры ранг 6. Ищем ранг 9. Куда идти и какой ранг искать?",
    "answer": "Направо, искать ранг 9 − 6 = 3. Ранги считаются с единицы, ключи разные."
  },
  {
    "id": "aa-lecture-9-card-008",
    "chapterId": "aa-lecture-9-notes",
    "question": "Обязана ли median of medians совпасть с настоящей медианой?",
    "answer": "Нет. Пятёрки гарантируют достаточно хорошее разбиение для линейного худшего случая."
  },
  {
    "id": "aa-lecture-9-card-009",
    "chapterId": "aa-lecture-9-notes",
    "question": "В модели с одним выходным буфером есть 7 буферов. Каков максимальный fan-in?",
    "answer": "6 входных серий. Седьмой буфер нужен для результата."
  },
  {
    "id": "aa-lecture-9-card-010",
    "chapterId": "aa-lecture-9-notes",
    "question": "Сколько полных проходов слияния для 26 серий при fan-in 5?",
    "answer": "Три. 26 → 6 → 2 → 1. Для 25 серий было бы два."
  },
  {
    "id": "aa-lecture-9-card-011",
    "chapterId": "aa-lecture-9-notes",
    "question": "DFS дошёл из A до всех вершин. Достаточно ли этого для одной SCC?",
    "answer": "Нет. Проверь, могут ли все вершины добраться обратно до A."
  },
  {
    "id": "aa-lecture-9-card-012",
    "chapterId": "aa-lecture-9-notes",
    "question": "Почему граф компонент сильной связности всегда DAG?",
    "answer": "Цикл между компонентами дал бы взаимную достижимость, и они составили бы одну компоненту."
  },
  {
    "id": "aa-lecture-9-card-013",
    "chapterId": "aa-lecture-9-notes",
    "question": "Сколько сравнений нужно попарному алгоритму min и max для 10 чисел?",
    "answer": "5 на пары, 4 на минимум и 4 на максимум. Всего 13."
  },
  {
    "id": "aa-lecture-9-card-014",
    "chapterId": "aa-lecture-9-notes",
    "question": "Почему меньший элемент пары можно исключить из поиска максимума?",
    "answer": "В этой паре уже есть число не меньше него. При равенстве достаточно сохранить одного кандидата на максимум."
  },
  {
    "id": "aa-lecture-9-card-015",
    "chapterId": "aa-lecture-9-notes",
    "question": "Что обозначает h в O(nh) для Jarvis March?",
    "answer": "Число вершин выпуклой оболочки. Точки внутри в h не входят."
  },
  {
    "id": "aa-lecture-9-card-016",
    "chapterId": "aa-lecture-9-notes",
    "question": "Что случится с Jarvis March, если число вершин оболочки останется равным трём при росте n?",
    "answer": "Стандартный алгоритм сделает три полных просмотра. Время Θ(n)."
  },
  {
    "id": "aa-lecture-9-card-017",
    "chapterId": "aa-lecture-9-notes",
    "question": "Что означает k во внешнем цикле Floyd–Warshall?",
    "answer": "Новую вершину, которую теперь можно использовать как промежуточную для всех пар."
  },
  {
    "id": "aa-lecture-9-card-018",
    "chapterId": "aa-lecture-9-notes",
    "question": "Если в матрице D[A,C] = −2, доказан ли отрицательный цикл?",
    "answer": "Для разных A и C нет. Отрицательное значение на диагонали D[v,v] указывает на отрицательный цикл."
  },
  {
    "id": "aa-lecture-9-card-019",
    "chapterId": "aa-lecture-9-notes",
    "question": "Сколько сравнений и раундов в турнире на максимум из 16 ключей при восьми процессорах?",
    "answer": "8 + 4 + 2 + 1 = 15 сравнений за 4 раунда."
  },
  {
    "id": "aa-lecture-9-card-020",
    "chapterId": "aa-lecture-9-notes",
    "question": "Всегда ли p × Tₚ равно числу полезных операций?",
    "answer": "Нет. Процессор может простаивать, пока следующий результат зависит от чужого вычисления."
  },
  {
    "id": "aa-lecture-9-card-021",
    "chapterId": "aa-lecture-9-notes",
    "question": "Какое правило максимизирует число совместимых интервалов в одной аудитории?",
    "answer": "Из совместимых выбирай тот, который раньше всех заканчивается. Затем пропускай все пересекающиеся с ним."
  },
  {
    "id": "aa-lecture-9-card-022",
    "chapterId": "aa-lecture-9-notes",
    "question": "Почему earliest finish не гарантирует максимум выручки?",
    "answer": "Один дорогой интервал может принести больше, чем несколько дешёвых вместе."
  },
  {
    "id": "aa-lecture-9-card-023",
    "chapterId": "aa-lecture-9-notes",
    "question": "Зачем в доказательстве 2-approximation для metric TSP удаляют одно ребро тура?",
    "answer": "Чтобы получить остовное дерево и обосновать нижнюю границу MST ≤ OPT."
  },
  {
    "id": "aa-lecture-9-card-024",
    "chapterId": "aa-lecture-9-notes",
    "question": "На каком шаге нужен triangle inequality?",
    "answer": "Когда повторные посещения пропускают, заменяя несколько рёбер одним прямым переходом."
  }
];

export const bookQuestions = [
  {
    "id": "aa-lecture-9-question-001",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 1,
    "question": "A cost model gives C(n) = 5n² + n log₂ n for n ≥ 2. Which statements remain valid when the distinction between a tight order of growth and asymptotic equivalence is taken into account?",
    "options": [
      {
        "id": "a",
        "text": "The expression C(n) ∼ 5n² is justified because the additional term, when divided by the proposed leading term, tends to zero.",
        "correct": true,
        "explanation": "Доля добавки равна log₂(n)/(5n) и исчезает."
      },
      {
        "id": "b",
        "text": "The relation C(n) ∼ n² follows from the same constant-factor convention that permits a quadratic running time to be reported as Θ(n²).",
        "correct": false,
        "explanation": "Для ∼ предел отношения должен быть 1, здесь он равен 5."
      },
      {
        "id": "c",
        "text": "Although the second term is unbounded, it may be written as o(n²) because its magnitude relative to the quadratic term tends to zero.",
        "correct": true,
        "explanation": "Слагаемое растёт, но его доля стремится к нулю."
      },
      {
        "id": "d",
        "text": "The cost belongs to o(5n²) since the relative error incurred by replacing the exact expression with its leading term vanishes asymptotically.",
        "correct": false,
        "explanation": "Мала ошибка замены. Сама стоимость, делённая на 5n², стремится к 1."
      },
      {
        "id": "e",
        "text": "An upper bound of O(n³) is also valid for this implementation, even though it does not give a tight description of its growth.",
        "correct": true,
        "explanation": "Квадратичная функция ограничена сверху кубической."
      }
    ],
    "explanation": "Раздели на n². Останется 5 + log₂(n)/n → 5. Для ∼ сохрани коэффициент 5, для Θ его можно отбросить.",
    "topic": "Когда можно отбросить тройку?"
  },
  {
    "id": "aa-lecture-9-question-002",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 2,
    "question": "A two-way Quicksort implementation processes distinct keys. It chooses a pivot uniformly and independently within each current subarray and spends linear time partitioning it. Which interpretations of the resulting performance guarantee are correct?",
    "options": [
      {
        "id": "a",
        "text": "The familiar expected bound requires the input permutation itself to be sampled uniformly, even when the pivot is randomized at every recursive call.",
        "correct": false,
        "explanation": "Равномерность ранга опоры уже даёт сам алгоритм."
      },
      {
        "id": "b",
        "text": "The expectation can be Θ(n log n) for each fixed initial ordering, including a sorted ordering, when the average is taken over the internal random choices.",
        "correct": true,
        "explanation": "Сортированный вход не вынуждает выбирать минимум."
      },
      {
        "id": "c",
        "text": "Once a randomized pivot is used, every execution on a fixed input has an O(n log n) upper bound because the pivot rank is uniform.",
        "correct": false,
        "explanation": "Равномерное распределение допускает и крайние ранги."
      },
      {
        "id": "d",
        "text": "A sequence of choices that repeatedly selects the smallest remaining key leads to quadratic work even though such a sequence becomes increasingly unlikely.",
        "correct": true,
        "explanation": "Получаем сумму размеров n + (n − 1) + … + 2."
      },
      {
        "id": "e",
        "text": "Replacing the random pivot with the median of three distinct sampled keys would guarantee that neither recursive subproblem exceeds two thirds of the current size.",
        "correct": false,
        "explanation": "Выбор из рангов 1, 2 и n оставит n − 2 ключа справа."
      }
    ],
    "explanation": "Вход можно зафиксировать. Среднее берём по случайным решениям. Последовательность крайних опор имеет малую, но положительную вероятность.",
    "topic": "Quicksort. Что именно случайно?"
  },
  {
    "id": "aa-lecture-9-question-003",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 3,
    "question": "Six distinct records must be placed in increasing order. Assume a deterministic algorithm can obtain information about their relative order only through binary key comparisons. Which conclusions follow from the decision-tree argument alone?",
    "options": [
      {
        "id": "a",
        "text": "A tree of height nine may be sufficient because its internal nodes, in addition to its leaves, can be counted as completed output permutations.",
        "correct": false,
        "explanation": "В стандартном дереве внутренний узел ещё задаёт вопрос."
      },
      {
        "id": "b",
        "text": "The existence of at least 720 potential leaves at height ten proves that a legal sorting tree of that height can be constructed for these records.",
        "correct": false,
        "explanation": "Вместимость дерева не доказывает существования подходящей последовательности сравнений."
      },
      {
        "id": "c",
        "text": "Some input must require at least ten comparisons, since a binary tree of height nine cannot distinguish all the possible relative orderings.",
        "correct": true,
        "explanation": "2⁹ = 512 < 720, значит высота хотя бы 10."
      },
      {
        "id": "d",
        "text": "The same ten-comparison minimum applies separately to each input, including any input that happens to reach a particularly shallow leaf of the tree.",
        "correct": false,
        "explanation": "Оценка высоты относится к самому длинному пути."
      },
      {
        "id": "e",
        "text": "An algorithm that directly addresses buckets using digits of a record key may operate outside the information model used to establish this bound.",
        "correct": true,
        "explanation": "Разряд даёт информацию о ключе без попарного сравнения."
      }
    ],
    "explanation": "Есть 6! = 720 порядков. Девять сравнений дают максимум 512 листьев. Для доказательства достаточности десяти сравнений понадобилось бы построить алгоритм.",
    "topic": "Почему Radix Sort может обойти n log n?"
  },
  {
    "id": "aa-lecture-9-question-004",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 4,
    "question": "A selection routine seeks the 17th smallest of 31 distinct keys, using ranks that start at one. Its pivot finishes at rank 11. Consider both the next recursive call and the cost of choosing the pivot. Which statements are correct?",
    "options": [
      {
        "id": "a",
        "text": "If the right partition is passed to the next call as an independent array, the target becomes its sixth smallest key because the first eleven ranks have been discarded.",
        "correct": true,
        "explanation": "17 − 11 = 6."
      },
      {
        "id": "b",
        "text": "A pivot selected by recursively taking the median of the group medians must occupy rank 16 here, so the observed rank rules out that selection strategy.",
        "correct": false,
        "explanation": "Медиана групп не обязана быть медианой всех ключей."
      },
      {
        "id": "c",
        "text": "The recursive cost of finding a pivot among the group medians can be omitted from the recurrence because each individual group contains only five keys.",
        "correct": false,
        "explanation": "Пятёрка мала, но количество медиан растёт как n/5."
      },
      {
        "id": "d",
        "text": "The standard groups-of-five analysis accounts for a recursive pivot computation and a search of at most about seven tenths of the input, up to rounding and constant terms.",
        "correct": true,
        "explanation": "Сумма долей 1/5 + 7/10 меньше единицы."
      },
      {
        "id": "e",
        "text": "Uniform random pivot selection yields a linear worst-case bound for a single rank because at most one partition is searched after any partitioning step.",
        "correct": false,
        "explanation": "При уменьшении длины на единицу сумма работ квадратична."
      }
    ],
    "explanation": "Ключи с рангами 1–11 исключаем. В правой части 20 элементов, нужен шестой. Качественная опора ограничивает размер продолжения поиска.",
    "topic": "Два способа выбрать опорный элемент в Quickselect"
  },
  {
    "id": "aa-lecture-9-question-005",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 5,
    "question": "An external sort has already produced 65 sorted runs. A balanced merge uses one block buffer per input and one for its output. Every pass reads and writes the entire 2,600-block file, even when a run has no partner. Which estimates are correct?",
    "options": [
      {
        "id": "a",
        "text": "With nine buffers, the first pass leaves eight runs because only complete groups of eight need to be counted when estimating subsequent merge passes.",
        "correct": false,
        "explanation": "Остаётся ещё одна серия. Округляем 65/8 вверх до 9."
      },
      {
        "id": "b",
        "text": "With ten buffers, the merge can consume nine runs at a time and complete in two passes, with eight runs remaining after the initial merge pass.",
        "correct": true,
        "explanation": "Округляем 65/9 вверх до 8. Восемь входов помещаются во втором проходе."
      },
      {
        "id": "c",
        "text": "Using nine buffers instead of ten introduces one additional full merge pass because the fan-in falls from nine to eight and 65 exceeds eight squared.",
        "correct": true,
        "explanation": "8² = 64. Для 65 серий двух проходов уже мало."
      },
      {
        "id": "d",
        "text": "The reduction obtained by moving from nine to ten buffers amounts to 2,600 block transfers in total once both input and output operations are included.",
        "correct": false,
        "explanation": "2 600 учитывает только одно направление."
      },
      {
        "id": "e",
        "text": "With the stated full-pass convention, the nine-buffer configuration performs 15,600 block transfers during merging, excluding all work needed to construct the original runs.",
        "correct": true,
        "explanation": "Три прохода × 2 направления × 2 600 блоков."
      }
    ],
    "explanation": "С девятью буферами получаем 65 → 9 → 2 → 1. С десятью получается 65 → 8 → 1. Убираем один полный проход по файлу.",
    "topic": "External sort. Что изменит один дополнительный буфер?"
  },
  {
    "id": "aa-lecture-9-question-006",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 6,
    "question": "A directed graph has exactly the arcs P → Q, Q → P, Q → R, R → S, S → R, and S → T. A complete depth-first traversal starts at P. Which descriptions of the DFS forest and the component structure are correct?",
    "options": [
      {
        "id": "a",
        "text": "One DFS tree can contain every vertex even though the graph has more than one strongly connected component, since forward reachability from P is sufficient for discovery.",
        "correct": true,
        "explanation": "Чтобы открыть вершину, обратный путь не нужен."
      },
      {
        "id": "b",
        "text": "Because T has no outgoing arc, it is excluded from the strongly connected components and must be added separately after the components have been ordered.",
        "correct": false,
        "explanation": "Одиночная вершина образует компоненту. До себя есть путь длины ноль."
      },
      {
        "id": "c",
        "text": "The two pairs joined by Q → R belong to a single strongly connected component because DFS can enter the second pair while the first pair remains active.",
        "correct": false,
        "explanation": "Активные вызовы не создают ребро обратно из R в Q."
      },
      {
        "id": "d",
        "text": "Listing the vertices in decreasing DFS finishing time produces a valid topological ordering of all five original vertices despite the two directed cycles.",
        "correct": false,
        "explanation": "Цикл P ↔ Q уже требует поставить каждую из двух вершин раньше другой."
      },
      {
        "id": "e",
        "text": "After each strongly connected component is contracted, the resulting graph has three vertices whose topological order places the component containing P before the one containing T.",
        "correct": true,
        "explanation": "Цепочка идёт от группы P,Q к группе R,S, затем к T."
      }
    ],
    "explanation": "Из P видны все пять вершин. Обратно можно вернуться только внутри пар P,Q и R,S. После сжатия имеем три компоненты в цепочке.",
    "topic": "DFS. Одна прогулка, две компоненты"
  },
  {
    "id": "aa-lecture-9-question-007",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 7,
    "question": "A program obtains the minimum and maximum of 15 distinct values by first comparing seven disjoint pairs. The unpaired value enters both candidate lists. Which statement correctly accounts for the number of comparisons performed by this particular procedure?",
    "options": [
      {
        "id": "a",
        "text": "The procedure uses twenty evaluations because the unpaired key needs to enter only one list once the orientation of the final complete pair has been determined.",
        "correct": false,
        "explanation": "Оставшийся элемент может быть и минимумом, и максимумом."
      },
      {
        "id": "b",
        "text": "The procedure uses twenty-two comparisons because the remaining unpaired key must first be compared with another key before appearing in either candidate list.",
        "correct": false,
        "explanation": "Добавить элемент в оба списка можно без сравнения."
      },
      {
        "id": "c",
        "text": "The seven preliminary comparisons are followed by two reductions of eight candidates each, resulting in twenty-one comparisons over the entire procedure.",
        "correct": true,
        "explanation": "7 + 7 + 7 = 21."
      },
      {
        "id": "d",
        "text": "The total remains twenty-eight because a comparison establishing a candidate for the minimum cannot simultaneously eliminate that same candidate from the maximum search.",
        "correct": false,
        "explanation": "Одно сравнение как раз позволяет разделить два направления поиска."
      },
      {
        "id": "e",
        "text": "The procedure uses nineteen comparisons because both candidate lists can be restricted to the seven elements supplied by completed pairs, with the unpaired key recovered afterward for free.",
        "correct": false,
        "explanation": "Без сравнения с оставшимся числом результат может оказаться неверен."
      }
    ],
    "explanation": "Сначала семь сравнений. Затем два списка по восемь кандидатов требуют по семь сравнений. Итого 21 против 28 в двух независимых поисках.",
    "topic": "Минимум и максимум за один проход по парам"
  },
  {
    "id": "aa-lecture-9-question-008",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 8,
    "question": "A planar point set contains n distinct points with no three collinear. Its convex hull has h vertices. Suppose the implementation of Jarvis March scans the input when selecting each successive hull vertex. Which comparisons with Graham Scan are justified?",
    "options": [
      {
        "id": "a",
        "text": "If every point is extreme, the absence of interior points allows this implementation of Jarvis March to terminate after a single linear scan of the input.",
        "correct": false,
        "explanation": "Все n вершин придётся выбирать по очереди."
      },
      {
        "id": "b",
        "text": "When h remains bounded by a fixed constant as n increases, the repeated scans in Jarvis March amount to linear total work despite examining interior points.",
        "correct": true,
        "explanation": "Постоянное число просмотров по n точек."
      },
      {
        "id": "c",
        "text": "The output-sensitive estimate implies that Jarvis March must run faster in elapsed time than Graham Scan on every finite input satisfying h < log₂ n.",
        "correct": false,
        "explanation": "Постоянные множители и реализация влияют на реальные секунды."
      },
      {
        "id": "d",
        "text": "For points in convex position the stated implementation performs quadratic work, whereas the standard comparison-sorting implementation of Graham Scan has an O(n log n) upper bound.",
        "correct": true,
        "explanation": "При h = n имеем n полных просмотров."
      },
      {
        "id": "e",
        "text": "The parameter h in the bound for Jarvis March counts all input points tested during a single scan, so adding interior points necessarily increases both n and h.",
        "correct": false,
        "explanation": "Внутренняя точка не становится вершиной оболочки."
      }
    ],
    "explanation": "Jarvis повторяет линейный просмотр h раз. У Graham основное время обычно уходит на сортировку. По одной асимптотике нельзя обещать победу на конкретном входе.",
    "topic": "Convex hull. Когда важно число точек на границе?"
  },
  {
    "id": "aa-lecture-9-question-009",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 9,
    "question": "Immediately before vertex K is admitted as an intermediate vertex in Floyd–Warshall, the distance table contains D[X,Y] = 9, D[X,K] = 7 and D[K,Y] = −3. No negative cycle exists. Which statements correctly describe the update or the algorithm?",
    "options": [
      {
        "id": "a",
        "text": "The update replaces the value nine with four because the newly permitted route combines two distances computed using previously permitted intermediate vertices.",
        "correct": true,
        "explanation": "Обе части маршрута уже доступны к началу фазы K."
      },
      {
        "id": "b",
        "text": "The negative value in the entry for K and Y makes the recurrence invalid unless all negative edges have been removed before the first iteration.",
        "correct": false,
        "explanation": "При отсутствии отрицательных циклов отрицательные веса допустимы."
      },
      {
        "id": "c",
        "text": "The standard algorithm can store the current distances in a single quadratic table while performing a cubic number of candidate-distance checks over all phases.",
        "correct": true,
        "explanation": "V вариантов для каждой из трёх позиций k, i и j."
      },
      {
        "id": "d",
        "text": "The value four becomes permanently final for X and Y because all subsequent phases are restricted to pairs whose endpoints have not yet appeared as intermediate vertices.",
        "correct": false,
        "explanation": "Позднее через другую промежуточную вершину может найтись путь стоимости 3."
      },
      {
        "id": "e",
        "text": "If a completed run on a different graph produced a negative diagonal entry, that entry would certify the presence of a negative cycle somewhere in that graph.",
        "correct": true,
        "explanation": "Отрицательный замкнутый маршрут содержит отрицательный цикл."
      }
    ],
    "explanation": "Кандидат через K стоит 7 − 3 = 4. Минимум из 9 и 4 равен 4. Отрицательный вес и отрицательный цикл имеют разные последствия.",
    "topic": "Floyd–Warshall. Можно ли сэкономить через B?"
  },
  {
    "id": "aa-lecture-9-question-010",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 10,
    "question": "A balanced knockout tournament computes the maximum of 32 keys on 16 reserved processors. Each comparison takes one time unit, each processor executes at most one comparison per unit, and synchronization is free. Which observations are valid?",
    "options": [
      {
        "id": "a",
        "text": "The reserved processor-time product is thirty-one, since a processor that receives no assignment in a later round contributes nothing to the reserved capacity.",
        "correct": false,
        "explanation": "При резервировании считаем все 16 процессоров на каждом из пяти шагов."
      },
      {
        "id": "b",
        "text": "The total work matches the thirty-one comparisons of a sequential maximum search, although the dependencies permit completion in five parallel rounds.",
        "correct": true,
        "explanation": "После каждого сравнения выбывает один из 32 участников."
      },
      {
        "id": "c",
        "text": "Compared with a sequential implementation using thirty-one comparisons, the ideal speedup of this tournament is 31/5 even though sixteen processors are available.",
        "correct": true,
        "explanation": "Ускорение равно отношению времён 31 и 5."
      },
      {
        "id": "d",
        "text": "Using thirty-two processors would reduce the depth of this same binary tournament to four rounds because twice as many comparisons could be issued initially.",
        "correct": false,
        "explanation": "У 32 ключей всего 16 пар. Следующий уровень зависит от их результатов."
      },
      {
        "id": "e",
        "text": "Forty-nine processor-time slots remain idle across the five rounds because the number of active comparisons decreases after each reduction step.",
        "correct": true,
        "explanation": "16 × 5 − 31 = 49."
      }
    ],
    "explanation": "На уровнях 16, 8, 4, 2 и 1 сравнение. Это 31 операция за 5 шагов. Из 80 доступных мест пустуют 49.",
    "topic": "Parallel maximum. Сколько работы сделали за три раунда?"
  },
  {
    "id": "aa-lecture-9-question-011",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 11,
    "question": "A single room is available for four activities represented by half-open intervals A = [0,4), B = [4,8), C = [3,5), and D = [8,10). Which statements correctly distinguish the maximum-cardinality objective from a weighted objective?",
    "options": [
      {
        "id": "a",
        "text": "Choosing the compatible activity with the earliest finishing time at each step yields A, B and D, which together form a maximum-cardinality schedule.",
        "correct": true,
        "explanation": "A заканчивается в 4, B в 8 и D в 10. Все три совместимы."
      },
      {
        "id": "b",
        "text": "The shortest-duration rule is guaranteed to produce three activities here because either choice among the initially shortest activities leaves both A and B available.",
        "correct": false,
        "explanation": "Если первой взять C, она перекроет и A, и B."
      },
      {
        "id": "c",
        "text": "If activities are sorted by finishing time, the same exchange argument preserves the total reward for every assignment of positive weights to the activities.",
        "correct": false,
        "explanation": "Замена на более раннее окончание может уменьшить вознаграждение."
      },
      {
        "id": "d",
        "text": "With rewards of three each for A and B, ten for C, and one for D, the pair C and D is preferable to the three-activity schedule when maximizing total reward.",
        "correct": true,
        "explanation": "10 + 1 = 11, а 3 + 3 + 1 = 7."
      },
      {
        "id": "e",
        "text": "Activity D conflicts with B because a room occupied until time eight cannot be assigned to another activity starting at time eight under the half-open convention.",
        "correct": false,
        "explanation": "Правая граница интервала B не включена."
      }
    ],
    "explanation": "Границы можно стыковать. Для количества выбирай A, B и D. За C и D вместе можно получить больше, если C достаточно дорогая.",
    "topic": "Greedy. Когда самая короткая встреча мешает?"
  },
  {
    "id": "aa-lecture-9-question-012",
    "chapterId": "aa-lecture-9-notes",
    "source": "Practice",
    "originalNumber": 12,
    "question": "In a complete undirected metric instance of the traveling salesman problem, a minimum spanning tree costs 18 and an optimal tour costs 25. A tour is constructed by doubling the tree edges, following an Euler circuit and shortcutting repeated visits. Which conclusions are justified?",
    "options": [
      {
        "id": "a",
        "text": "The approximation guarantee requires the returned tour to cost exactly fifty because a factor of two specifies the achieved cost relative to the optimum.",
        "correct": false,
        "explanation": "Двойка задаёт верхнюю границу. Значение 50 здесь даже выше стоимости начального обхода."
      },
      {
        "id": "b",
        "text": "Deleting an edge from an optimal tour leaves a spanning tree and therefore justifies using the cost of the minimum spanning tree as a lower bound on the optimum.",
        "correct": true,
        "explanation": "Удаление ребра не увеличивает стоимость при неотрицательных весах."
      },
      {
        "id": "c",
        "text": "The shortcut step cannot increase the cost solely because every vertex of the doubled tree has even degree, regardless of how direct travel costs compare with detours.",
        "correct": false,
        "explanation": "Чётность нужна для эйлерова обхода. Стоимость перехода ограничивает неравенство треугольника."
      },
      {
        "id": "d",
        "text": "The doubled tree is already a Hamiltonian cycle since each copy of every tree edge is traversed once, making the shortcut step unnecessary.",
        "correct": false,
        "explanation": "Обход по рёбрам разрешает повторные визиты в вершины."
      },
      {
        "id": "e",
        "text": "The known tree cost gives an upper bound of thirty-six on the constructed tour, which is stronger for this instance than the generic twice-optimal bound.",
        "correct": true,
        "explanation": "После удвоения стоимость 36, дальше она может только уменьшиться или остаться прежней."
      }
    ],
    "explanation": "Удвоенное дерево стоит 36. Пропуск повторов цену не увеличивает. Результат лежит между 25 и 36, отношение к оптимуму не выше 36/25 = 1,44.",
    "topic": "Metric TSP. Откуда берётся двойка?"
  }
];
