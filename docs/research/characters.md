# Исследование персонажей OneShot

Дата сверки: 2 декабря 2026 года. Исходник: `prisma/expanded/characters.js`, экспорт `characterArticles`.

## Охват

Подготовлены 32 страницы: основные собеседники, проводники Solstice, упоминаемые персонажи, необязательные встречи и групповые указатели. Это не 32 отдельных NPC: стражи, жители Долины и жители Убежища сознательно собраны в группы. Мировая машина раскрывается на общей сюжетной странице, без второго дублирующего персонажа.

| Персонаж или группа | Страница | Статус |
| --- | --- | --- |
| Niko | `/article/niko` | Расширена |
| Player | `/article/player` | Добавлена |
| Prophetbot | `/article/prophetbot` | Добавлена |
| Silver | `/article/silver` | Расширена |
| Rowbot №310 | `/article/rowbot` | Добавлена |
| Alula | `/article/alula` | Расширена |
| Calamus | `/article/calamus` | Расширена |
| Maize | `/article/maize` | Расширена |
| Magpie | `/article/magpie` | Добавлена |
| Shepherd | `/article/shepherd` | Добавлена |
| Lamplighter | `/article/lamplighter` | Расширена |
| Watcher | `/article/watcher` | Добавлена |
| Ling | `/article/ling` | Добавлена |
| Mason | `/article/mason` | Добавлена |
| Kelvin | `/article/kelvin` | Добавлена |
| Kip Silverpoint | `/article/kip` | Добавлена |
| Bookbot | `/article/bookbot` | Добавлена |
| George, грани 1–6 | `/article/george` | Одна биография и таблица вариантов |
| Prototype | `/article/prototype` | Полная страница со спойлерами |
| Cedric | `/article/cedric` | Полная страница со спойлерами |
| Rue | `/article/rue` | Полная страница со спойлерами |
| The Author | `/article/the-author` | Полная страница со спойлерами |
| The World Machine | `/article/world-machine` | Ссылка на материал сюжетного раздела |
| Niko’s mom | `/article/nikos-mom` | Добавлена, без фанатского личного имени |
| Prophet | `/article/prophet` | Добавлена |
| Rachis | `/article/rachis` | Краткая статья по ограниченным данным |
| Penguin / большая секретная версия | `/article/penguin` | Один материал, различие форм оговорено |
| Roomba | `/article/roomba` | Необязательная встреча |
| Blue / Green / Red Guardian | `/article/guardians` | Три раздела одной статьи |
| Robots | `/article/robots` | Краткий указатель на биографии и статью о приручении |
| Bird people | `/article/bird-people` | Группа жителей и именные ссылки |
| Дети, рыбаки и жители деревни | `/article/glen-residents` | Групповая статья |
| Whitney, Luca, Amaranth, Ysef, Marlowe и безымянные читатели | `/article/refuge-residents` | Групповая статья, камео отмечены отдельно |

## Метод

Для каждого объекта сохранены английские имена и варианты написания в `aliases`, основной `sourceUrl`, дополнительные `sources`, регион и теги. Изображение задаётся только при наличии локального файла. Диалоги не копируются: тексты написаны как пересказы и справочные объяснения. Подробные места WME-профилей не размножаются по биографиям; их общий список вынесен в исследование коллекционных материалов. В биографиях сохранены только два важных уточнения с самостоятельных страниц персонажей: Фонарщик и варианты Джордж.

Основные страницы персонажей Wiki.gg были прочитаны через индексированные поисковые результаты. Часть прямых открытий возвращала 403, Fandom — 402; это ограничение доступа в средстве исследования, не подтверждение отсутствия страниц. Для Алулы использованы сцены руин и дома из полного транскрипта. Для Watcher доступна индексированная статья Fandom. Нельзя считать открытие внешней ссылки гарантированным для любого браузера.

## Источники

Каждая строка ниже соответствует основному источнику одноимённого объекта. Эти ссылки также включены в сами объекты контента.

