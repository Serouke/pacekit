---
title: Сборка и тестирование
---

Для разработки нужны Node.js 24 и npm. Браузерные проверки используют Chrome и Python 3.

## Приложение

```bash
npm ci
npm run lint
npm test
npm run build
npm run smoke
```

Модуль `src/pace.js` содержит расчёты, `src/app.js` связывает их с формой. Сборка esbuild складывает JavaScript, CSS, HTML и сведения о версии в `dist/`. Playwright запускает локальный сервер, открывает сборку в Chrome и проверяет два сценария.

## Документация

Соберите приложение первым, так как его сборщик очищает `dist/`. Затем выполните команды из корня проекта.

```bash
npm --prefix website ci
npm run docs
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Откройте [калькулятор](http://localhost:4173/) или [руководство](http://localhost:4173/docs/). Для проверки публикации в подпапке задайте переменную `GITHUB_REPOSITORY` в формате `owner/repo` перед сборкой документации и разместите содержимое `dist/` по пути `/repo/`.
