# BudgetNow – Expense Tracker

Full-stack expense tracking application with a Vite + React front end and a Spring Boot backend.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind styles, `react-hot-toast`
- **Backend:** Spring Boot 3, Spring Data JPA, H2 (file-based) by default, optional MySQL

## Prerequisites

- Node.js 18+
- npm 9+
- JDK 17+
- Maven 3.9+ (or use the Maven wrapper if installed)

## Environment Variables

Create a `.env` file in the project root based on `env.example`.

```
VITE_API_BASE_URL=http://localhost:8080/api
```

## Getting Started

### Backend

```bash
cd backend
mvn spring-boot:run
```

The backend is available on `http://localhost:8080` with the REST API under `/api/expenses`. An H2 console is exposed at `/h2-console`.

### Use MySQL instead of H2

1. Provision MySQL 8+ and create a database (e.g. `budgetnow`).
2. Update `backend/src/main/resources/application-mysql.properties` with your JDBC URL, username, and password.
3. Start the API with the MySQL profile:
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=mysql
   ```

Alternatively, override the datasource settings via environment variables (e.g. `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `SPRING_DATASOURCE_DRIVER`) to point at your MySQL instance.

### Frontend

```bash
npm install
npm run dev
```

Navigate to the Vite dev server URL shown in the terminal (default `http://localhost:5173`).

## API Overview

| Method | Endpoint            | Description           |
| ------ | ------------------- | --------------------- |
| GET    | `/api/expenses`     | List all expenses     |
| POST   | `/api/expenses`     | Create a new expense  |
| PUT    | `/api/expenses/:id` | Update an expense     |
| DELETE | `/api/expenses/:id` | Delete an expense     |

Payloads accept `description`, `amount`, `category`, and `date`. Categories map to: `FOOD`, `TRANSPORT`, `ENTERTAINMENT`, `SHOPPING`, `UTILITIES`, `HEALTH`, `OTHER`.