- [Niko](https://oneshot.wiki.gg/wiki/Niko), [Player](https://oneshot.wiki.gg/wiki/Player), [Prophetbot](https://oneshot.wiki.gg/wiki/Prophetbot), [Silver](https://oneshot.wiki.gg/wiki/Silver), [Rowbot](https://oneshot.wiki.gg/wiki/Rowbot).
- [Транскрипт — Алула](https://hunternet93.github.io/OneShot-Dialog-Transcript/dialog.html), [Calamus](https://oneshot.wiki.gg/wiki/Calamus), [Maize](https://oneshot.wiki.gg/wiki/Maize), [Magpie](https://oneshot.wiki.gg/wiki/Magpie), [Shepherd](https://oneshot.wiki.gg/wiki/Shepherd).
- [Lamplighter](https://oneshot.wiki.gg/wiki/Lamplighter), [Watcher](https://oneshot.fandom.com/wiki/Watcher), [Ling](https://oneshot.wiki.gg/wiki/Ling), [Mason](https://oneshot.wiki.gg/wiki/Mason), [Kelvin](https://oneshot.wiki.gg/wiki/Kelvin), [Kip](https://oneshot.wiki.gg/wiki/Kip), [Bookbot](https://oneshot.wiki.gg/wiki/Bookbot), [George](https://oneshot.wiki.gg/wiki/George).
- [Prototype](https://oneshot.wiki.gg/wiki/Prototype), [Cedric](https://oneshot.wiki.gg/wiki/Cedric), [Rue](https://oneshot.wiki.gg/wiki/Rue), [The Author](https://oneshot.wiki.gg/wiki/The_Author).
- [Niko’s mom](https://oneshot.wiki.gg/wiki/Niko%27s_mom), [Prophet](https://oneshot.wiki.gg/wiki/Prophet), [Miscellaneous NPCs — Rachis / Roomba](https://oneshot.fandom.com/wiki/Miscellaneous_NPCs), [Penguin](https://oneshot.wiki.gg/wiki/Penguin), [Guardians](https://oneshot.wiki.gg/wiki/Guardians).
- [Robots](https://oneshot.wiki.gg/wiki/Robots), [Bird people](https://oneshot.wiki.gg/wiki/Bird_people), [Glen minor NPCs](https://oneshot.wiki.gg/wiki/Glen_minor_NPCs), [Refuge minor NPCs](https://oneshot.wiki.gg/wiki/Refuge_minor_NPCs).

## Уточнения и ограничения

- Пол Нико не назначается: использованы имя и слово «ребёнок».
- Plight и Bookbot различаются как имя файла и имя, звучащее в мире игры.
- Для Седрика не приведён точный возраст: справочники содержат противоречивые числовые оценки.
- У мамы Нико нет подтверждённого личного имени. Фанатские имена и AU не включены.
- Рахис не получил придуманную профессию или точную версию судьбы.
- Рю не получает вымышленного объяснения травмы. Её связь с одноимённым персонажем другой игры не утверждается.
- Игрушка Penguin и большая секретная встреча не объявлены одним физическим объектом.
- Синий страж и Красный страж имеют разный контекст в версиях; условия ремейка не выданы за условия 2014 года.
- Групповые страницы дают обзор подтверждённых встреч. Они не претендуют на отдельную биографию каждого безымянного события карты и не включают персонажей фанатских модов.

## Портреты

Из каталога `faces/` транскрипта добавлены без перезаписи существующих файлов: `prophet`, `rowbot`, `magpie`, `shepherd`, `watcher`, `ling`, `mason`, `kelvin`, `kip`, `bookbot`. Это игровые портреты, права сохраняются за правообладателями. Источник: [репозиторий транскрипта](https://github.com/hunternet93/OneShot-Dialog-Transcript).

## Проверка данных

- JS-модуль проходит `node --check`.
- Все ссылки на изображения сверены с `public/assets`.
- Уникальность slugs и закрытие блоков `:::spoiler` проверяются вместе с общей интеграцией.
- Ссылки на сюжет, предметы и коллекционные материалы требуют итогового объединения контента родительским агентом; эта подзадача не меняет схему БД, seed или интерфейс.
