# SSE Counter Reader — Node.js Terminal Dashboard

Real-time terminal client dla counter-push-poc.
Łączy się z backendem przez SSE i wyświetla live dashboard.

## Instalacja

```bash
npm install
```

## Uruchomienie

```bash
node reader.js
node reader.js --host localhost:8080
node reader.js --host localhost:8080 --history 30
```

## Skróty

| Klawisz | Akcja |
|---|---|
| `q` / `Ctrl+C` | Wyjście |
| `r` | Ręczny reconnect |
| `c` | Wyczyść historię eventów |

## Wymagania

- Node.js 18+
- Backend counter-push-poc uruchomiony (domyślnie `localhost:8080`)
