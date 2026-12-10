# Указатель функций проекта

Индекс сгенерирован по текущим исходникам. В строке «Упоминания» приведены ссылки на места, где имя встречается в коде. Одноимённые функции контроллеров и сервисов различайте по пути модуля. Подробный путь вызовов описан в [учебнике](PROJECT_GUIDE.md).

## src/controllers/articles.controller.js

### list

[Определение в src/controllers/articles.controller.js, строка 2](../src/controllers/articles.controller.js#L2)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### byId

[Определение в src/controllers/articles.controller.js, строка 3](../src/controllers/articles.controller.js#L3)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### bySlug

[Определение в src/controllers/articles.controller.js, строка 4](../src/controllers/articles.controller.js#L4)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### create

[Определение в src/controllers/articles.controller.js, строка 5](../src/controllers/articles.controller.js#L5)

Упоминания вызова — [src/services/articles.service.js, 24](../src/services/articles.service.js#L24), [src/services/auth.service.js, 13](../src/services/auth.service.js#L13), [src/services/comments.service.js, 12](../src/services/comments.service.js#L12), [prisma/seed.js, 13](../prisma/seed.js#L13), [prisma/seed.js, 26](../prisma/seed.js#L26).

### patch

[Определение в src/controllers/articles.controller.js, строка 6](../src/controllers/articles.controller.js#L6)

Упоминания вызова — [src/routes/api.js, 37](../src/routes/api.js#L37), [src/routes/api.js, 41](../src/routes/api.js#L41).

### remove

[Определение в src/controllers/articles.controller.js, строка 7](../src/controllers/articles.controller.js#L7)

Упоминания вызова — [public/app.js, 66](../public/app.js#L66), [public/app.js, 76](../public/app.js#L76), [public/app.js, 372](../public/app.js#L372).

## src/controllers/auth.controller.js

### respond

[Определение в src/controllers/auth.controller.js, строка 4](../src/controllers/auth.controller.js#L4)

Упоминания вызова — [src/controllers/auth.controller.js, 8](../src/controllers/auth.controller.js#L8), [src/controllers/auth.controller.js, 9](../src/controllers/auth.controller.js#L9).

### register

[Определение в src/controllers/auth.controller.js, строка 8](../src/controllers/auth.controller.js#L8)

Упоминания вызова — [src/services/auth.service.js, 11](../src/services/auth.service.js#L11).

### login

[Определение в src/controllers/auth.controller.js, строка 9](../src/controllers/auth.controller.js#L9)

Упоминания вызова — [src/services/auth.service.js, 16](../src/services/auth.service.js#L16).

### me

[Определение в src/controllers/auth.controller.js, строка 10](../src/controllers/auth.controller.js#L10)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### logout

[Определение в src/controllers/auth.controller.js, строка 11](../src/controllers/auth.controller.js#L11)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

## src/controllers/comments.controller.js

### list

[Определение в src/controllers/comments.controller.js, строка 2](../src/controllers/comments.controller.js#L2)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### create

[Определение в src/controllers/comments.controller.js, строка 3](../src/controllers/comments.controller.js#L3)

Упоминания вызова — [src/services/articles.service.js, 24](../src/services/articles.service.js#L24), [src/services/auth.service.js, 13](../src/services/auth.service.js#L13), [src/services/comments.service.js, 12](../src/services/comments.service.js#L12), [prisma/seed.js, 13](../prisma/seed.js#L13), [prisma/seed.js, 26](../prisma/seed.js#L26).

### patch

[Определение в src/controllers/comments.controller.js, строка 4](../src/controllers/comments.controller.js#L4)

Упоминания вызова — [src/routes/api.js, 37](../src/routes/api.js#L37), [src/routes/api.js, 41](../src/routes/api.js#L41).

### remove

[Определение в src/controllers/comments.controller.js, строка 5](../src/controllers/comments.controller.js#L5)

Упоминания вызова — [public/app.js, 66](../public/app.js#L66), [public/app.js, 76](../public/app.js#L76), [public/app.js, 372](../public/app.js#L372).

## src/middleware/auth.js

### requireAuth

[Определение в src/middleware/auth.js, строка 6](../src/middleware/auth.js#L6)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### requireRole

[Определение в src/middleware/auth.js, строка 19](../src/middleware/auth.js#L19)

Упоминания вызова — [src/routes/api.js, 36](../src/routes/api.js#L36), [src/routes/api.js, 37](../src/routes/api.js#L37), [src/routes/api.js, 38](../src/routes/api.js#L38).

### sameOrigin

[Определение в src/middleware/auth.js, строка 24](../src/middleware/auth.js#L24)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

## src/middleware/errors.js

### errorHandler

[Определение в src/middleware/errors.js, строка 4](../src/middleware/errors.js#L4)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

## src/middleware/validate.js

### validate

[Определение в src/middleware/validate.js, строка 4](../src/middleware/validate.js#L4)

Упоминания вызова — [src/routes/api.js, 15](../src/routes/api.js#L15), [src/routes/api.js, 16](../src/routes/api.js#L16), [src/routes/api.js, 33](../src/routes/api.js#L33), [src/routes/api.js, 36](../src/routes/api.js#L36), [src/routes/api.js, 37](../src/routes/api.js#L37), [src/routes/api.js, 40](../src/routes/api.js#L40), [src/routes/api.js, 41](../src/routes/api.js#L41).

### idParam

[Определение в src/middleware/validate.js, строка 11](../src/middleware/validate.js#L11)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### text

[Определение в src/middleware/validate.js, строка 17](../src/middleware/validate.js#L17)

Упоминания вызова — [src/middleware/validate.js, 19](../src/middleware/validate.js#L19), [src/middleware/validate.js, 22](../src/middleware/validate.js#L22), [src/middleware/validate.js, 23](../src/middleware/validate.js#L23), [src/middleware/validate.js, 28](../src/middleware/validate.js#L28), [src/middleware/validate.js, 29](../src/middleware/validate.js#L29), [src/middleware/validate.js, 30](../src/middleware/validate.js#L30), [src/middleware/validate.js, 34](../src/middleware/validate.js#L34), [src/middleware/validate.js, 36](../src/middleware/validate.js#L36), [src/middleware/validate.js, 37](../src/middleware/validate.js#L37).

### passwordLength

[Определение в src/middleware/validate.js, строка 18](../src/middleware/validate.js#L18)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### registerSchema

[Определение в src/middleware/validate.js, строка 19](../src/middleware/validate.js#L19)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### loginSchema

[Определение в src/middleware/validate.js, строка 20](../src/middleware/validate.js#L20)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### patchArticleSchema

[Определение в src/middleware/validate.js, строка 33](../src/middleware/validate.js#L33)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

## src/server.js

### startServer

[Определение в src/server.js, строка 5](../src/server.js#L5)

Упоминания вызова — [src/server.js, 10](../src/server.js#L10), [scripts/start-local.js, 59](../scripts/start-local.js#L59).

## src/services/articles.service.js

### listArticles

[Определение в src/services/articles.service.js, строка 5](../src/services/articles.service.js#L5)

Упоминания вызова — [src/controllers/articles.controller.js, 2](../src/controllers/articles.controller.js#L2).

### getArticle

[Определение в src/services/articles.service.js, строка 18](../src/services/articles.service.js#L18)

Упоминания вызова — [src/controllers/articles.controller.js, 3](../src/controllers/articles.controller.js#L3), [src/controllers/articles.controller.js, 4](../src/controllers/articles.controller.js#L4), [src/services/comments.service.js, 7](../src/services/comments.service.js#L7), [src/services/comments.service.js, 11](../src/services/comments.service.js#L11).

### normalize

[Определение в src/services/articles.service.js, строка 23](../src/services/articles.service.js#L23)

Упоминания вызова — [src/services/articles.service.js, 24](../src/services/articles.service.js#L24), [src/services/articles.service.js, 25](../src/services/articles.service.js#L25), [public/library.js, 16](../public/library.js#L16).

### createArticle

[Определение в src/services/articles.service.js, строка 24](../src/services/articles.service.js#L24)

Упоминания вызова — [src/controllers/articles.controller.js, 5](../src/controllers/articles.controller.js#L5).

### patchArticle

[Определение в src/services/articles.service.js, строка 25](../src/services/articles.service.js#L25)

Упоминания вызова — [src/controllers/articles.controller.js, 6](../src/controllers/articles.controller.js#L6).

### deleteArticle

[Определение в src/services/articles.service.js, строка 26](../src/services/articles.service.js#L26)

Упоминания вызова — [src/controllers/articles.controller.js, 7](../src/controllers/articles.controller.js#L7).

## src/services/auth.service.js

### session

[Определение в src/services/auth.service.js, строка 8](../src/services/auth.service.js#L8)

Упоминания вызова — [src/services/auth.service.js, 14](../src/services/auth.service.js#L14), [src/services/auth.service.js, 21](../src/services/auth.service.js#L21).

### register

[Определение в src/services/auth.service.js, строка 11](../src/services/auth.service.js#L11)

Упоминания вызова — [src/controllers/auth.controller.js, 8](../src/controllers/auth.controller.js#L8).

### login

[Определение в src/services/auth.service.js, строка 16](../src/services/auth.service.js#L16)

Упоминания вызова — [src/controllers/auth.controller.js, 9](../src/controllers/auth.controller.js#L9).

## src/services/comments.service.js

### listComments

[Определение в src/services/comments.service.js, строка 6](../src/services/comments.service.js#L6)

Упоминания вызова — [src/controllers/comments.controller.js, 2](../src/controllers/comments.controller.js#L2).

### createComment

[Определение в src/services/comments.service.js, строка 10](../src/services/comments.service.js#L10)

Упоминания вызова — [src/controllers/comments.controller.js, 3](../src/controllers/comments.controller.js#L3).

### owned

[Определение в src/services/comments.service.js, строка 14](../src/services/comments.service.js#L14)

Упоминания вызова — [src/services/comments.service.js, 21](../src/services/comments.service.js#L21), [src/services/comments.service.js, 25](../src/services/comments.service.js#L25).

### patchComment

[Определение в src/services/comments.service.js, строка 20](../src/services/comments.service.js#L20)

Упоминания вызова — [src/controllers/comments.controller.js, 4](../src/controllers/comments.controller.js#L4).

### deleteComment

[Определение в src/services/comments.service.js, строка 24](../src/services/comments.service.js#L24)

Упоминания вызова — [src/controllers/comments.controller.js, 5](../src/controllers/comments.controller.js#L5).

## public/app.js

### escape

[Определение в public/app.js, строка 14](../public/app.js#L14)

Упоминания вызова — [public/app.js, 73](../public/app.js#L73), [public/app.js, 82](../public/app.js#L82), [public/app.js, 90](../public/app.js#L90), [public/app.js, 92](../public/app.js#L92), [public/app.js, 97](../public/app.js#L97), [public/app.js, 101](../public/app.js#L101), [public/app.js, 134](../public/app.js#L134), [public/app.js, 139](../public/app.js#L139), [public/app.js, 147](../public/app.js#L147), [public/app.js, 152](../public/app.js#L152), [public/app.js, 160](../public/app.js#L160), [public/app.js, 168](../public/app.js#L168), [public/app.js, 248](../public/app.js#L248), [public/app.js, 306](../public/app.js#L306).

### readLocal

[Определение в public/app.js, строка 15](../public/app.js#L15)

Упоминания вызова — [public/app.js, 17](../public/app.js#L17), [public/app.js, 18](../public/app.js#L18), [public/app.js, 19](../public/app.js#L19), [public/app.js, 172](../public/app.js#L172).

### writeLocal

[Определение в public/app.js, строка 16](../public/app.js#L16)

Упоминания вызова — [public/app.js, 119](../public/app.js#L119), [public/app.js, 234](../public/app.js#L234), [public/app.js, 274](../public/app.js#L274), [public/app.js, 285](../public/app.js#L285), [public/app.js, 286](../public/app.js#L286), [public/app.js, 334](../public/app.js#L334).

### state

[Определение в public/app.js, строка 19](../public/app.js#L19)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### icon

[Определение в public/app.js, строка 37](../public/app.js#L37)

Упоминания вызова — [public/app.js, 90](../public/app.js#L90), [public/app.js, 91](../public/app.js#L91), [public/app.js, 96](../public/app.js#L96).

### date

[Определение в public/app.js, строка 38](../public/app.js#L38)

Упоминания вызова — [public/app.js, 139](../public/app.js#L139), [public/article-view.js, 19](../public/article-view.js#L19).

### shortDate

[Определение в public/app.js, строка 39](../public/app.js#L39)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### isAdmin

[Определение в public/app.js, строка 40](../public/app.js#L40)

Упоминания вызова — [public/app.js, 91](../public/app.js#L91), [public/app.js, 139](../public/app.js#L139), [public/app.js, 145](../public/app.js#L145), [public/app.js, 149](../public/app.js#L149), [public/app.js, 156](../public/app.js#L156), [public/article-view.js, 11](../public/article-view.js#L11), [public/catalog-view.js, 46](../public/catalog-view.js#L46).

### sourceTitle

[Определение в public/app.js, строка 41](../public/app.js#L41)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### entries

[Определение в public/app.js, строка 42](../public/app.js#L42)

Упоминания вызова — [public/app.js, 101](../public/app.js#L101), [public/app.js, 152](../public/app.js#L152), [public/catalog-view.js, 49](../public/catalog-view.js#L49).

### api

[Определение в public/app.js, строка 44](../public/app.js#L44)

Упоминания вызова — [public/app.js, 126](../public/app.js#L126), [public/app.js, 176](../public/app.js#L176), [public/app.js, 188](../public/app.js#L188), [public/app.js, 205](../public/app.js#L205), [public/app.js, 265](../public/app.js#L265), [public/app.js, 299](../public/app.js#L299), [public/app.js, 302](../public/app.js#L302), [public/app.js, 310](../public/app.js#L310), [public/app.js, 342](../public/app.js#L342), [public/app.js, 347](../public/app.js#L347), [public/app.js, 351](../public/app.js#L351), [public/app.js, 355](../public/app.js#L355), [public/app.js, 378](../public/app.js#L378).

### toast

[Определение в public/app.js, строка 62](../public/app.js#L62)

Упоминания вызова — [public/app.js, 239](../public/app.js#L239), [public/app.js, 265](../public/app.js#L265), [public/app.js, 278](../public/app.js#L278), [public/app.js, 289](../public/app.js#L289), [public/app.js, 302](../public/app.js#L302), [public/app.js, 310](../public/app.js#L310), [public/app.js, 319](../public/app.js#L319), [public/app.js, 343](../public/app.js#L343), [public/app.js, 348](../public/app.js#L348), [public/app.js, 352](../public/app.js#L352), [public/app.js, 356](../public/app.js#L356), [public/app.js, 361](../public/app.js#L361).

### openModal

[Определение в public/app.js, строка 68](../public/app.js#L68)

Упоминания вызова — [public/app.js, 142](../public/app.js#L142), [public/app.js, 145](../public/app.js#L145), [public/app.js, 152](../public/app.js#L152), [public/app.js, 248](../public/app.js#L248), [public/app.js, 306](../public/app.js#L306), [public/app.js, 312](../public/app.js#L312).

### modalHeader

[Определение в public/app.js, строка 73](../public/app.js#L73)

Упоминания вызова — [public/app.js, 142](../public/app.js#L142), [public/app.js, 145](../public/app.js#L145), [public/app.js, 152](../public/app.js#L152), [public/app.js, 248](../public/app.js#L248), [public/app.js, 306](../public/app.js#L306), [public/app.js, 312](../public/app.js#L312).

### navigate

[Определение в public/app.js, строка 74](../public/app.js#L74)

Упоминания вызова — [public/app.js, 245](../public/app.js#L245), [public/app.js, 258](../public/app.js#L258), [public/app.js, 269](../public/app.js#L269), [public/app.js, 328](../public/app.js#L328), [public/app.js, 348](../public/app.js#L348).

### breadcrumb

[Определение в public/app.js, строка 81](../public/app.js#L81)

Упоминания вызова — [public/app.js, 157](../public/app.js#L157), [public/app.js, 160](../public/app.js#L160), [public/app.js, 164](../public/app.js#L164), [public/app.js, 168](../public/app.js#L168), [public/article-view.js, 11](../public/article-view.js#L11), [public/catalog-view.js, 46](../public/catalog-view.js#L46), [public/factory-helper.js, 23](../public/factory-helper.js#L23), [public/home-view.js, 13](../public/home-view.js#L13), [public/tools-view.js, 4](../public/tools-view.js#L4), [public/tools-view.js, 12](../public/tools-view.js#L12).

### renderNavigation

[Определение в public/app.js, строка 84](../public/app.js#L84)

Упоминания вызова — [public/app.js, 122](../public/app.js#L122), [public/app.js, 199](../public/app.js#L199), [public/app.js, 237](../public/app.js#L237), [public/app.js, 278](../public/app.js#L278).

### art

[Определение в public/app.js, строка 95](../public/app.js#L95)

Упоминания вызова — [public/app.js, 101](../public/app.js#L101), [public/article-view.js, 23](../public/article-view.js#L23), [public/catalog-view.js, 54](../public/catalog-view.js#L54), [public/home-view.js, 18](../public/home-view.js#L18).

### card

[Определение в public/app.js, строка 99](../public/app.js#L99)

Упоминания вызова — [public/catalog-view.js, 54](../public/catalog-view.js#L54).

### renderHome

[Определение в public/app.js, строка 103](../public/app.js#L103)

Упоминания вызова — [public/app.js, 215](../public/app.js#L215).

### renderCatalog

[Определение в public/app.js, строка 106](../public/app.js#L106)

Упоминания вызова — [public/app.js, 214](../public/app.js#L214), [public/app.js, 216](../public/app.js#L216), [public/app.js, 217](../public/app.js#L217), [public/app.js, 218](../public/app.js#L218), [public/app.js, 219](../public/app.js#L219), [public/app.js, 220](../public/app.js#L220).

### markdown

[Определение в public/app.js, строка 109](../public/app.js#L109)

Упоминания вызова — [public/article-view.js, 20](../public/article-view.js#L20).

### renderArticle

[Определение в public/app.js, строка 112](../public/app.js#L112)

Упоминания вызова — [public/app.js, 207](../public/app.js#L207), [public/app.js, 294](../public/app.js#L294).

### loadComments

[Определение в public/app.js, строка 124](../public/app.js#L124)

Упоминания вызова — [public/app.js, 120](../public/app.js#L120), [public/app.js, 310](../public/app.js#L310), [public/app.js, 352](../public/app.js#L352), [public/app.js, 356](../public/app.js#L356).

### renderComments

[Определение в public/app.js, строка 136](../public/app.js#L136)

Упоминания вызова — [public/app.js, 133](../public/app.js#L133).

### authModal

[Определение в public/app.js, строка 141](../public/app.js#L141)

Упоминания вызова — [public/app.js, 149](../public/app.js#L149), [public/app.js, 262](../public/app.js#L262), [public/app.js, 267](../public/app.js#L267).

### accountModal

[Определение в public/app.js, строка 144](../public/app.js#L144)

Упоминания вызова — [public/app.js, 263](../public/app.js#L263).

### field

[Определение в public/app.js, строка 147](../public/app.js#L147)

Упоминания вызова — [public/app.js, 152](../public/app.js#L152).

### editorModal

[Определение в public/app.js, строка 148](../public/app.js#L148)

Упоминания вызова — [public/app.js, 297](../public/app.js#L297), [public/app.js, 298](../public/app.js#L298), [public/app.js, 299](../public/app.js#L299).

### renderEditor

[Определение в public/app.js, строка 154](../public/app.js#L154)

Упоминания вызова — [public/app.js, 224](../public/app.js#L224).

### renderAbout

[Определение в public/app.js, строка 162](../public/app.js#L162)

Упоминания вызова — [public/app.js, 225](../public/app.js#L225).

### renderNotFound

[Определение в public/app.js, строка 166](../public/app.js#L166)

Упоминания вызова — [public/app.js, 107](../public/app.js#L107), [public/app.js, 226](../public/app.js#L226), [public/app.js, 229](../public/app.js#L229).

### renderMap

[Определение в public/app.js, строка 170](../public/app.js#L170)

Упоминания вызова — [public/app.js, 221](../public/app.js#L221).

### renderFactory

[Определение в public/app.js, строка 171](../public/app.js#L171)

Упоминания вызова — [public/app.js, 223](../public/app.js#L223), [public/app.js, 283](../public/app.js#L283), [public/app.js, 284](../public/app.js#L284), [public/app.js, 285](../public/app.js#L285), [public/app.js, 286](../public/app.js#L286), [public/app.js, 335](../public/app.js#L335).

### renderRecipes

[Определение в public/app.js, строка 175](../public/app.js#L175)

Упоминания вызова — [public/app.js, 222](../public/app.js#L222), [public/app.js, 282](../public/app.js#L282).

### refreshIndex

[Определение в public/app.js, строка 179](../public/app.js#L179)

Упоминания вызова — [public/app.js, 302](../public/app.js#L302), [public/app.js, 348](../public/app.js#L348), [public/app.js, 380](../public/app.js#L380).

### allArticles

[Определение в public/app.js, строка 184](../public/app.js#L184)

Упоминания вызова — [public/app.js, 180](../public/app.js#L180), [public/app.js, 211](../public/app.js#L211).

### renderRoute

[Определение в public/app.js, строка 195](../public/app.js#L195)

Упоминания вызова — [public/app.js, 78](../public/app.js#L78), [public/app.js, 238](../public/app.js#L238), [public/app.js, 265](../public/app.js#L265), [public/app.js, 302](../public/app.js#L302), [public/app.js, 343](../public/app.js#L343), [public/app.js, 380](../public/app.js#L380).

### setSpoilers

[Определение в public/app.js, строка 232](../public/app.js#L232)

Упоминания вызова — [public/app.js, 280](../public/app.js#L280), [public/app.js, 281](../public/app.js#L281), [public/app.js, 361](../public/app.js#L361).

### updateQuery

[Определение в public/app.js, строка 241](../public/app.js#L241)

Упоминания вызова — [public/app.js, 313](../public/app.js#L313), [public/app.js, 314](../public/app.js#L314), [public/app.js, 315](../public/app.js#L315), [public/app.js, 316](../public/app.js#L316), [public/app.js, 329](../public/app.js#L329), [public/app.js, 376](../public/app.js#L376).

### confirmDelete

[Определение в public/app.js, строка 247](../public/app.js#L247)

Упоминания вызова — [public/app.js, 300](../public/app.js#L300), [public/app.js, 308](../public/app.js#L308).

## public/article-view.js

### articleMarkdown

[Определение в public/article-view.js, строка 3](../public/article-view.js#L3)

Упоминания вызова — [public/app.js, 110](../public/app.js#L110).

### renderArticleView

[Определение в public/article-view.js, строка 8](../public/article-view.js#L8)

Упоминания вызова — [public/app.js, 116](../public/app.js#L116).

## public/catalog-view.js

### renderCatalogView

[Определение в public/catalog-view.js, строка 3](../public/catalog-view.js#L3)

Упоминания вызова — [public/app.js, 107](../public/app.js#L107).

## public/factory-helper.js

### allPatterns

[Определение в public/factory-helper.js, строка 2](../public/factory-helper.js#L2)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### matches

[Определение в public/factory-helper.js, строка 3](../public/factory-helper.js#L3)

Упоминания вызова — [public/factory-helper.js, 4](../public/factory-helper.js#L4), [public/factory-helper.js, 11](../public/factory-helper.js#L11).

### candidatesFor

[Определение в public/factory-helper.js, строка 4](../public/factory-helper.js#L4)

Упоминания вызова — [public/app.js, 284](../public/app.js#L284), [public/app.js, 333](../public/app.js#L333), [public/factory-helper.js, 20](../public/factory-helper.js#L20).

### suggestGuess

[Определение в public/factory-helper.js, строка 5](../public/factory-helper.js#L5)

Упоминания вызова — [public/app.js, 284](../public/app.js#L284).

### validAttempt

[Определение в public/factory-helper.js, строка 17](../public/factory-helper.js#L17)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### renderFactoryHelper

[Определение в public/factory-helper.js, строка 18](../public/factory-helper.js#L18)

Упоминания вызова — [public/app.js, 173](../public/app.js#L173).

## public/home-view.js

### renderHomeView

[Определение в public/home-view.js, строка 3](../public/home-view.js#L3)

Упоминания вызова — [public/app.js, 104](../public/app.js#L104).

## public/item-icons.js

### itemIcon

[Определение в public/item-icons.js, строка 36](../public/item-icons.js#L36)

Упоминания вызова — [public/app.js, 96](../public/app.js#L96).

## public/library.js

### normal

[Определение в public/library.js, строка 16](../public/library.js#L16)

Упоминания вызова — [public/library.js, 21](../public/library.js#L21), [public/library.js, 22](../public/library.js#L22), [public/library.js, 26](../public/library.js#L26), [public/library.js, 27](../public/library.js#L27).

### ruForm

[Определение в public/library.js, строка 17](../public/library.js#L17)

Упоминания вызова — [public/library.js, 18](../public/library.js#L18), [public/library.js, 19](../public/library.js#L19).

### pageCount

[Определение в public/library.js, строка 18](../public/library.js#L18)

Упоминания вызова — [public/catalog-view.js, 52](../public/catalog-view.js#L52), [public/home-view.js, 13](../public/home-view.js#L13).

### entryCount

[Определение в public/library.js, строка 19](../public/library.js#L19)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

### matchesArticle

[Определение в public/library.js, строка 20](../public/library.js#L20)

Упоминания вызова — [public/catalog-view.js, 28](../public/catalog-view.js#L28), [public/catalog-view.js, 37](../public/catalog-view.js#L37).

### searchRank

[Определение в public/library.js, строка 25](../public/library.js#L25)

Упоминания вызова — [public/library.js, 30](../public/library.js#L30).

### sortArticles

[Определение в public/library.js, строка 29](../public/library.js#L29)

Упоминания вызова — [public/catalog-view.js, 38](../public/catalog-view.js#L38).

### visibleArticles

[Определение в public/library.js, строка 32](../public/library.js#L32)

Упоминания вызова — [public/app.js, 181](../public/app.js#L181), [public/app.js, 236](../public/app.js#L236).

### categoryCounts

[Определение в public/library.js, строка 33](../public/library.js#L33)

Упоминания вызова — [public/app.js, 91](../public/app.js#L91).

### relatedArticles

[Определение в public/library.js, строка 37](../public/library.js#L37)

Упоминания вызова — [public/article-view.js, 17](../public/article-view.js#L17).

### splitSpoilers

[Определение в public/library.js, строка 41](../public/library.js#L41)

Упоминания вызова — [public/article-view.js, 5](../public/article-view.js#L5).

## public/tools-view.js

### mapView

[Определение в public/tools-view.js, строка 1](../public/tools-view.js#L1)

Упоминания вызова — [public/app.js, 170](../public/app.js#L170).

### recipesView

[Определение в public/tools-view.js, строка 7](../public/tools-view.js#L7)

Упоминания вызова — [public/app.js, 177](../public/app.js#L177).

## scripts/build-research-index.js

### sources

[Определение в scripts/build-research-index.js, строка 3](../scripts/build-research-index.js#L3)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

## scripts/check.js

### walk

[Определение в scripts/check.js, строка 7](../scripts/check.js#L7)

Упоминания вызова — [scripts/check.js, 10](../scripts/check.js#L10), [scripts/check.js, 13](../scripts/check.js#L13).

### slugs

[Определение в scripts/check.js, строка 19](../scripts/check.js#L19)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

## scripts/generate-api-docs.js

### json

[Определение в scripts/generate-api-docs.js, строка 32](../scripts/generate-api-docs.js#L32)

Упоминания вызова — [src/app.js, 12](../src/app.js#L12), [src/app.js, 14](../src/app.js#L14), [src/app.js, 22](../src/app.js#L22), [src/controllers/articles.controller.js, 2](../src/controllers/articles.controller.js#L2), [src/controllers/articles.controller.js, 3](../src/controllers/articles.controller.js#L3), [src/controllers/articles.controller.js, 4](../src/controllers/articles.controller.js#L4), [src/controllers/articles.controller.js, 5](../src/controllers/articles.controller.js#L5), [src/controllers/articles.controller.js, 6](../src/controllers/articles.controller.js#L6), [src/controllers/articles.controller.js, 7](../src/controllers/articles.controller.js#L7), [src/controllers/auth.controller.js, 6](../src/controllers/auth.controller.js#L6), [src/controllers/auth.controller.js, 10](../src/controllers/auth.controller.js#L10), [src/controllers/auth.controller.js, 11](../src/controllers/auth.controller.js#L11), [src/controllers/comments.controller.js, 2](../src/controllers/comments.controller.js#L2), [src/controllers/comments.controller.js, 3](../src/controllers/comments.controller.js#L3).

### sections

[Определение в scripts/generate-api-docs.js, строка 34](../scripts/generate-api-docs.js#L34)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

## scripts/open-local.js

### probe

[Определение в scripts/open-local.js, строка 12](../scripts/open-local.js#L12)

Упоминания вызова — [scripts/open-local.js, 16](../scripts/open-local.js#L16), [scripts/open-local.js, 22](../scripts/open-local.js#L22).

## scripts/setup.js

### setup

[Определение в scripts/setup.js, строка 5](../scripts/setup.js#L5)

Упоминания вызова — [scripts/open-local.js, 7](../scripts/open-local.js#L7), [scripts/setup.js, 15](../scripts/setup.js#L15), [scripts/start-local.js, 8](../scripts/start-local.js#L8).

## scripts/start-local.js

### run

[Определение в scripts/start-local.js, строка 22](../scripts/start-local.js#L22)

Упоминания вызова — [scripts/start-local.js, 55](../scripts/start-local.js#L55), [scripts/start-local.js, 56](../scripts/start-local.js#L56), [scripts/start-local.js, 57](../scripts/start-local.js#L57).

### stop

[Определение в scripts/start-local.js, строка 30](../scripts/start-local.js#L30)

Упоминания вызова — [scripts/start-local.js, 37](../scripts/start-local.js#L37), [scripts/start-local.js, 62](../scripts/start-local.js#L62), [scripts/start-local.js, 66](../scripts/start-local.js#L66).

## prisma/content.js

### articles

[Определение в prisma/content.js, строка 21](../prisma/content.js#L21)

Упоминания вызова — запуск через библиотеку/обработчик или отдельный сценарий.

## prisma/seed-sync.js

### legacyHash

[Определение в prisma/seed-sync.js, строка 3](../prisma/seed-sync.js#L3)

Упоминания вызова — [prisma/seed-sync.js, 11](../prisma/seed-sync.js#L11).

### contentHash

[Определение в prisma/seed-sync.js, строка 6](../prisma/seed-sync.js#L6)

Упоминания вызова — [prisma/seed-sync.js, 11](../prisma/seed-sync.js#L11), [prisma/seed.js, 25](../prisma/seed.js#L25).

### canRefreshSeed

[Определение в prisma/seed-sync.js, строка 10](../prisma/seed-sync.js#L10)

Упоминания вызова — [prisma/seed.js, 27](../prisma/seed.js#L27).

## Обработчики событий

В public/app.js блоки document.addEventListener обрабатывают click, submit, keydown и change. window.popstate вызывает renderRoute.

## Неисполняемые данные

prisma/content.js и prisma/expanded/*.js задают исходные статьи и сочетания. Они подключаются из seed, API рецептов, скриптов и тестов. public/*.css задают внешний вид, public/index.html — каркас публичной страницы.
