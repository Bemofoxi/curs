# REST API OneShot

Базовый адрес: http://127.0.0.1:3000. Все API-ответы — JSON. Примеры используют условные ID, даты и токен; фактические значения выдаёт сервер. Подробное разграничение ролей — в README.

## Общие правила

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

## Поля статьи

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

## Маршруты

### GET /api/health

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

### GET /api/catalog/stats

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

### GET /api/recipes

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

### POST /api/auth/register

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

### POST /api/auth/login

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

### GET /api/auth/me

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

### POST /api/auth/logout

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

### GET /api/categories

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

### GET /api/categories/:id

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

### GET /api/articles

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

### GET /api/articles/:id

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

### GET /api/articles/by-slug/:slug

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

### POST /api/articles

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

### PATCH /api/articles/:id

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

### DELETE /api/articles/:id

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

### GET /api/articles/:id/comments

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

### POST /api/articles/:id/comments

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

### PATCH /api/comments/:id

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

### DELETE /api/comments/:id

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

