# TaskFlow AI 🧠 — Smart Project Management System

A full-stack project management platform (inspired by **Jira** / **ClickUp**) with built-in **AI capabilities** powered by OpenAI.
The system supports role-based dashboards (Admin / Manager / Employee), full task & project lifecycle management, automated email reminders, and smart AI insights for every project.

## ✨ Key Features

### Core
- **Role-based access control** — three roles (ADMIN, MANAGER, EMPLOYEE), each with its own dedicated dashboard and permissions, enforced both in the UI and on the server (Spring Security + `@PreAuthorize`).
- **JWT Authentication** — stateless login/register flow with BCrypt password hashing and a JWT filter on every request.
- **Project & Task management** — managers create projects, assign tasks to their employees with due dates and priorities; employees update task statuses (TODO / IN_PROGRESS / DONE).
- **Search & filtering** — filter tasks by free text, priority and status in real time.
- **Daily email reminders** — a scheduled job (cron, every day at 08:00) finds tasks due tomorrow and automatically emails the assigned employee (Spring Scheduler + JavaMail).

### 🤖 AI Features (OpenAI GPT-4o-mini)
| Feature | Endpoint | Description |
|---------|----------|-------------|
| **Smart Priority Suggestion** | `POST /ai/priority` | Analyzes a task's title, description and due date and classifies it as HIGH / MEDIUM / LOW |
| **Task Optimization** | `POST /ai/optimize` | Rewrites a task description into a clear, professional technical spec |
| **Executive Project Summary** | `GET /ai/summary/{projectId}` | Generates a management-level summary of the project + automatic risk analysis |
| **AI Performance Dashboard** | `GET /ai/dashboard/{projectId}` | Live project metrics (completion rate, status breakdown) with an AI-generated performance insight |

## 🛠 Tech Stack

**Backend (`demo/`)**
- Java 21, Spring Boot 3.3.5
- Spring Security + JWT (jjwt)
- Spring Data JPA + H2 database
- Spring Scheduler + Spring Mail (Gmail SMTP)
- OpenAI Chat Completions API (RestTemplate)
- Maven, Lombok

**Frontend (`client-side/`)**
- React 19 + Vite
- Redux Toolkit (auth state management)
- React Router v7 (protected routes per role)
- Axios with JWT interceptor

## 🏗 Architecture

```
client-side (React, port 5173)
        │  REST + JWT (Axios)
        ▼
demo (Spring Boot, port 8090)
 ├── controller   → Auth / Users / Projects / Tasks / Manager / Employee
 ├── ai           → AIController + AIService (OpenAI integration)
 ├── security     → JwtFilter, JwtService, SecurityConfig
 ├── scheduler    → DailyTaskReminder (cron email job)
 ├── service      → business logic
 └── repository   → Spring Data JPA → H2 database
```

## 🚀 Getting Started

### Prerequisites
- **Java 21+** (JDK)
- **Node.js 18+** and npm
- An **OpenAI API key** (for the AI features)
- Optional: a Gmail account with an **App Password** (for email reminders)

### 1. Clone the repository

```bash
git clone <REPO_URL>
cd <repo-folder>
```

### 2. Configure environment variables

The backend reads secrets from environment variables (never commit real keys!):

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | For AI features | Your OpenAI API key |
| `MAIL_USERNAME` | For email reminders | Gmail address |
| `MAIL_PASSWORD` | For email reminders | Gmail **App Password** |

Windows (PowerShell):

```powershell
$env:OPENAI_API_KEY="sk-..."
$env:MAIL_USERNAME="you@gmail.com"
$env:MAIL_PASSWORD="your-app-password"
```

macOS / Linux:

```bash
export OPENAI_API_KEY="sk-..."
export MAIL_USERNAME="you@gmail.com"
export MAIL_PASSWORD="your-app-password"
```

### 3. Run the backend

```bash
cd demo
./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
```

The server starts on **http://localhost:8090**.
H2 console is available at `http://localhost:8090/h2-console` (JDBC URL: `jdbc:h2:./data/mydb`, user: `sa`, empty password).

### 4. Run the frontend

```bash
cd client-side
npm install
npm run dev
```

The app opens on **http://localhost:5173**.

### 5. First login
1. Register a new user via the Register page (new users get the EMPLOYEE role by default).
2. To create MANAGER / ADMIN users, update the `role` column via the H2 console, then log in again.

## 📡 Main API Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/manager/my-employees` | MANAGER | List the manager's employees |
| GET | `/manager/my-projects` | MANAGER | List the manager's projects |
| POST | `/manager/create-project` | MANAGER | Create a project |
| POST | `/manager/assign-task` | MANAGER | Assign a task to an employee |
| GET | `/employee/my-tasks` | EMPLOYEE | List my tasks |
| PUT | `/employee/{id}/status` | EMPLOYEE | Update task status |
| POST | `/ai/priority` | Authenticated | AI priority suggestion |
| POST | `/ai/optimize` | Authenticated | AI task description optimization |
| GET | `/ai/summary/{projectId}` | Authenticated | AI executive summary |
| GET | `/ai/dashboard/{projectId}` | Authenticated | AI performance dashboard |

## 🔒 Security Notes
- Passwords are stored hashed with **BCrypt**.
- All non-public endpoints require a valid **JWT** (`Authorization: Bearer <token>`).
- Role checks are enforced at the route level (`SecurityConfig`) and the method level (`@PreAuthorize`).
- Secrets (API keys, mail credentials) are injected via environment variables only.
