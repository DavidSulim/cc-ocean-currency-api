# 🧪 Currency Conversion API — cc‑ocean backend assessment

Backend service built with **Node.js**, **FeathersJS**, **MongoDB/Mongoose**, **RabbitMQ**, **Joi**, and **pdfmake**.
It supports FIAT & Crypto rates, conversions, RabbitMQ publishing, PDF daily reports, validation, tests, and optional WebSocket + cron.

---

## ✨ Features

- **/rates**
  - `GET /rates` → Fetch latest saved rates (FIAT + Crypto) from MongoDB.
  - `POST /rates/fetch` → Fetch from external APIs and persist.
  - `POST /rates` → Upsert a rate manually (validated with Joi).

- **/convert**
  - `POST /convert` → Convert `amount` from `from` to `to`, store log in MongoDB and publish to RabbitMQ. (Joi validation)

- **/report**
  - `GET /report?date=YYYY-MM-DD` → Generate a PDF daily summary (defaults to **today**).

- **Queue**
  - Every conversion is published to RabbitMQ queue **`conversions`**.

- **Bonus**
  - WebSocket broadcast on each new conversion (Socket.IO via Feathers).
  - Cron job to fetch fresh rates hourly (disabled by default, can be enabled with env var).

---

## 🧰 Tech Stack

- Node.js, FeathersJS (REST + optional WebSocket)
- MongoDB with Mongoose
- RabbitMQ via `amqplib`
- Validation with `joi`
- PDF generation with `pdfmake`
- Jest + Supertest for tests
- Nodemon for DX

---

## ⚙️ Setup

1) Clone or unzip this project.
2) Create an `.env` file from `.env.example`:
```
cp .env.example .env
```
3) (Optional) Launch MongoDB and RabbitMQ using Docker Compose:
```
docker compose up -d
```
4) Install dependencies and run:
```
yarn
yarn dev
```
or with npm:
```
npm install
npm run dev
```

### Environment variables

See `.env.example` for full list. Key ones:
- `MONGODB_URI` → Mongo connection (default local Docker).
- `RABBITMQ_URL` → RabbitMQ connection (default local Docker).
- `PORT` → HTTP port (default 3030).
- `ENABLE_CRON` → "true" to enable hourly rate fetching.
- `ALLOWED_FIAT` → Comma-separated list (e.g. `USD,EUR,MXN`).
- `ALLOWED_CRYPTO` → Comma-separated list of CoinGecko IDs (e.g. `bitcoin,ethereum,tether`).

---

## 🔌 API

### Rates
- **GET** `/rates` → List saved rates.
- **POST** `/rates/fetch` → Pull latest rates from:
  - FIAT via `https://api.exchangerate.host/latest`
  - Crypto via `https://api.coingecko.com/api/v3/simple/price`
- **POST** `/rates`
  - Body:
    ```json
    {
      "symbol": "USD",
      "type": "fiat", // or "crypto"
      "against": "USD",
      "value": 1,
      "source": "manual"
    }
    ```

### Convert
- **POST** `/convert`
  - Body:
    ```json
    {
      "from": "USD",
      "to": "MXN",
      "amount": 10
    }
    ```
  - Response:
    ```json
    {
      "from": "USD", "to": "MXN",
      "amount": 10, "rate": 16.5, "result": 165,
      "at": "2025-08-27T00:00:00.000Z"
    }
    ```
  - Side effects: saves log in MongoDB, publishes to RabbitMQ queue `conversions`, broadcasts via WebSocket (if enabled).

### Report
- **GET** `/report?date=YYYY-MM-DD`
  - Returns `application/pdf` with per-pair totals for the day.

---

## 🧪 Testing

```
yarn test
```

Tests cover:
- Joi validation for `/convert` and `/rates`.
- Conversion logic using stored rates (mocks for external APIs).
- RabbitMQ publishing (using `amqplib-mocks`).
- PDF endpoint returns a PDF buffer.

---

## 🧱 Project Structure

```
src/
  app.js              # Feathers app + services + sockets
  index.js            # HTTP server bootstrap
  config.js           # env & config
  db.js               # Mongo connection
  queue.js            # RabbitMQ connection & publisher
  channels.js         # socket.io channel (bonus)
  utils/date.js       # helper for date ranges

  models/
    Conversion.js
    Rate.js

  validators/
    convert.schema.js
    rate.schema.js

  services/
    rates/rates.service.js
    convert/convert.service.js
    report/report.service.js

  jobs/
    fetchRates.js     # optional cron (ENABLE_CRON=true)
```

---

## 🧯 Notes & Assumptions

- Base currency for most stored rates is `against="USD"`. Conversions handle cross rates.
- External APIs are free-tier friendly and do not require keys for demo purposes.
- If a direct pair is missing, the service computes cross via USD:
  - `from→USD` then `USD→to`.
- This project is ready to deploy to Render/Railway/Fly/etc. Provide `MONGODB_URI` and `RABBITMQ_URL` envs.

---

## 🐳 Docker

- `docker-compose.yml` spins up MongoDB and RabbitMQ with default creds.
- The app itself can run locally with Node or you can add a Dockerfile to containerize it.

---

## 🚀 Commands

- `yarn dev` → start with nodemon
- `yarn start` → start production
- `yarn test` → run tests
- `yarn lint` → (placeholder) eslint script

---

## 📜 License

MIT (for assessment use)
