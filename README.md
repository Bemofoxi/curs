# OneShot — Полевой справочник

Курсовой проект по ПМ4 «Разработка браузерных приложений».

Тема — «Разработка REST API для вики-энциклопедии по игре OneShot».

Express API хранит статьи и обсуждения в PostgreSQL, проверяет JWT, роли и владельца комментария. Браузерный клиент позволяет читать материалы, искать подсказки и редактировать статьи после входа администратором.

## Содержание

- [Установка и быстрый запуск](#установка-и-быстрый-запуск)
- [Настройки и отдельный PostgreSQL](#настройки-и-отдельный-postgresql)
- [Модель данных и ER-диаграмма](#модель-данных-и-er-диаграмма)
- [Роли и права](#роли-и-права)
- [Проверка API из PowerShell](#проверка-api-из-powershell)
- [Автоматические проверки](#автоматические-проверки)
- [Архитектура и файлы](#архитектура-и-файлы)
- [Возможности и ограничения](#возможности-и-ограничения)
- [Полная документация API](#полная-документация-api)

## Установка и быстрый запуск

### Подготовка Windows

1. Установите Node.js с npm через Windows Installer `.msi`. Подходит ветка 22 от версии 22.12, ветка 24 от 24.0 или ветка 26. После установки откройте новое окно PowerShell. [Загрузка Node.js](https://nodejs.org/en/download)
2. Для клонирования установите Git. Либо скачайте ZIP репозитория через меню Code на GitHub и распакуйте его. [Git для Windows](https://git-scm.com/downloads/win)
3. Проверьте команды и получите исходники.

```powershell
node --version
npm --version
git clone https://github.com/Bemofoxi/curs.git
cd curs
npm ci
npm start
```

Если папка уже получена, выполните `npm ci` и `npm start` из её корня, где находится `package.json`. При блокировке `npm.ps1` политикой PowerShell используйте `npm.cmd ci` и `npm.cmd start`.

Для стандартного локального запуска PostgreSQL поставляется зависимостью `embedded-postgres`. Это настоящий сервер PostgreSQL 17, который запускается из сценария проекта. Первое `npm start` выполняет следующие действия.

1. Создаёт `.env` со случайными локальными паролями и JWT-секретом.
2. Инициализирует PostgreSQL в `.local/postgres` с кодировкой UTF-8.
3. Создаёт рабочую базу, генерирует Prisma Client и применяет миграции.
4. Загружает категории и статьи, создаёт исходного администратора.
5. Открывает HTTP-сервер на `127.0.0.1:3000`.

После сообщения `Local` откройте [сайт](http://127.0.0.1:3000) и [проверку API](http://127.0.0.1:3000/api/health). Успешная проверка возвращает `status: "ok"` и `database: "PostgreSQL"`.

Для последующего запуска достаточно `npm start`. Остановка — Ctrl+C в окне сервера. Локальная база сохраняется на диске. Для одного каталога базы запускайте один экземпляр приложения.

Сценарий проверен на Windows. Проверка на другом чистом компьютере и на других ОС отдельно не проводилась.

### Вход в редактор

При первой автоматической настройке доступ администратора записывается в `.local/Доступ администратора.txt`. Нажмите «Войти» на сайте и используйте эти данные. В навигации появится «Редактор вики» по адресу `/editor`.

При собственной настройке `.env` администратор создаётся из переменных `ADMIN_EMAIL`, `ADMIN_NAME` и `ADMIN_PASSWORD`. Повторный seed сохраняет пароль существующей учётной записи.

## Настройки и отдельный PostgreSQL

### Переменные окружения

| Переменная | Назначение |
| --- | --- |
| `PORT` | HTTP-порт, обычно 3000 |
| `HOST` | Адрес HTTP-сервера, по умолчанию 127.0.0.1 |
| `DATABASE_URL` | PostgreSQL URL с пользователем, паролем, портом и базой |
| `JWT_SECRET` | Секрет подписи JWT, минимум 32 символа |
| `ADMIN_EMAIL` | Email исходного администратора |
| `ADMIN_NAME` | Отображаемое имя исходного администратора |
| `ADMIN_PASSWORD` | Пароль создаваемого администратора, минимум 10 символов |
| `NODE_ENV` | При `production` cookie получает флаг Secure |

В локальном встроенном режиме порт PostgreSQL обычно равен 55432. HTTP использует отдельный порт 3000. При конфликте сначала остановите другой экземпляр проекта или настройте свободные порты в `.env`.

Секреты хранятся локально. В Git исключены `.env`, `.local`, `node_modules`, журналы и покрытие тестов. В `.env.example` находятся шаблоны настроек.

### Подготовка отдельного PostgreSQL 17

Этот вариант подходит, если сервер PostgreSQL уже установлен либо нужен отдельный сервер БД.

1. Установите PostgreSQL 17 через официальный установщик, задайте пароль служебного пользователя `postgres` и запустите службу. В установку входят сервер и pgAdmin. [PostgreSQL для Windows](https://www.postgresql.org/download/windows/)
2. Подключитесь к базе `postgres` под пользователем `postgres` через SQL Shell (`psql`) или pgAdmin. Создайте роль и пустую базу командами ниже. Вместо `REPLACE_WITH_DATABASE_PASSWORD` задайте собственный пароль.

```sql
CREATE USER oneshot WITH LOGIN PASSWORD 'REPLACE_WITH_DATABASE_PASSWORD';
CREATE DATABASE oneshot
  OWNER oneshot
  TEMPLATE template0
  ENCODING 'UTF8'
  LC_COLLATE 'C'
  LC_CTYPE 'C';
```

3. Если `.env` ещё отсутствует, скопируйте `.env.example` и откройте его в редакторе.

```powershell
Copy-Item .env.example .env
notepad .env
```

Пример формы настроек для внешней БД. Все значения `REPLACE_...` нужно заменить своими значениями.

```dotenv
PORT=3000
HOST=127.0.0.1
DATABASE_URL=postgresql://oneshot:REPLACE_WITH_DATABASE_PASSWORD@127.0.0.1:5432/oneshot?schema=public
JWT_SECRET=REPLACE_WITH_YOUR_RANDOM_SECRET
ADMIN_EMAIL=keeper@oneshot.local
ADMIN_NAME=Хранитель
ADMIN_PASSWORD=REPLACE_WITH_YOUR_ADMIN_PASSWORD
```

Случайный JWT-секрет можно получить локально следующей командой и записать результат в `.env`. Пароль в `DATABASE_URL` должен быть URL-кодирован, если содержит специальные символы.

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

4. Подготовьте Prisma и запустите HTTP-сервер.

```powershell
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run start:external
```

`db:generate` создаёт Prisma Client по схеме. `db:migrate` применяет готовые SQL-миграции. `db:seed` создаёт исходные данные. `start:external` запускает Express с уже работающим PostgreSQL. Для внешнего сервера используйте именно `start:external`; обычный `start` управляет встроенным PostgreSQL.

Для публичного размещения настройте HTTPS и `NODE_ENV=production`. В поставке сервер привязан к loopback и предназначен для локальной демонстрации.

## Модель данных и ER-диаграмма

![ER-диаграмма PostgreSQL с первичными и внешними ключами](docs/er.svg)

Исходник диаграммы — [docs/er.svg](docs/er.svg). Обозначения PK, FK и UK соответствуют первичному ключу, внешнему ключу и ограничению уникальности.

| Модель | Основные поля | Связи |
| --- | --- | --- |
| `User` | id PK, email UNIQUE, name, role, passwordHash | Автор статей и комментариев |
| `Category` | id PK, slug UNIQUE, name UNIQUE, description | Содержит статьи |
| `Article` | id PK, slug UNIQUE, title, content, region, spoiler | categoryId FK, authorId FK, список комментариев |
| `Comment` | id PK, body, createdAt, updatedAt | articleId FK, authorId FK |

Одна категория содержит от нуля до многих статей. Один пользователь может быть автором нескольких статей и комментариев. Одна статья имеет от нуля до многих комментариев.

При удалении статьи её комментарии удаляются каскадно. Категорию или автора, используемых в статьях, защищает `Restrict`. На Article настроены индексы по `(categoryId, region)` и `spoiler`, на Comment — по `(articleId, createdAt)`. Актуальные определения находятся в [schema.prisma](prisma/schema.prisma).

Вложенная выборка статьи возвращает `category`, публичные поля `author` и `_count.comments`. Для автора выбираются только `id`, `name`, `role`. Текст статьи хранится как Markdown. Закладки, история и настройка спойлеров находятся в localStorage браузера.

## Роли и права

| Операция | guest | user | admin |
| --- | --- | --- | --- |
| Чтение статей, категорий, обсуждений, рецептов | Да | Да | Да |
| Текущий профиль `/auth/me` | 401 | Свой профиль | Свой профиль |
| Добавление комментария | 401 | Да | Да |
| Изменение/удаление комментария | 401 | Только свой, иначе 403 | Любой |
| Создание/изменение/удаление статьи | 401 | 403 | Да |

`guest` означает отсутствие действительной сессии. В БД роль имеет значения `user` и `admin`. Публичная регистрация всегда создаёт `user`. Дополнительные поля `role`, `authorId` и `userId` в соответствующих телах запросов отклоняются.

Пароли хешируются bcrypt с фактором 12. JWT подписывается HS256 и действует два часа. Middleware проверяет подпись, issuer и срок, затем загружает актуального пользователя из БД. Автор ресурса берётся из `req.user.id`.

В браузере JWT передаётся cookie `session` с HttpOnly и SameSite=Strict. API-клиент может передать его через `Authorization: Bearer <accessToken>`. Выход очищает cookie. Ранее выданный Bearer JWT остаётся действительным до истечения срока, отдельного списка отозванных токенов в проекте нет.

## Проверка API из PowerShell

Выполняйте блоки по порядку в одном окне PowerShell при запущенном сервере. Проверка создаёт отдельного читателя и временную статью. В конце статья и её обсуждение удаляются. Учётная запись читателя остаётся в локальной базе.

### Регистрация user и получение JWT

```powershell
$base = 'http://127.0.0.1:3000/api'
$jsonType = 'application/json; charset=utf-8'
$suffix = [Guid]::NewGuid().ToString('N')
$readerEmail = "reader-$suffix@example.test"
$readerPassword = 'Demo-' + [Guid]::NewGuid().ToString('N')
$registerJson = @{
    name = 'Проверочный читатель'
    email = $readerEmail
    password = $readerPassword
} | ConvertTo-Json
$readerSession = Invoke-RestMethod "$base/auth/register" -Method Post `
    -ContentType $jsonType -Body ([Text.Encoding]::UTF8.GetBytes($registerJson))
$readerHeaders = @{ Authorization = "Bearer $($readerSession.token)" }
Invoke-RestMethod "$base/auth/me" -Headers $readerHeaders
```

Ожидается регистрация с HTTP 201 и профиль с ролью `user`. Чтобы отдельно проверить вход существующего пользователя, выполните следующий блок.

```powershell
$loginJson = @{ email = $readerEmail; password = $readerPassword } | ConvertTo-Json
$readerSession = Invoke-RestMethod "$base/auth/login" -Method Post `
    -ContentType $jsonType -Body ([Text.Encoding]::UTF8.GetBytes($loginJson))
$readerHeaders = @{ Authorization = "Bearer $($readerSession.token)" }
```

### Вход администратора

Введите локальные данные администратора из `.local/Доступ администратора.txt` либо свои значения из `.env` при внешней установке. Пароль вводится скрыто. Токен сохраняется в переменную и используется в заголовках следующих запросов.

```powershell
$adminEmail = Read-Host 'Email администратора'
$securePassword = Read-Host 'Пароль администратора' -AsSecureString
$adminPassword = [System.Net.NetworkCredential]::new('', $securePassword).Password
$adminLoginJson = @{ email = $adminEmail; password = $adminPassword } | ConvertTo-Json
$adminSession = Invoke-RestMethod "$base/auth/login" -Method Post `
    -ContentType $jsonType -Body ([Text.Encoding]::UTF8.GetBytes($adminLoginJson))
$adminHeaders = @{ Authorization = "Bearer $($adminSession.token)" }
Invoke-RestMethod "$base/auth/me" -Headers $adminHeaders
```

Ожидается роль `admin`. Учётная запись администратора создаётся seed при подготовке проекта.

### Проверка отказов 401 и 403

Сначала подготовьте корректное тело статьи. Категория выбирается из существующих записей.

```powershell
$categories = Invoke-RestMethod "$base/categories"
$articleJson = @{
    slug = "demo-$suffix"
    title = 'Проверочная статья'
    subtitle = 'Демонстрация REST API'
    excerpt = 'Временная статья для проверки полного цикла CRUD.'
    content = '## Проверка API' + "`n`n" + 'Материал создан для демонстрации сохранения в PostgreSQL.'
    image = $null
    region = 'world'
    spoiler = $false
    sourceUrl = 'https://example.test/reference'
    categoryId = [int]$categories[0].id
} | ConvertTo-Json -Depth 5
$articleBytes = [Text.Encoding]::UTF8.GetBytes($articleJson)
```

Одинаковое тело используется с разными уровнями доступа.

```powershell
# Без токена ожидается 401.
try {
    Invoke-RestMethod "$base/articles" -Method Post -ContentType $jsonType -Body $articleBytes
} catch {
    [int]$_.Exception.Response.StatusCode
}

# С токеном обычного пользователя ожидается 403.
try {
    Invoke-RestMethod "$base/articles" -Method Post -ContentType $jsonType `
        -Headers $readerHeaders -Body $articleBytes
} catch {
    [int]$_.Exception.Response.StatusCode
}
```

### Создание, чтение, изменение и удаление

```powershell
# POST от admin — 201. ID выдаёт сервер.
$created = Invoke-RestMethod "$base/articles" -Method Post -ContentType $jsonType `
    -Headers $adminHeaders -Body $articleBytes
$articleId = [int]$created.id

# GET — 200. Ответ содержит category, author и _count.comments.
Invoke-RestMethod "$base/articles/$articleId"

# PATCH — 200. Изменяется только заголовок.
$patchJson = @{ title = 'Заголовок после правки' } | ConvertTo-Json
Invoke-RestMethod "$base/articles/$articleId" -Method Patch -ContentType $jsonType `
    -Headers $adminHeaders -Body ([Text.Encoding]::UTF8.GetBytes($patchJson))
Invoke-RestMethod "$base/articles/$articleId" | Select-Object id, title

# Читатель добавляет комментарий — 201.
$commentJson = @{ body = 'Проверка связанного обсуждения.' } | ConvertTo-Json
Invoke-RestMethod "$base/articles/$articleId/comments" -Method Post -ContentType $jsonType `
    -Headers $readerHeaders -Body ([Text.Encoding]::UTF8.GetBytes($commentJson))
Invoke-RestMethod "$base/articles/$articleId/comments"

# DELETE от admin — 200. Связанные комментарии удаляются каскадно.
Invoke-RestMethod "$base/articles/$articleId" -Method Delete -Headers $adminHeaders

# Повторный GET после удаления — 404.
try {
    Invoke-RestMethod "$base/articles/$articleId"
} catch {
    [int]$_.Exception.Response.StatusCode
}
```

Эти блоки демонстрируют связанный запрос, регистрацию, login, JWT, отказы 401/403 и полный CRUD. Дополнительные негативные сценарии, включая подмену автора, конфликт slug и чужой комментарий, находятся в интеграционных тестах.

## Автоматические проверки

Оставьте PostgreSQL запущенным через `npm start` либо внешнюю службу. В другом терминале из корня проекта выполните команды.

```powershell
npm run check
npm test
npm audit
```

`check` проверяет синтаксис JavaScript, файлы изображений и внутренние ссылки. `npm test` запускает 27 проверок — 19 интеграционных и 8 проверок справочника. Интеграционные тесты создают отдельную случайно названную базу `oneshot_test_*`, применяют миграции и удаляют только свою тестовую базу после завершения.

Проверяются регистрация, bcrypt, JWT, cookie, CRUD, связи, запрет подмены владельца, 400/401/403/404/409/500 и каскадное удаление. Тесты энциклопедии проверяют ссылки, изображения, спойлеры, сочетания и алгоритм пяти ламп.

При внешнем PostgreSQL тестовой учётной записи нужно право CREATEDB. Его может отдельно выдать администратор базы командой `ALTER ROLE oneshot CREATEDB;`. Для обычной работы вики это право не требуется.

## Архитектура и файлы

Путь защищённого запроса — Express route, middleware, controller, service, Prisma Client, PostgreSQL. Контроллер работает с HTTP, а сервис выполняет операции над данными.

| Файл или каталог | Назначение |
| --- | --- |
| `src/server.js` | Запуск HTTP-сервера |
| `src/app.js` | Express, JSON, Helmet, API и статические файлы |
| `src/routes/api.js` | Все HTTP-маршруты и цепочки проверок |
| `src/controllers` | Входные параметры и HTTP-ответы |
| `src/services` | Работа со статьями, пользователями и комментариями |
| `src/middleware` | JWT, роли, Zod и общий обработчик ошибок |
| `src/config` | Prisma-подключение и конфигурация |
| `prisma/schema.prisma` | Модели, ключи и индексы |
| `prisma/migrations` | SQL-версии структуры БД |
| `prisma/seed.js`, `prisma/seed-sync.js` | Начальные данные и сохранение ручных правок |
| `prisma/content.js`, `prisma/expanded` | Исходное наполнение энциклопедии |
| `public/app.js` | Состояние браузерного клиента, маршрутизация, API и события |
| `public/article-view.js`, `public/catalog-view.js` | Статьи и каталоги |
| `public/library.js` | Поиск, связанные страницы и разбор спойлеров |
| `public/factory-helper.js` | Алгоритм головоломки пяти ламп |
| `public/index.html`, `public/*.css`, `public/assets` | Разметка, оформление и изображения |
| `scripts/start-local.js`, `scripts/setup.js` | Локальный запуск и создание настроек |
| `tests` | HTTP-проверки и проверки содержимого |
| `docs` | ER-схема, отчёт, презентация и разбор исходников |

## Возможности и ограничения

Публичный сайт содержит категории, поиск по тексту и альтернативным именам, региональные фильтры, закладки, историю, обсуждения и редактор. Начальный каталог содержит 129 страниц в десяти разделах и 21 сочетание предметов. Это число меняется при работе редактора.

Для решения пяти ламп клиент фильтрует 1024 возможные последовательности по ответам игрока. Поздние статьи и отдельные фрагменты можно скрывать. Спойлеры являются настройкой чтения, сами данные остаются публичными.

Категории читаются через API. Основной CRUD относится к статье. API обсуждения возвращает первые 200 сообщений статьи. Поиск использует текстовые фильтры Prisma; отдельный поисковый движок не подключён.

Повторное наполнение сохраняет ручные правки через сравнение контрольных сумм и создаёт локальные копии статей в `.local/backups`. Эти копии не являются полной резервной копией базы PostgreSQL.

Подробный [разбор проекта](docs/PROJECT_GUIDE.md) и [указатель функций](docs/CODE_MAP.md) помогают подготовиться к вопросам. Презентация доступна в [PowerPoint](docs/presentation.pptx) и [PDF](docs/presentation.pdf). Отчёт Word и его PDF находятся в `docs`.

Игровые материалы относятся к OneShot и его правообладателям. Проект учебный и фанатский. Ссылки на сведения находятся в статьях и [исследовании](docs/research/index.md).

## Полная документация API

Ниже непосредственно в README описаны все 19 реализованных операций. Отдельная версия справочника находится в [docs/API.md](docs/API.md). ID, даты, адреса example.test и токены в JSON-примерах условные. В реальном вызове используйте значения, выданные вашей установкой.

Базовый адрес: http://127.0.0.1:3000. Все API-ответы — JSON. Примеры используют условные ID, даты и токен; фактические значения выдаёт сервер. Подробное разграничение ролей — в README.

### Общие правила

- Для запросов с телом: Content-Type: application/json. Для GET и DELETE тело не требуется.
- Для защищённых маршрутов: Authorization: Bearer <JWT> либо cookie session, полученная при входе. Браузер использует cookie автоматически.
- Авторизация исполняется перед изменением ресурса. Роль читается из БД; доверять роли, переданной клиентом, нельзя.
- В примерах нет passwordHash: он не возвращается ни в профиле, ни во вложенных авторах.
- В POST/PATCH поля проверяются строго, лишние поля дают 400. Ввод не подставляется в SQL.
- Запросы на изменение с чужим заголовком Origin получают 403.
- На вход и регистрацию действует общий лимит 40 запросов на IP за 15 минут; при превышении возвращается 429.
- Ошибка 500 маскирует внутренние детали. Неизвестный маршрут /api/... возвращает JSON 404.
- Код 413 означает превышение лимита JSON-тела 100 КБ.

Пример ошибки:

```json
{
  "error": "Проверьте заполненные поля.",
  "details": [
    {
      "field": "title",
      "message": "Too small: expected string to have >=2 characters"
    }
  ]
}
```

### Поля статьи

| Поле | Правило |
| --- | --- |
| slug | 1–80 символов; строчные латинские буквы/цифры и одиночные дефисы |
| title | 2–100 символов |
| subtitle | 1–100 символов |
| excerpt | 10–500 символов |
| content | 20–50000 символов, Markdown |
| image | Необязательное; null либо /assets/имя.png (также jpg/webp/svg) |
| region | world, barrens, glen, refuge, tower |
| spoiler | Только boolean |
| sourceUrl | HTTPS URL, до 1000 символов |
| categoryId | Положительное целое число; существующая категория |
| sources | Необязательный массив до 20 объектов {url, title}; HTTPS URL до 1000 символов, заголовок 1–160 |
| aliases | Необязательный массив до 50 строк по 1–100 символов; сервер приводит к нижнему регистру |
| tags | Необязательный массив до 20 строк по 1–50 символов |

При создании image, sources, aliases и tags необязательны; остальные поля обязательны. При PATCH обязателен хотя бы один разрешённый ключ. authorId/userId/id/createdAt/role/seedHash передать нельзя. seedHash служит для безопасной синхронизации начального наполнения и в API не возвращается. Markdown очищается DOMPurify перед отображением.

### Маршруты

#### GET /api/health

Проверка сервера и БД.

**Доступ:** guest.

**Параметры:** Нет.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "status": "ok",
  "database": "PostgreSQL",
  "application": "oneshot-wiki"
}
```

**Типичные ошибки:** 500 — соединение с БД недоступно. Для всех маршрутов возможна 500 при внутреннем сбое.

#### GET /api/catalog/stats

Размер каталога, включая скрытые страницы.

**Доступ:** guest.

**Параметры:** Нет.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "total": 1,
  "hidden": 0,
  "categories": [
    {
      "id": 1,
      "slug": "characters",
      "name": "Персонажи",
      "description": "Те, ради кого стоит остановиться и поговорить.",
      "_count": {
        "articles": 1
      },
      "visible": 1,
      "hidden": 0
    }
  ]
}
```

**Типичные ошибки:** 500 — внутренняя ошибка БД. Для всех маршрутов возможна 500 при внутреннем сбое.

#### GET /api/recipes

Сочетания и применение предметов.

**Доступ:** guest.

**Параметры:** Нет.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "items": [
    {
      "inputs": [
        "Камера",
        "Отвёртка"
      ],
      "result": "Линза",
      "slug": "lens",
      "region": "barrens",
      "note": ""
    }
  ]
}
```

**Типичные ошибки:** 500 — внутренняя ошибка. Для всех маршрутов возможна 500 при внутреннем сбое.

Справочные игровые данные. Текущее наполнение содержит 21 сочетание. Этот endpoint не изменяет инвентарь пользователя.

#### POST /api/auth/register

Регистрация.

**Доступ:** guest.

**Параметры:** В теле: name — 2–50 символов; email — корректный адрес до 254 символов; password — 10–72 символа, не более 72 байт UTF-8. Дополнительные поля запрещены.

**Заголовки:** Accept: application/json; Content-Type: application/json.

**Request Body:**

```json
{
  "name": "Читатель",
  "email": "reader@example.test",
  "password": "My-own-password-123"
}
```

**Успешный ответ:** 201.

```json
{
  "user": {
    "id": 2,
    "name": "Читатель",
    "role": "user",
    "email": "reader@example.test",
    "createdAt": "2026-12-02T00:00:00.000Z"
  },
  "token": "<JWT>"
}
```

**Типичные ошибки:** 400 — поля не прошли проверку; 409 — email занят; 429 — превышен лимит попыток. Для всех маршрутов возможна 500 при внутреннем сбое.

Назначается только роль user. Email приводится к нижнему регистру. Ответ устанавливает HttpOnly-cookie session со сроком 2 часа.

#### POST /api/auth/login

Вход и получение JWT.

**Доступ:** guest.

**Параметры:** В теле: email и password. Дополнительные поля запрещены.

**Заголовки:** Accept: application/json; Content-Type: application/json.

**Request Body:**

```json
{
  "email": "reader@example.test",
  "password": "My-own-password-123"
}
```

**Успешный ответ:** 200.

```json
{
  "user": {
    "id": 2,
    "name": "Читатель",
    "role": "user",
    "email": "reader@example.test",
    "createdAt": "2026-12-02T00:00:00.000Z"
  },
  "token": "<JWT>"
}
```

**Типичные ошибки:** 400 — неверный формат полей; 401 — неверные email/пароль; 429 — превышен лимит попыток. Для всех маршрутов возможна 500 при внутреннем сбое.

JWT также передаётся через Set-Cookie: session=...; HttpOnly; SameSite=Strict; Path=/. В production добавляется Secure.

#### GET /api/auth/me

Текущий пользователь.

**Доступ:** user или admin.

**Параметры:** Нет.

**Заголовки:** Accept: application/json; Authorization: Bearer <JWT> (или cookie session).

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "id": 2,
  "name": "Читатель",
  "role": "user",
  "email": "reader@example.test",
  "createdAt": "2026-12-02T00:00:00.000Z"
}
```

**Типичные ошибки:** 401 — JWT отсутствует, повреждён, истёк или пользователь удалён. Для всех маршрутов возможна 500 при внутреннем сбое.

#### POST /api/auth/logout

Выход в браузере.

**Доступ:** guest.

**Параметры:** Нет.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "message": "Вы вышли из аккаунта."
}
```

**Типичные ошибки:** 403 — запрос с чужого Origin. Для всех маршрутов возможна 500 при внутреннем сбое.

Очищает cookie. Уже выданный Bearer-токен не отзывается и действует до exp.

#### GET /api/categories

Список категорий.

**Доступ:** guest.

**Параметры:** Нет.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
[
  {
    "id": 1,
    "slug": "characters",
    "name": "Персонажи",
    "description": "Те, ради кого стоит остановиться и поговорить."
  }
]
```

**Типичные ошибки:** 500 — внутренняя ошибка БД. Для всех маршрутов возможна 500 при внутреннем сбое.

#### GET /api/categories/:id

Категория по ID.

**Доступ:** guest.

**Параметры:** Path: id — положительное целое число.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "id": 1,
  "slug": "characters",
  "name": "Персонажи",
  "description": "Те, ради кого стоит остановиться и поговорить."
}
```

**Типичные ошибки:** 400 — неверный ID; 404 — категории нет. Для всех маршрутов возможна 500 при внутреннем сбое.

#### GET /api/articles

Список статей, фильтры и поиск.

**Доступ:** guest.

**Параметры:** Query: q — поисковая строка до 100 символов; category — slug категории; region — world/barrens/glen/refuge/tower; tag — точная метка до 50 символов; spoilers — true или false (по умолчанию false); page — целое 1–10000, по умолчанию 1; limit — целое 1–100, по умолчанию 50. Неизвестные параметры отклоняются.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "items": [
    {
      "id": 18,
      "slug": "new-character",
      "title": "Новый персонаж",
      "subtitle": "Запись справочника",
      "excerpt": "Краткое описание персонажа для справочника.",
      "image": "/assets/niko.png",
      "region": "world",
      "spoiler": false,
      "aliases": [
        "niko"
      ],
      "tags": [
        "персонажи"
      ],
      "updatedAt": "2026-12-02T00:00:00.000Z",
      "category": {
        "id": 1,
        "slug": "characters",
        "name": "Персонажи",
        "description": "Те, ради кого стоит остановиться и поговорить."
      },
      "_count": {
        "comments": 0
      }
    }
  ],
  "total": 1,
  "page": 1,
  "pages": 1
}
```

**Типичные ошибки:** 400 — некорректные параметры. Для всех маршрутов возможна 500 при внутреннем сбое.

Пример: /api/articles?q=генератор&region=barrens&spoilers=false&page=1&limit=12. Поиск без учёта регистра в title, subtitle, excerpt и content, а также по точному совпадению aliases в нижнем регистре. Тело статьи в списке не возвращается. Фильтр spoilers — удобство чтения, а не ограничение доступа.

#### GET /api/articles/:id

Статья по ID.

**Доступ:** guest.

**Параметры:** Path: id — положительное целое число.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "id": 18,
  "slug": "new-character",
  "title": "Новый персонаж",
  "subtitle": "Запись справочника",
  "excerpt": "Краткое описание персонажа для справочника.",
  "content": "## Кто это\n\nПроверенная информация о персонаже и ссылка на источник.",
  "image": "/assets/niko.png",
  "region": "world",
  "spoiler": false,
  "sourceUrl": "https://oneshot.wiki.gg/wiki/Niko",
  "categoryId": 1,
  "sources": [
    {
      "url": "https://oneshot.wiki.gg/wiki/Niko",
      "title": "OneShot Wiki · Niko"
    }
  ],
  "aliases": [
    "niko"
  ],
  "tags": [
    "персонажи"
  ],
  "authorId": 1,
  "createdAt": "2026-12-02T00:00:00.000Z",
  "updatedAt": "2026-12-02T00:00:00.000Z",
  "category": {
    "id": 1,
    "slug": "characters",
    "name": "Персонажи",
    "description": "Те, ради кого стоит остановиться и поговорить."
  },
  "author": {
    "id": 1,
    "name": "Хранитель",
    "role": "admin"
  },
  "_count": {
    "comments": 0
  }
}
```

**Типичные ошибки:** 400 — неверный ID; 404 — статьи нет. Для всех маршрутов возможна 500 при внутреннем сбое.

Prisma include возвращает category, author (только id/name/role), _count.comments.

#### GET /api/articles/by-slug/:slug

Статья по адресу.

**Доступ:** guest.

**Параметры:** Path: slug — уникальный адрес статьи, например niko.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "id": 18,
  "slug": "new-character",
  "title": "Новый персонаж",
  "subtitle": "Запись справочника",
  "excerpt": "Краткое описание персонажа для справочника.",
  "content": "## Кто это\n\nПроверенная информация о персонаже и ссылка на источник.",
  "image": "/assets/niko.png",
  "region": "world",
  "spoiler": false,
  "sourceUrl": "https://oneshot.wiki.gg/wiki/Niko",
  "categoryId": 1,
  "sources": [
    {
      "url": "https://oneshot.wiki.gg/wiki/Niko",
      "title": "OneShot Wiki · Niko"
    }
  ],
  "aliases": [
    "niko"
  ],
  "tags": [
    "персонажи"
  ],
  "authorId": 1,
  "createdAt": "2026-12-02T00:00:00.000Z",
  "updatedAt": "2026-12-02T00:00:00.000Z",
  "category": {
    "id": 1,
    "slug": "characters",
    "name": "Персонажи",
    "description": "Те, ради кого стоит остановиться и поговорить."
  },
  "author": {
    "id": 1,
    "name": "Хранитель",
    "role": "admin"
  },
  "_count": {
    "comments": 0
  }
}
```

**Типичные ошибки:** 404 — статьи нет. Для всех маршрутов возможна 500 при внутреннем сбое.

#### POST /api/articles

Создать статью.

**Доступ:** admin.

**Параметры:** В теле — поля статьи (правила ниже). Владельца сервер определяет из JWT.

**Заголовки:** Accept: application/json; Content-Type: application/json; Authorization: Bearer <JWT> (или cookie session).

**Request Body:**

```json
{
  "slug": "new-character",
  "title": "Новый персонаж",
  "subtitle": "Запись справочника",
  "excerpt": "Краткое описание персонажа для справочника.",
  "content": "## Кто это\n\nПроверенная информация о персонаже и ссылка на источник.",
  "image": "/assets/niko.png",
  "region": "world",
  "spoiler": false,
  "sourceUrl": "https://oneshot.wiki.gg/wiki/Niko",
  "categoryId": 1
}
```

**Успешный ответ:** 201.

```json
{
  "id": 18,
  "slug": "new-character",
  "title": "Новый персонаж",
  "subtitle": "Запись справочника",
  "excerpt": "Краткое описание персонажа для справочника.",
  "content": "## Кто это\n\nПроверенная информация о персонаже и ссылка на источник.",
  "image": "/assets/niko.png",
  "region": "world",
  "spoiler": false,
  "sourceUrl": "https://oneshot.wiki.gg/wiki/Niko",
  "categoryId": 1,
  "sources": [
    {
      "url": "https://oneshot.wiki.gg/wiki/Niko",
      "title": "OneShot Wiki · Niko"
    }
  ],
  "aliases": [
    "niko"
  ],
  "tags": [
    "персонажи"
  ],
  "authorId": 1,
  "createdAt": "2026-12-02T00:00:00.000Z",
  "updatedAt": "2026-12-02T00:00:00.000Z",
  "category": {
    "id": 1,
    "slug": "characters",
    "name": "Персонажи",
    "description": "Те, ради кого стоит остановиться и поговорить."
  },
  "author": {
    "id": 1,
    "name": "Хранитель",
    "role": "admin"
  },
  "_count": {
    "comments": 0
  }
}
```

**Типичные ошибки:** 400 — неверные поля или categoryId; 401 — нет JWT; 403 — роль user; 409 — slug занят. Для всех маршрутов возможна 500 при внутреннем сбое.

#### PATCH /api/articles/:id

Изменить статью.

**Доступ:** admin.

**Параметры:** Path: id. В теле — любое непустое подмножество разрешённых полей статьи.

**Заголовки:** Accept: application/json; Content-Type: application/json; Authorization: Bearer <JWT> (или cookie session).

**Request Body:**

```json
{
  "title": "Исправленное название"
}
```

**Успешный ответ:** 200.

```json
{
  "id": 18,
  "slug": "new-character",
  "title": "Исправленное название",
  "subtitle": "Запись справочника",
  "excerpt": "Краткое описание персонажа для справочника.",
  "content": "## Кто это\n\nПроверенная информация о персонаже и ссылка на источник.",
  "image": "/assets/niko.png",
  "region": "world",
  "spoiler": false,
  "sourceUrl": "https://oneshot.wiki.gg/wiki/Niko",
  "categoryId": 1,
  "sources": [
    {
      "url": "https://oneshot.wiki.gg/wiki/Niko",
      "title": "OneShot Wiki · Niko"
    }
  ],
  "aliases": [
    "niko"
  ],
  "tags": [
    "персонажи"
  ],
  "authorId": 1,
  "createdAt": "2026-12-02T00:00:00.000Z",
  "updatedAt": "2026-12-02T00:00:00.000Z",
  "category": {
    "id": 1,
    "slug": "characters",
    "name": "Персонажи",
    "description": "Те, ради кого стоит остановиться и поговорить."
  },
  "author": {
    "id": 1,
    "name": "Хранитель",
    "role": "admin"
  },
  "_count": {
    "comments": 0
  }
}
```

**Типичные ошибки:** 400 — неверные поля, ID или пустое тело; 401 — нет JWT; 403 — роль user; 404 — статьи нет; 409 — slug занят. Для всех маршрутов возможна 500 при внутреннем сбое.

#### DELETE /api/articles/:id

Удалить статью.

**Доступ:** admin.

**Параметры:** Path: id — положительное целое число.

**Заголовки:** Accept: application/json; Authorization: Bearer <JWT> (или cookie session).

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "message": "Статья удалена."
}
```

**Типичные ошибки:** 400 — неверный ID; 401 — нет JWT; 403 — роль user; 404 — статьи нет. Для всех маршрутов возможна 500 при внутреннем сбое.

Связанные комментарии удаляются каскадно по внешнему ключу.

#### GET /api/articles/:id/comments

Читать обсуждение.

**Доступ:** guest.

**Параметры:** Path: id — ID статьи. Возвращаются первые 200 комментариев в порядке создания.

**Заголовки:** Accept: application/json.

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
[
  {
    "id": 1,
    "body": "Полезная заметка.",
    "articleId": 18,
    "authorId": 2,
    "createdAt": "2026-12-02T00:00:00.000Z",
    "updatedAt": "2026-12-02T00:00:00.000Z",
    "author": {
      "id": 2,
      "name": "Читатель",
      "role": "user"
    }
  }
]
```

**Типичные ошибки:** 400 — неверный ID; 404 — статьи нет. Для всех маршрутов возможна 500 при внутреннем сбое.

#### POST /api/articles/:id/comments

Добавить комментарий.

**Доступ:** user или admin.

**Параметры:** Path: id — ID статьи. В теле body — непустая строка до 2000 символов. Дополнительные поля запрещены.

**Заголовки:** Accept: application/json; Content-Type: application/json; Authorization: Bearer <JWT> (или cookie session).

**Request Body:**

```json
{
  "body": "Полезная заметка."
}
```

**Успешный ответ:** 201.

```json
{
  "id": 1,
  "body": "Полезная заметка.",
  "articleId": 18,
  "authorId": 2,
  "createdAt": "2026-12-02T00:00:00.000Z",
  "updatedAt": "2026-12-02T00:00:00.000Z",
  "author": {
    "id": 2,
    "name": "Читатель",
    "role": "user"
  }
}
```

**Типичные ошибки:** 400 — неверный ID/тело; 401 — нет JWT; 404 — статьи нет. Для всех маршрутов возможна 500 при внутреннем сбое.

authorId берётся из JWT. Нельзя передать чужой userId или authorId.

#### PATCH /api/comments/:id

Исправить комментарий.

**Доступ:** автор комментария или admin.

**Параметры:** Path: id — ID комментария. В теле body — непустая строка до 2000 символов.

**Заголовки:** Accept: application/json; Content-Type: application/json; Authorization: Bearer <JWT> (или cookie session).

**Request Body:**

```json
{
  "body": "Исправленная заметка."
}
```

**Успешный ответ:** 200.

```json
{
  "id": 1,
  "body": "Исправленная заметка.",
  "articleId": 18,
  "authorId": 2,
  "createdAt": "2026-12-02T00:00:00.000Z",
  "updatedAt": "2026-12-02T00:00:00.000Z",
  "author": {
    "id": 2,
    "name": "Читатель",
    "role": "user"
  }
}
```

**Типичные ошибки:** 400 — неверный ID/тело; 401 — нет JWT; 403 — комментарий чужой; 404 — комментария нет. Для всех маршрутов возможна 500 при внутреннем сбое.

#### DELETE /api/comments/:id

Удалить комментарий.

**Доступ:** автор комментария или admin.

**Параметры:** Path: id — ID комментария.

**Заголовки:** Accept: application/json; Authorization: Bearer <JWT> (или cookie session).

**Request Body:** не требуется.

**Успешный ответ:** 200.

```json
{
  "message": "Комментарий удалён."
}
```

**Типичные ошибки:** 400 — неверный ID; 401 — нет JWT; 403 — комментарий чужой; 404 — комментария нет. Для всех маршрутов возможна 500 при внутреннем сбое.
