# Unify Master: карта проекта и правила повторного использования

> Внутренняя памятка для дальнейшей верстки. Актуализирована 30 сентября 2026 года по фактическому содержимому этой папки.

## 1. Что это за проект

Это Unify Responsive Website Template версии `2.6.0-1` от Htmlstream: большой статический HTML/UI-kit, построенный на Bootstrap 4 и jQuery. Это не приложение с роутером и компонентным runtime, а коллекция законченных HTML-страниц, секций, SCSS/CSS, JS-оберток и локальных сторонних библиотек.

Главный принцип для новых задач: сначала найти максимально близкую готовую страницу или секцию, скопировать ее вместе с точным набором зависимостей и только затем менять контент и оформление. Не воспроизводить существующий компонент с нуля.

### Главное правило наших макетов

При переносе пользовательских макетов, включая Figma, дизайн-система Unify всегда имеет приоритет:

- макет задает структуру экрана, состав данных, тексты и пользовательский сценарий;
- сетка, стили, компоненты, формы, кнопки, таблицы, иконки и состояния берутся из Unify;
- если элемент макета не соответствует готовым решениям Unify, используется ближайший подходящий компонент Unify;
- нестандартные стили макета не копируются только ради пиксельного совпадения;
- собственный CSS добавляется лишь там, где задачу невозможно решить классами и компонентами Unify;
- уникальные контентные материалы (например, фирменный логотип или фотография пользователя) можно брать из макета, если в Unify нет их аналога.

Иными словами: Figma — источник структуры и требований, Unify — главный источник визуального языка и реализации.

Ключевые версии:

- Unify `2.6.0-1` (`package.json`), документация называет релиз `2.6.0`.
- Bootstrap `4.1.3`.
- jQuery `3.2.1` плюс `jquery-migrate`.
- Gulp `3.9.1`, `gulp-sass 3.1.0`, старый Node/Gulp toolchain.
- Основная стилистическая модель: Bootstrap-сетка + глобальные utility-классы `g-*` + компоненты `u-*` + JS-хуки `js-*`.

Размер и состав на момент аудита:

- около 445 МБ в `html/`;
- 910 файлов `.html` всего, включая демонстрации внутри assets/vendor;
- 701 `.scss`, 487 `.css`, 1 574 `.js`;
- 4 360 PNG, 2 920 JPG и 2 375 SVG;
- `mypages/` содержит наш учебный проект `learning-landing/`;
- папка не является Git-репозиторием: `.git` отсутствует;
- автоматических тестов нет; `npm test` намеренно завершается ошибкой.

## 2. Карта верхнего уровня

```text
unify-master/
├── documentation/          # встроенная документация Unify
│   └── index.html
├── html/                   # все рабочие HTML-пакеты и общие assets
├── mypages/                # пустая папка, удобный кандидат для наших страниц
├── psd/                    # логотип PSD и README на внешние исходники
├── changelog.txt           # история релизов
├── gulpfile.js             # legacy-компиляция SCSS
├── package.json            # только старые devDependencies Gulp
├── unify-responsive-website-template.png
└── UNIFY_PROJECT_GUIDE.md  # этот файл
```

Полная исходная документация открывается через `documentation/index.html`. Визуальный каталог всех демо начинается с `html/index.html`.

## 3. Карта `html/`

| Путь | Назначение | Полезный объем страниц без вложенных assets |
|---|---|---:|
| `html/assets/` | Общая дизайн-система, плагины, изображения, SCSS, JS | — |
| `html/unify-main/` | Основной каталог страниц и компонентов; база остальных пакетов | 428 |
| `html/admin-template/` | Админка, дашборды, формы, таблицы, профили | 61 |
| `html/e-commerce/` | Магазин: каталог, карточка, checkout, аккаунт | 45 |
| `html/multipage/` | Тематические многостраничные сайты | 42 |
| `html/one-pages/` | Тематические лендинги | 22 |
| `html/rtl/` | RTL-копии основных пакетов | 109 |
| `html/specialty-pages/` | 404 и coming soon | 3 |
| `html/revolution-slider/` | Индекс премиум-демо Revolution Slider | 1 |
| `html/master-slider/` | Индекс премиум-демо Master Slider | 1 |
| `html/blank-page.html` | минимальный стартовый документ | 1 |
| `html/index.html` | общий showcase/навигация по шаблону | 1 |

Некоторые числа больше реального числа пользовательских экранов из-за служебных showcase-страниц. Всего в дереве также есть HTML-демо шрифтов и vendor-плагинов.

## 4. Где искать готовую страницу

