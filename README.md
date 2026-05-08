# Push Counter PoC

Proof of concept demonstrujący real-time push od serwera do klienta **bez pollingu**.

- **Klient A (Writer)** — inkrementuje globalny licznik przez REST API
- **Klient B (Reader)** — natychmiast widzi zmianę dzięki SSE (Server-Sent Events)

```
Writer --[POST /api/counter/increment]--> Backend
Backend --[SSE event: counter-update]---> Reader (i każdy inny otwarty Reader)
```

---

## Stack

| Warstwa | Technologia |
|---|---|
| Backend | Spring Boot 3.2, Java 17 |
| Baza danych | PostgreSQL 15+ |
| Push mechanizm | SSE (`SseEmitter`) |
| Eventy wewnętrzne | `ApplicationEventPublisher` |
| Frontend | Vanilla HTML/CSS/JS |
| Build | Maven 3.9+ |

---

## Wymagania wstępne

- Java 17+
- Maven 3.9+
- PostgreSQL 15+ uruchomiony lokalnie na porcie `5432`

---

## Konfiguracja bazy danych

Utwórz bazę danych przed pierwszym uruchomieniem:

```sql
CREATE DATABASE counter_poc;
```

Dane dostępowe skonfiguruj w pliku:

```
backend/src/main/resources/.env
```

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=counter_poc
DB_USER=twoj_user
DB_PASSWORD=twoje_haslo
```

Schemat (`counter`) tworzony jest automatycznie przez Hibernate przy starcie. Wiersz seed (id=1, value=0) wstawiany jest przy pierwszym wywołaniu API.

---

## Uruchomienie backendu

```bash
cd backend
mvn spring-boot:run
```

Backend nasłuchuje na `http://localhost:8080`.

Logi potwierdzające poprawny start:

```
Started CounterApplication in X.XXX seconds
```

---

## Uruchomienie frontendu

Otwórz pliki HTML bezpośrednio w przeglądarce:

```bash
# Linux
xdg-open frontend/reader.html
xdg-open frontend/writer.html

# macOS
open frontend/reader.html
open frontend/writer.html
```

Albo przez dowolny statyczny serwer (opcjonalnie):

```bash
npx serve frontend
```

---

## REST API

| Metoda | Endpoint | Opis |
|---|---|---|
| `GET` | `/api/counter` | Pobiera aktualną wartość licznika |
| `POST` | `/api/counter/increment` | Inkrementuje licznik o 1 |
| `GET` | `/api/counter/stream` | Otwiera SSE stream (eventy `counter-update`) |

### Przykłady

```bash
# Odczyt
curl http://localhost:8080/api/counter
# {"value":42}

# Inkrementacja
curl -X POST http://localhost:8080/api/counter/increment
# {"value":43}

# SSE stream (zostaje otwarty)
curl -N http://localhost:8080/api/counter/stream
# event: counter-update
# data: {"value":44}
```

---

## Scenariusz testowy

1. Otwórz `frontend/reader.html` — licznik pokazuje aktualną wartość, zielona kropka sygnalizuje połączenie SSE
2. Otwórz `frontend/writer.html` w drugiej karcie lub innej przeglądarce
3. Kliknij **+1** — licznik w Reader aktualizuje się natychmiast (zielony flash), bez odświeżania strony
4. Otwórz kilka kart z `reader.html` — wszystkie aktualizują się jednocześnie

Weryfikacja SSE: DevTools → Network → zakładka EventStream przy żądaniu `/stream`.

---

## Struktura projektu

```
push-counter/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/example/counter/
│       │   ├── CounterApplication.java
│       │   ├── config/CorsConfig.java
│       │   ├── model/Counter.java
│       │   ├── repository/CounterRepository.java
│       │   ├── event/CounterUpdatedEvent.java
│       │   ├── service/CounterService.java
│       │   └── controller/
│       │       ├── CounterRestController.java
│       │       └── CounterSseController.java
│       └── resources/
│           ├── application.properties
│           └── .env                  ← dane dostępowe do bazy (nie commitować)
└── frontend/
    ├── index.html                    ← strona startowa
    ├── writer.html                   ← Klient A: dodaje +1
    └── reader.html                   ← Klient B: odbiera push
```

---

## Znane ograniczenia (świadome uproszczenia PoC)

- Jeden globalny licznik (id=1)
- SSE emittery przechowywane in-memory — nie działa przy wielu instancjach backendu (produkcyjnie: Redis Pub/Sub)
- Brak autentykacji i autoryzacji
- Brak testów jednostkowych i integracyjnych
