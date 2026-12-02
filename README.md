# Список чтения

Общий список книг: добавление, фильтрация по статусу и сохранение прогресса.
React 19 + Redux Toolkit, Express 5, MongoDB 8 + Mongoose, TypeScript strict.

## Запуск

Нужны Node.js 24 и MongoDB 8 (локальная служба или доступный сервер).

```sh
npm install
```

Скопируйте `.env.example` в `.env` и укажите `MONGODB_URI`.
По умолчанию: `mongodb://localhost:27017/reading-list`.
Запустите MongoDB, затем:

```sh
npm run dev
```

Откройте http://localhost:5173. API: http://localhost:3000/api/books.
Данные сохраняются в выбранной MongoDB.

## Проверки

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

Тесты автоматически запускают изолированную MongoDB.
При первом запуске потребуется загрузка MongoDB binary.
Контракт: `packages/shared/openapi.json`. После его изменения выполните `npm run generate`.
