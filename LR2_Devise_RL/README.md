# LR2_Devise_RL — Web API и Angular-клиент

Текущая версия: **v1.1.0**. Сервер: .NET 10, EF Core, SQLite, JWT, Swagger.
Клиент: Angular 22, TypeScript, Router, FormsModule, HttpClient.

Этот проект находится в отдельном каталоге `LR2_Devise_RL/`.
Старый `DroneRL_backend/` в корне репозитория сохранён.

## Запуск из исходников

Из этого каталога в первом терминале:

```powershell
dotnet run --project .\LR2_Devise_RL\LR2_Devise_RL.csproj --launch-profile https
```

Во втором терминале:

```powershell
cd frontend
npm.cmd ci
npm.cmd start
```

- Клиент: http://localhost:4200
- Swagger: https://localhost:7119/swagger/index.html
- Логи API: `LR2_Devise_RL/Logs/app.log`

Нужны .NET 10 SDK и Node.js 24 LTS с npm.
Angular CLI устанавливается локально вместе с зависимостями.
Клиент использует dev proxy к https://localhost:7119.
Подробное объяснение клиента: [frontend/README.md](frontend/README.md).

## Учебные аккаунты

- Администратор: `admin` / `Admin123!`
- Пользователь: `user` / `User123!`

Они создаются при первом запуске, если отсутствуют.
Чтение обычных списков публичное, отчёты требуют JWT, изменения требуют роли admin.

## Возможности

- CRUD устройств и миссий.
- Запуск, завершение и отмена полёта; статусы InProgress, Completed, Cancelled.
- Заряд для запуска от 20%, проверка занятости.
- Запрет изменения использованной миссии и удаления связанных записей.
- Два авторизованных отчёта с объединением устройств, миссий и результатов.
- Angular: вход, валидация, маршруты, таблицы и карточки, сортировка, поиск и фильтры.
- Файловый провайдер логирования и стандартная консоль.

В `Manager` явно логируются запуск/завершение/отмена полётов и ряд причин отказа.
Отдельных бизнес-сообщений об успешном входе и CRUD устройств/миссий пока нет:
в этих операциях видны системные SQL-логи EF Core.
Файл логов дополняется, ротация не реализована.

## Проверка API

Актуальная коллекция: [Postman/LR2_Devise_RL.postman_collection.json](Postman/LR2_Devise_RL.postman_collection.json).

Запускать папки 01–06 последовательно в Collection Runner.
Коллекция создаёт собственные тестовые записи, сохраняет ID/токены и в конце удаляет эти записи.
Не запускать очистку отдельно со старыми ID.
Коллекции в корне репозитория относятся к прежним версиям.

В v1.1.0 проверены 40 запросов и 45 проверок кода ответа/данных на отдельной SQLite
с запуском опубликованного Release API. Проверены 401, 403, 400, 404, 409,
жизненный цикл полёта, отчёты и фактическая запись бизнес-сообщений в файл.
Скрипты Postman проверены локальным Node-runner; приложение Postman отдельно не запускалось.

Production-сборка Angular успешно выполнена со строгой проверкой TypeScript и шаблонов.
Проверка интерфейса в браузере проведена 02.12.2026 и описана в frontend/README.md.

## Сборка

```powershell
dotnet publish .\LR2_Devise_RL\LR2_Devise_RL.csproj -c Release -r win-x64 --self-contained false -o .\publish
cd frontend
npm.cmd run build
```

Angular: `frontend/dist/drone-client/browser`.
Dev proxy не входит в production-сборку: для её отдельного размещения нужны
SPA fallback и reverse proxy /api. Для локальной лабораторной используйте npm.cmd start.

Рабочую базу перед применением миграций нужно резервировать.
Новая сборка создаёт пустую базу и учебных пользователей, если файла базы нет.
Существующая база обновляется миграциями без удаления строк.

## Релиз

[lr2-v1.1.0 на GitHub](https://github.com/arradulov/-/releases/tag/lr2-v1.1.0).

Архив включает исходники, Windows x64 framework-dependent публикацию API,
production-сборку Angular, актуальную коллекцию Postman и инструкцию.
Рабочие БД, логи, Backups, node_modules и .angular в архив не включаются.
