# devops-lab6 — фінальний проєкт (Практична №15)

Невеликий Node.js-сервіс, який проходить шлях **код → збірка → перевірка → працюючий сервіс**:
контейнеризація, CI на GitHub Actions, скан образу Trivy, автоматичний деплой і структуровані логи.

## Як зібрати й запустити

```bash
docker build -t devops-lab6 .
docker run --rm -p 8082:8080 devops-lab6
```

Перевірка (в іншому терміналі): `curl localhost:8082` → `Hello devops`, `Version: v3`.

## Ендпоінти

| Шлях | Відповідь |
|---|---|
| `/` | 200, HTML зі сторінкою |
| `/health` | 200, `{"status":"ok"}` (використовується в HEALTHCHECK) |
| `/fail` | 500, навмисна помилка для демонстрації рівня ERROR у логах |
| інше | 404 |

## Тести

```bash
npm ci
npm test
```

`npm test` запускає unit-тест функції `capitalizeText` і smoke-тест сервера
(`/` повертає 200 і містить `Hello devops`, `/health` повертає `{"status":"ok"}`, `/fail` → 500, невідомий шлях → 404).
Якщо будь-яка перевірка не виконується, команда завершується з ненульовим кодом і CI падає.

## CI/CD (`.github/workflows/ci.yml`)

Пайплайн запускається при кожному push і pull request:

1. **build** — збирає Docker-образ і проєкт (`npm run build`), зберігає артефакт.
2. **test** — `npm test` (unit + smoke).
3. **trivy** — збирає образ і сканує його Trivy; падає, якщо є виправна (fixable) вразливість рівня CRITICAL.
4. **deploy** — лише для push у `main` і лише після успіху build, test і trivy: збирає образ з тегом хешу коміту,
   публікує в GitHub Container Registry (`ghcr.io`) і перезапускає контейнер `myapp` на тестовій машині
   (self-hosted runner). Відкат: `docker run` з тегом попереднього коміту.

## Моніторинг

Сервіс пише структуровані JSON-логи в stdout, один рядок на подію, з рівнями `INFO` та `ERROR`
(5xx-відповіді логуються як `ERROR`):

```bash
docker logs <контейнер>
{"time":"...","level":"INFO","msg":"server started","port":8080,"version":"v3"}
{"time":"...","level":"INFO","msg":"request","method":"GET","path":"/","status":200,"ms":1}
{"time":"...","level":"ERROR","msg":"request","method":"GET","path":"/fail","status":500,"ms":0}
```

## Multi-stage build: порівняння розміру

```bash
docker build -f Dockerfile.single -t devops-lab6:single .
docker build -t devops-lab6:multi .
docker images | grep devops-lab6
```

`Dockerfile.single` — одноетапна збірка на `node:22`, `Dockerfile` — multi-stage на `node:22-alpine`
з non-root користувачем. Основна економія розміру — від alpine-бази, а multi-stage гарантує, що у фінальний образ
потрапляють лише production-залежності й код.

## Бонуси

- Multi-stage build з порівнянням розміру.
- Trivy як окремий крок CI.
- Автоматичний деплой при push у `main` (CD).

## Що б я зробив інакше з більшим часом

- Додав би метрики `/metrics` (бібліотека `prom-client`) і дашборд Grafana замість лише логів.
- Деплоїв би в Kubernetes (Deployment, ConfigMap/Secret) замість одного контейнера.
- Закріпив би версії базових образів за digest і додав би автоматичне оновлення залежностей.
- Деплоїв би зі справжнього registry на окремий сервер, а не на ту саму машину через self-hosted runner.

## AI Usage

Під час виконання цієї роботи використовувався **Claude (Anthropic)** як допоміжний інструмент:
- допомога зі структурою Dockerfile (multi-stage) та пайплайну GitHub Actions (build / test / Trivy / deploy);
- допомога в написанні smoke-тесту, структурованого логування та цього README;
- пояснення команд Docker і GitHub Actions.

Усі файли перевірені, запущені та перероблені автором; рішення можу пояснити на захисті.