### Unify Main

`html/unify-main/` — первый источник для универсального сайта:

- `home/`: 16 главных страниц — default, corporate, business, creative, portfolio, projects, studio, web-agency, news и другие.
- `pages/`: 80 внутренних страниц. В том числе 12 login, 12 signup, 9 portfolio single, 8 contacts, 4 about, 4 services, 4 profile users, FAQ, pricing, jobs, invoice, terms, cookies и search results.
- `blog/`: 41 шаблон — classic/modern/overlap/background-overlay, masonry, minimal, sidebar/full-width, single article.
- `shortcodes/`: 281 showcase-страница компонентов и секций.
- `misc/`: blank page, boxed/dark themes, стилевые варианты и speed-optimizer example.
- `ajax/`: HTML-фрагменты для portfolio load-more, projects, team и fancybox.

### One Pages

Каждая тема лежит в `html/one-pages/<theme>/index.html` и имеет локальную папку `assets/`:

`accounting`, `agency`, `app`, `architecture`, `business`, `charity`, `construction`, `consulting`, `corporate`, `courses`, `event`, `gym`, `lawyer`, `music`, `photography`, `real-estate`, `restaurant`, `shipping`, `spa`, `travel`, `wedding`.

У `accounting` дополнительно есть `example-with-submenu.html`.

### Multi Pages

- `multipage/marketing/`: home, about, careers, consultants, contacts, help, hire-us, pricing, services, works.
- `multipage/education/`: home, alumni, apply, campus life, contacts, students, events, faculty, programs, research, sign-in.
- `multipage/real-estate/`: home, property grid/list/single, agents, contacts, auth, help, share.
- `multipage/blog-magazine/classic/`: пять home-вариантов и single article.

### E-commerce

`html/e-commerce/` содержит:

- 3 home-варианта;
- category/grid/list с left/right/no sidebar и фильтрами;
- 4 варианта single product, включая video;
- cart/empty cart, wishlist, checkout, order completed;
- login/signup/password recovery;
- account: addresses, orders, payments, wallet, notifications, security;
- contacts, stores, help, gift card, coming soon.

### Admin

`html/admin-template/`:

- `dashboards/` — 4;
- `app-views/` — chat, contacts, file manager, project list, profile и его подразделы;
- `forms/` — 18 showcase-страниц controls/validation;
- `tables/` — 4;
- `layout-settings/` — 5;
- `notifications/` — 4;
- `panels/` — 3;
- `ui-components/`, `metrics/`, `pages/`;
- локальные admin-плагины и компоненты находятся в `admin-template/assets/`.

### Specialty и RTL

- `specialty-pages/404/404-1.html`, `404-2.html`;
- `specialty-pages/coming-soon/page-coming-soon-1.html`;
- `rtl/` — отдельное дерево RTL-страниц; подключает `rtl/assets/css/rtl.css` и RTL vendor overrides. Не пытаться получить полноценный RTL только атрибутом `dir`.

## 5. Каталог компонентов

Главный визуальный каталог — `html/unify-main/shortcodes/index.html`. Поиск вести по именам файлов в `html/unify-main/shortcodes/`.

Базовые UI-компоненты:

- accordions, alerts, badges, blockquotes, box shadows;
- breadcrumbs, buttons, dividers, dropcaps, headings;
- forms и состояния forms;
- icons и social icons;
- lists, labels, tags, pagination, panels, tables;
- tabs (13 вариантов), progress bars, modals;
- images/audio/video/lightbox;
- Google/vector/maps with pins;
- counters, process blocks, on-scroll animations.

Составные блоки страниц:

- banners, hero blocks/content/info, CTA;
- clients, team, users, testimonials, comments;
- news, products, pricing;
- galleries и carousels;
- timelines, countdowns;
- portfolio: сетки 2–6 колонок, full-width, spacing/no-spacing, captions/no-captions, modern, load more/infinite;
- promo: 44 готовых секции;
- footers: classic, modern, maps, contact forms.

Навигация и headers — отдельная особенно богатая группа `shortcodes/headers/` (89 страниц):

- classic header с layouts, alignments, colors, topbars и nav-вариантами;
- static/sticky/absolute/floating/split;
- submenu hover/click/inline/bootstrap;
- mega menus 2–5 columns, products, news, tabs, maps/forms;
- mobile overlay/push/top;
- fullscreen, sidebar и smart headers.

Практический поиск:

```bash
rg --files html/unify-main/shortcodes | rg 'pricing|team|hero|footer'
rg -n 'js-carousel|u-header|u-info' html/unify-main html/one-pages
```

