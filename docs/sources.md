# Источники и материалы

Дата обращения: 2 декабря 2026 года.

## Вторая редакция: исследование и охват

Полный перечень 129 страниц, 123 адресов источников и распределение тем: [исследовательский индекс](research/index.md). Отдельные матрицы описывают персонажей, инвентарь, сюжет и географию. Первоначальные 17 коротких материалов заменены расширенными статьями.

Для 43 семейств предметов в интерфейсе нарисованы навигационные SVG-пиктограммы. Это самостоятельные рисунки, а не игровые спрайты. Оригинальные отдельные PNG инвентаря скачать не удалось: прямой доступ Wiki.gg/Fandom возвращал 403. Ниже перечислены игровые изображения, которые действительно доступны локально.

## Сюжет и сведения об игре

- [OneShot Dialog Transcript](https://hunternet93.github.io/OneShot-Dialog-Transcript/dialog.html) — пользовательский источник для сверки диалогов. Проверялись эпизоды с книгой, проводниками и Мировой машиной. Тексты вики являются краткими пересказами, а не копией транскрипта.
- [OneShot в Steam](https://store.steampowered.com/app/420530/OneShot/) — официальный синопсис, безопасное закрытие окна и отличия World Machine Edition.
- [OneShot — Wikipedia](https://en.wikipedia.org/wiki/OneShot) — общая структура путешествия и роль Нико.
- [The Barrens — OneShot Wiki](https://oneshot.wiki.gg/wiki/The_Barrens) — аванпост, шахта, Сильвер и лодочник.
- [Glen — OneShot Wiki](https://oneshot.wiki.gg/wiki/Glen) — регион, жители и зелёный фосфор.
- [Refuge — OneShot Wiki](https://oneshot.wiki.gg/wiki/Refuge) — город, уровни и лифты.
- [Lamplighter — OneShot Wiki](https://oneshot.wiki.gg/wiki/Lamplighter) — профессия персонажа и происхождение имени Plight.
- [Squares — OneShot Wiki](https://oneshot.wiki.gg/wiki/Squares) — эпизод поиска Алулы.
- [Solstice — OneShot Wiki / Fandom](https://oneshot.fandom.com/wiki/Solstice) — повторное путешествие и новые участки мира.

Некоторые страницы Wiki.gg/Fandom не открывались напрямую в средстве веб-поиска; для сверки доступны индексированные поисковые фрагменты и транскрипт. Статья о Сильвер дополнительно опирается на сцену в шахтах; в самой вики приведена прямая ссылка на тематическую страницу. Локализации имён могут различаться.

## Изображения

Изображения не были сгенерированы. Игровой арт принадлежит Future Cat LLC / соответствующим правообладателям; наличие файла в учебном проекте не означает передачу авторских прав.

| Локальный файл | Происхождение |
| --- | --- |
| `public/assets/hero.jpg` | [Официальный библиотечный арт Steam](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/420530/library_hero.jpg) |
| `public/assets/logo.png` | [Логотип Steam](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/420530/logo.png) |
| `public/assets/scene-0.jpg` … `scene-7.jpg` | Первые 8 скриншотов [официальной страницы Steam](https://store.steampowered.com/app/420530/OneShot/), получены через публичный appdetails API |
| Портреты `niko`, `niko_speak`, `niko_pancakes`, `silver`, `alula`, `calamus`, `maize`, `plight`, `george1`, `rue`, `cedric`, `proto1` | Каталог `faces/` [репозитория транскрипта](https://github.com/hunternet93/OneShot-Dialog-Transcript) |
| `public/assets/sun.svg` | Небольшая нарисованная в коде пиксельная иконка лампочки для интерфейса |
| Навигационные SVG-иконки | Простые геометрические пиктограммы в `public/app.js` и `public/item-icons.js` |
| `public/assets/fonts/Tiny5.ttf` | [Tiny5 / Google Fonts](https://fonts.google.com/specimen/Tiny5), The Tiny5 Project Authors; SIL Open Font License, лицензия сохранена рядом с файлом |

## Визуальные ориентиры

Просмотрены страницы в браузере:

- [GameWith — Tears of the Kingdom](https://gamewith.jp/zelda-totk/) — тематическая обложка, постоянное меню разделов, плотные блоки полезных ссылок.
- [WikiWiki — OneShot](https://wikiwiki.jp/yno/OneShot) — тёмное оформление, справочная иерархия и вертикальное меню.
- [Game8 — Heaven Burns Red](https://game8.jp/heavenburnsred) — общая обложка, короткие вкладки и три справочные колонки.
- [Kamigame — Arknights](https://kamigame.jp/arknights/index.html) — тематические полосы заголовков и компактная иерархия разделов.

Редакция дизайна от 2 декабря 2026 года: общая игровая обложка из трёх локальных скриншотов, вкладки, таблицы ссылок, пиксельные заголовки Tiny5 и двойные рамки по мотивам диалоговых окон OneShot. Цвета регионов разделены: синий, зелёный и малиновый. Основной текст набран обычным шрифтом. Внешние CDN для оформления не нужны.

Дизайн проекта самостоятельный: не копируются чужие тексты, логотипы справочников или их код. Старый промоблок главной заменён справочной структурой. Японский сайт издателя OneShot не использовался как просмотренный референс: браузер показал ошибку сертификата.
