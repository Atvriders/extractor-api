# extractor-api

Cloud save and leaderboard backend for [Extractor](https://github.com/Atvriders/extractor).

## Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/save/:username` | Load a save by username |
| `POST` | `/save/:username` | Write/overwrite a save (body = full game state JSON) |
| `GET` | `/leaderboard` | Top 20 commanders by total ore mined |
| `GET` | `/health` | Health check |

Usernames: 2–20 characters, alphanumeric plus `_` and `-`, case-insensitive.

## Stack

- **Node.js** + **Express**
- **better-sqlite3** — single-file SQLite database (WAL mode)
- Saves persist in a Docker named volume

## Deploy

Deployed as part of the extractor stack — see [extractor/docker-compose.yml](https://github.com/Atvriders/extractor/blob/master/docker-compose.yml).

To run standalone:

```bash
docker compose up -d
```

This publishes port `4000`. Save data is stored in the `extractor-api-data` volume.

## Build locally

```bash
npm install
node index.js   # runs on :4000
```

Set `DB_PATH` env var to change the SQLite file location (default: `./data/saves.db`).

## CI

Pushes to `master` build and publish:

```
ghcr.io/atvriders/extractor-api:latest
```
