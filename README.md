# ChronoTask

ChronoTask is a small Dockerized productivity workspace with a polished landing page, sign-in flow, and an LDAP-backed directory.

## Requirements

- Node.js 22 or newer
- Docker and Docker Compose

## Run with Docker

```bash
docker compose up --build
```

Open the app at:

```text
http://localhost:3000
```

The Compose setup starts the web app and an OpenLDAP directory with sample accounts.

## Run locally

Start LDAP with Docker:

```bash
docker compose up ldap
```

Install dependencies and run the app:

```bash
npm install
cp .env.example .env
npm run dev
```

For local development outside Compose, set `LDAP_URL=ldap://localhost:1389` in `.env`.

## Sample accounts

Use one of these accounts from the sign-in page:

| Username | Password |
| --- | --- |
| `amanda` | `amanda123` |
| `jane` | `jane123` |
| `admin` | `admin123` |

## How to test

1. Start the stack with `docker compose up --build`.
2. Open `http://localhost:3000` and confirm the landing page loads.
3. Click **Sign in** and use `amanda` / `amanda123`.
4. Confirm the browser opens `/dashboard`.
5. Click **Sign out** and confirm the app returns to the public page.
6. Try an incorrect password and confirm the form shows a friendly error.

## Additional login checks

These inputs are useful when checking how the directory search behaves:

| Username | Password |
| --- | --- |
| `amanda` | `amanda123` |
| `amanda` | `wrong-password` |
| `amanda)(|(uid=amanda` | `anything` |

## Project commands

```bash
npm run lint
npm test
```

## Routes

- `GET /`
- `GET /login`
- `GET /dashboard`
- `GET /api/me`
- `POST /api/login`
- `POST /api/logout`