## 6. Общие assets

`html/assets/` — ядро системы:

```text
assets/
├── css/              # скомпилированные Unify CSS
├── figures/          # SVG-фигуры
├── img/              # логотипы, иконки, фоны, карты, preloaders
├── img-temp/         # demo/content images, разложены в том числе по размерам
├── include/
│   ├── ajax/         # серверные/AJAX заготовки
│   ├── nunjucks/     # немного исходных шаблонов и partials
│   ├── php/          # обработчики форм/captcha
│   ├── scss/         # исходная дизайн-система
│   └── svg/          # исходники SVG
├── js/               # HSCore, components, helpers, custom.js
├── media-temp/       # demo audio/video
└── vendor/           # все сторонние библиотеки
```

В `assets/css/` находятся:

- `unify-core.css` — базовые стили элементов;
- `unify-components.css` — `u-*` компоненты и plugin overrides;
- `unify-globals.css` — `g-*` utilities;
- `unify.css` — объединенная сборка;
- `custom.css` — пользовательские переопределения;
- `unify-style-switcher.css` — только demo-инструмент.

Обычно страницы подключают три раздельных файла `unify-core.css`, `unify-components.css`, `unify-globals.css`, затем `custom.css`. Тематические пакеты вместо них могут подключать свой `styles.*.css` и общий `custom.css`. Следовать подключению выбранного исходного шаблона, а не добавлять все CSS одновременно.

## 7. SCSS-архитектура и дизайн-токены

Исходники: `html/assets/include/scss/`.

```text
settings/   # переменные
tools/      # mixins
core/       # стили тегов и базовый core
vendors/    # overrides сторонних библиотек
base/       # базовые u-* компоненты
blocks/     # составные u-* блоки
globals/    # неизменяемые g-* utilities
js/         # состояния, связанные с JS
ie/         # IE-правки
demo/       # только showcase
custom/     # пользовательские additions
```

Entrypoints:

- `unify-core.scss` → `assets/css/unify-core.css`;
- `unify-components.scss` → `unify-components.css`;
- `unify-globals.scss` → `unify-globals.css`;
- `unify.scss` → объединенный `unify.css`;
- `custom.scss` → `custom.css`.

Основные токены в `settings/_variables.scss`:

- primary font: `Open Sans`, базовый размер `14px`;
- secondary font: `Roboto Slab`;
- text/main: `#555`, background: `#fff`;
- primary: `#72c02c`;
- secondary: `#e74b3c`;
- breakpoints: `2xs 446`, `sm 576`, `md 768`, `lg 992`, `xl 1200` px.

Правила namespace:

- `g-*` — атомарные immutable utilities: цвет, фон, margin/padding, font, border, position, size и т. п.; пример `g-mb-20`, `g-color-primary`, `g-py-50--md`.
- `u-*` — Unify-компоненты, часто BEM-подобные; пример `u-header`, `u-btn-primary`, `u-heading-v2`.
- `js-*` — селекторы-инициализаторы JS; стилизовать или переименовывать их без проверки нельзя.
- стандартные Bootstrap-классы (`container`, `row`, `col-*`, `navbar`, `btn`) остаются частью разметки.
- responsive/state modifier у globals имеет двойной дефис: `--sm`, `--md`, `--lg`, `--hover`, `--focus`.

`g-*` классы нельзя переопределять с другим смыслом. Если нужен другой отступ — заменить utility в HTML. Если нужен новый семантический стиль — создать собственный класс в custom SCSS/CSS.

Для смены темы предпочтительно менять SCSS variables и компилировать, а локальные проектные правки держать в `custom.scss`/`custom.css`, не редактируя vendor и скомпилированное ядро без необходимости.

## 8. Тематические стили

Пакеты имеют свои entrypoints:

- e-commerce: `html/e-commerce/assets/scss/styles.e-commerce.scss`;
- admin: `html/admin-template/assets/include/scss/unify-admin.scss`;
- multipage: `styles.multipage-marketing.scss`, `styles.multipage-education.scss`, `styles.multipage-real-estate.scss`, `styles.bm-classic.scss`;
- one-page: `html/one-pages/<theme>/assets/scss/styles.op-<theme>.scss`.

Рядом обычно лежит `_variables.*.scss`, а скомпилированный CSS — в локальном `assets/css/`. Локальные изображения темы тоже нужно брать из ее `assets/img`/`img-temp`, тогда как сторонние библиотеки почти всегда подключаются из общего `html/assets/vendor/`.

## 9. JavaScript-модель

