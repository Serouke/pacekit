# PaceKit

PaceKit рассчитывает темп, скорость и время прохождения контрольных отметок для дистанций от 100 м до 100 км. Для примера выберите 10 км, задайте 50 минут и шаг 5 км. На середине дистанции нужно увидеть на часах 25 минут.

[Краткий отчёт](REPORT.md) · [Пайплайн](.github/workflows/ci.yml) · [Документация](website/docs/intro.md)

![Калькулятор PaceKit с планом на 10 км](evidence/pacekit.png)

## Запуск

Нужны Node.js 24 и npm. Для локального сервера нужен Python 3, для браузерных тестов ещё и Chrome. В PowerShell вместо `npm` можно использовать `npm.cmd`.

```bash
npm ci
npm run build
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Откройте [локальное приложение](http://127.0.0.1:4173/). Для запуска без сервера достаточно открыть собранный файл `dist/index.html`.

## Проверки

```bash
npm run lint
npm test
npm run build
npm run smoke
```

Остановите локальный сервер перед `npm run smoke`. Playwright сам занимает порт 4173. Команда `npm run test:ci` дополнительно сохраняет результаты в формате JUnit.

## Документация

```bash
npm --prefix website ci
npm run docs
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Сайт Docusaurus доступен по адресу [localhost:4173/docs/](http://localhost:4173/docs/). Собирайте документацию после приложения, поскольку `npm run build` очищает `dist/`. В `website/minifier` находится локальный адаптер, через который Docusaurus и html-webpack-plugin используют ESM-пакет `html-minifier`. Версии зависимостей зафиксированы в двух lock-файлах.

## GitHub Actions

[Основной workflow](.github/workflows/ci.yml) выбирает задания по [правилам](scripts/plan.js), вызывает [проверки](.github/workflows/quality.yml), затем собирает приложение. Подготовка Node.js вынесена в [composite action](.github/actions/node/action.yml).

| Событие | Что произойдёт |
| --- | --- |
| Push в любую ветку, кроме `master` | Unit-тесты даже при изменении одного README. Ветки `develop`, `feature/*` и `fix/*` получают проверку dev при наличии сборки |
| Pull Request в `master` | Code Quality с аннотациями, unit-тесты для рабочей ветки, проверка test при наличии сборки |
| Push в `master` | Unit-тесты пропускаются. Для новой сборки проверяются dev и test, при включённых Pages публикуется сайт |
| Тег `v1.2.3` | Проверка prod, GitHub Release, архив приложения и список коммитов |
| Ручной запуск из `master` | Выбор dev, test, prod или всех трёх. Публикация при включённых Pages |
| Понедельник, 04:17 UTC | Плановая проверка и сборка без деплоя |

Новая ветка собирается целиком. В последующих коммитах проверяются изменения в `src/`, `website/`, `test/`, `e2e/`, `scripts/`, `.github/`, а также в файлах npm, ESLint и Playwright. Если сравнение коммитов недоступно, выполняется полная сборка.

### Настройки репозитория

В **Settings → Secrets and variables → Actions** доступны переменные и секреты.

| Имя | Тип | Действие |
| --- | --- | --- |
| `PUBLISH_PAGES` | Variable | Значение `true` включает публикацию из `master`. Сначала выберите GitHub Actions в Settings → Pages → Source |
| `FORCE_BUILD` | Variable | Значение `true` отключает фильтр по изменённым файлам |
| `TELEGRAM_BOT_TOKEN` | Secret | Токен бота |
| `TELEGRAM_CHAT_ID` | Secret | Идентификатор чата, в котором запущен бот |

Без обоих секретов сводка доступна только в Actions. Если задан лишь один, задание уведомления сообщит об ошибке. Уведомления не отправляются для Pull Request.

Актуальная версия отображается в шапке приложения, в `version.json` и в сводке сборки. Публикация Pages размещает приложение в корне сайта проекта, руководство в `docs/`. Контуры dev, test и prod имитируют выкладку и проверяют SHA артефакта. Виртуальная машина не используется.

## Выпуск

Поставьте тег на проверенный коммит в `master` и отправьте его в свой репозиторий.

```bash
git tag -a v1.0.0 -m "PaceKit 1.0.0"
git push origin v1.0.0
```

Для следующего выпуска используйте новый номер. В GitHub Releases появятся ZIP с приложением и список изменений. [Скрипт подготовки заметок](scripts/notes.js) выбирает предыдущую доступную версию из истории коммита.