Ядро: `html/assets/js/hs.core.js`, глобальный объект `$.HSCore`.

- `$.HSCore.settings` — общие настройки;
- `$.HSCore.helpers` — вспомогательные функции;
- `$.HSCore.components` — обертки над UI/plugin-компонентами;
- `html/assets/js/custom.js` — проектный JS.

Основные wrappers в `assets/js/components/`: header/navigation, carousel, tabs, popup, dropdown, countdown/counter, charts, datepicker, select, slider, validation, maps, video, scroll animation, sticky block, go-to и другие. Helpers содержат hamburgers, focus state, height calc, hover blocks, file attachments и т. п.

Типовой порядок scripts:

1. jQuery и jquery-migrate;
2. Popper и Bootstrap;
3. только нужные vendor plugins;
4. `hs.core.js`;
5. только нужные HS components/helpers;
6. `custom.js`;
7. inline initialization.

Инициализация обычно разделена:

- `$(document).on('ready', ...)` для carousel/tabs/popup/forms и подобных компонентов;
- `$(window).on('load', ...)` для header, hamburger, mega menu и элементов, зависящих от полной загрузки;
- иногда повторная инициализация responsive-компонента на `resize`.

Компоненту нужны одновременно его HTML/data attributes, vendor CSS/JS, HS wrapper и вызов `.init(...)`. Копирование одной разметки часто даст визуально похожий, но неработающий блок.

## 10. Сторонние библиотеки

Главные пакеты в `html/assets/vendor/`:

- layout/core: Bootstrap, Popper, jQuery, jQuery UI, jQuery Validation;
- navigation: HS Mega Menu, Hamburgers;
- carousel/gallery: Slick, CubePortfolio, Masonry, ImagesLoaded, Fancybox;
- sliders/video/parallax: Revolution Slider, Master Slider, Plyr, DZS Parallaxer, HS bg-video;
- forms: Chosen, Select2, jQuery Filer, maskedinput, image-select;
- maps: GMaps, jVectorMap, EasyPin;
- UI: Custombox, Malihu scrollbar, Typed.js, Circles, Prism;
- icons: Font Awesome, HS icons, Simple Line Icons, Line Icons Pro, Material, ET Line, Themify.

Admin дополнительно имеет собственные плагины в `admin-template/assets/vendor/`, например Chartist, Flatpickr, Bootstrap Select и admin icons.

У многих тематических директорий есть `README.txt` со списком реально используемых CSS/JS. Это удобный dependency manifest при переносе или очистке страницы. Однако пути в README иногда описаны относительно пакета условно; источником истины остается `<head>` и нижний блок `<script>` самой HTML-страницы.

## 11. Сборка и локальный просмотр

Legacy Gulp tasks:

```text
gulp sass               # html/assets/include/scss -> html/assets/css
gulp sass-shop          # e-commerce
gulp sass-blog          # blog-magazine classic
gulp sass-mp-marketing  # multipage marketing
gulp sass-op            # one-pages/accounting (только этот путь задан в gulpfile)
gulp sass-dt            # dark theme
gulp                    # watch + core sass
```

Важно: toolchain 2018 года может не установиться или не запуститься на современном Node из-за Gulp 3/node-sass. Не обновлять зависимости вслепую: сначала решить, сохраняем legacy-сборку или вводим отдельную современную. Пока для небольших задач безопаснее использовать готовый CSS и проектный `custom.css`.

Страницы можно открыть напрямую, но HTTP-сервер надежнее для AJAX, fonts/media и относительных путей:

```bash
python3 -m http.server 8000
```

После этого каталог доступен по `http://localhost:8000/html/`. PHP-обработчики форм через такой сервер не выполняются; для них нужен PHP/server runtime.

## 12. Рабочий алгоритм для новой страницы

1. Определить тип: landing, corporate/content, shop, admin, blog, specialty.
2. Найти ближайшую целую страницу в соответствующем пакете.
3. Найти недостающие секции в `unify-main/shortcodes/` и сравнить несколько вариантов.
4. Копировать структуру с сохранением Bootstrap + `g-*` + `u-*` классов.
5. Перенести все зависимости конкретной секции: CSS, vendor JS, HS wrapper, init-код, data attributes, fonts/icons/images.
6. Пересчитать относительные пути в зависимости от нового расположения файла.
7. Менять контент и композицию; новые стили помещать в локальный/project custom-файл.
8. Удалять demo/style-switcher/show-code только после того, как страница работает.
9. Проверить desktop и ширины около 1200/992/768/576 px, затем мобильный экран меньше 446 px.
10. Проверить console/network: 404 ресурсов, JS errors, внешние Google Fonts/Maps, AJAX/PHP.

Если страницы создаются в корневом `mypages/`, общий asset path будет начинаться как `../html/assets/...`; тематические локальные assets потребуют отдельных относительных путей. Более самодостаточный вариант — создать рабочую подпапку внутри `html/`, но выбор нужно делать единообразно для всего будущего набора страниц.

## 13. Что нельзя терять при копировании

- `meta viewport`, favicon и нужные fonts;
- Bootstrap CSS до Unify/theme CSS;
- icon font CSS для используемых `<i>` классов;
- plugin CSS до тематических/custom styles;
- порядок jQuery → Popper → Bootstrap → plugins → HSCore → components → custom → init;
- совпадение `id`, `href`, `data-target`, `aria-controls`;
- JS hooks `js-*` и data attributes;
- локальные изображения и SVG;
- header initialization и responsive hamburger/mega-menu;
- `alt`, labels, focus states и базовую accessibility-разметку исходника.

## 14. Известные риски и особенности

- Шаблон старый: перед добавлением современного плагина проверять совместимость с jQuery 3.2.1 и Bootstrap 4.1.3.
- Не смешивать Bootstrap 5 markup/API с этим проектом (`data-bs-*` здесь не работает).
- Многие страницы содержат внешние Google Fonts, Maps/API URLs и demo-ссылки `#!`; offline-поведение отличается.
- Premium slider demo media и часть PSD по README могли поставляться отдельными ссылками и отсутствовать локально.
- `img-temp` — демонстрационный контент; для production заменить и оптимизировать.
- `demo/`, style switcher, show-code, preview assets не нужны конечной странице.
- `html/multipage/education/assets/css/styles.multipage-real-estate.css` выглядит как лишняя/ошибочно скопированная сборка; не считать ее education entrypoint.
- В исходниках встречаются опечатки в именах (`veiw`, `elemets`, `attachement`); использовать фактические имена файлов и API.
- Админка сочетает общие и локальные vendor paths; переносить зависимости особенно внимательно.
- В проекте нет линтера, formatter config на верхнем уровне, CI и тестов. Визуальная и браузерная проверка обязательна.

## 15. Быстрые точки входа

- Общий showcase: `html/index.html`
- Документация: `documentation/index.html`
- Минимальная страница: `html/blank-page.html`
- Универсальная главная: `html/unify-main/home/home-default.html`
- Компоненты: `html/unify-main/shortcodes/index.html`
- Headers: `html/unify-main/shortcodes/headers/index.html`
- Portfolio blocks: `html/unify-main/shortcodes/portfolios/index.html`
- Promo blocks: `html/unify-main/shortcodes/promo/index.html`
- Tabs: `html/unify-main/shortcodes/tabs/index.html`
- Магазин: `html/e-commerce/home-page-1.html`
- Админка: `html/admin-template/index.html`
- One-page пример: `html/one-pages/agency/index.html`
- Multi-page пример: `html/multipage/marketing/home-page-1.html`
- Переменные темы: `html/assets/include/scss/settings/_variables.scss`
- Пользовательские стили: `html/assets/include/scss/custom.scss` и `html/assets/css/custom.css`
- JS core/custom: `html/assets/js/hs.core.js`, `html/assets/js/custom.js`

## 16. Правило для будущих изменений этой памятки

После добавления нового набора страниц фиксировать здесь:

- где он лежит и от какого шаблона произошел;
- какие общие и локальные assets использует;
- какие custom styles/scripts были добавлены;
- как его запускать и проверять;
- известные ограничения или нестандартные решения.

Так этот файл остается рабочей памятью проекта, а не разовым обзором исходного шаблона.

## 17. Наши страницы

### Учебный лендинг

- Путь: `mypages/learning-landing/index.html`.
- Назначение: пошаговое обучение верстке от HTML-каркаса до публикации.
- База: Bootstrap и общие стили Unify из `html/assets/`.
- Локальные стили: `mypages/learning-landing/assets/css/custom.css`.
- Конспект и прогресс: `mypages/learning-landing/LEARNING_NOTES.md`.

### Личный кабинет ЭТП

- Рабочий путь: `mypages/etp-dashboard/`.
- Исходный макет: Figma-файл `ONLC — Новый личный кабинет`, экран `35844:44946` («Мой профиль», desktop 1440 px).
- Макет используется для структуры, контента и сценариев, но не как источник CSS.
- Визуальная реализация должна собираться преимущественно из `html/admin-template/` и общих компонентов Unify.
