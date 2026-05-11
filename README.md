# HireMe

> A production-quality full-stack job hiring platform built to demonstrate real-world SDE-1 / early SDE-2 engineering practices — clean architecture, deterministic backend behavior, scalable frontend structure, and production-ready patterns throughout.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Core Features](#core-features)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Security](#security)
- [Database Design](#database-design)
- [Resume System](#resume-system)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Roadmap](#roadmap)

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Angular (Standalone Components), Angular Material, RxJS |
| **Backend** | Spring Boot, Spring Security, JWT, JPA / Hibernate |
| **Database** | PostgreSQL, Flyway Migrations |
| **Infrastructure** | AWS S3, Docker-ready setup |

---

## Architecture

```
Angular Frontend
      │
      ▼
HTTP Interceptor (JWT)
      │
      ▼
Spring Boot REST API
      │
      ▼
  Service Layer
      │
      ▼
Repository Layer
      │
      ▼
   PostgreSQL
```

---

## Core Features

### Candidate Workflow
- Register and log in
- Browse and view job listings
- Apply to jobs and track application status
- Manage profile and upload / replace resume
- Preview resume via presigned S3 URL

### Recruiter Workflow
- Recruiter authentication and role-based access
- Create, update, and delete job listings
- View, filter, paginate, and manage applications
- Update application status and access candidate resumes

---

## Frontend Architecture

```
src/
└── features/
    ├── auth/
    ├── jobs/
    ├── applications/
    └── profile/
```

### Principles

- **Standalone components only** — no NgModules
- **Router as source of truth** — state derived from route
- **Observable-driven async** — RxJS throughout
- **ViewState pattern** — backend-driven loading / error / success states
- **Smart pages / dumb components** — orchestration isolated from rendering
- **Feature-first folder structure** — co-located by domain, not type

### Conventions

| Type | Example |
|---|---|
| Components | `job-card.ts`, `job-details.ts`, `candidate-profile.ts` |
| Services | `JobService`, `AuthService`, `ApplicationService` |
| Models | `Job`, `User`, `Application` |

---

## Backend Architecture

```
Controller  →  Service  →  Repository  →  Database
```

### Principles

- **DTO boundaries enforced** — no entity leakage into the API layer
- **Thin controllers** — routing and response shaping only
- **Business logic isolated in services** — testable, predictable
- **Deterministic API behavior** — consistent status codes and error shapes
- **Explicit validation and error handling** — no silent failures
- **Stateless JWT authentication** — no server-side session state

---

## Security

### Authentication Flow

```
Angular Request
      │
      ▼
JWT Interceptor
      │
      ▼
Spring Security Filter Chain
      │
      ▼
JwtAuthenticationFilter
      │
      ▼
   Controller
```

### Details

- JWT-based stateless authentication
- BCrypt password hashing
- Role-based authorization with two roles: `CANDIDATE` and `RECRUITER`

---

## Database Design

### Users
| Column | Type |
|---|---|
| `id` | UUID / BIGINT |
| `email` | VARCHAR (unique) |
| `passwordHash` | VARCHAR |
| `role` | ENUM (`CANDIDATE`, `RECRUITER`) |
| `name` | VARCHAR |
| `createdAt` | TIMESTAMP |

### Jobs
| Column | Type |
|---|---|
| `id` | UUID / BIGINT |
| `title` | VARCHAR |
| `description` | TEXT |
| `location` | VARCHAR |
| `company` | VARCHAR |
| `recruiterId` | FK → Users |
| `createdAt` | TIMESTAMP |

### Applications
| Column | Type |
|---|---|
| `id` | UUID / BIGINT |
| `jobId` | FK → Jobs |
| `candidateId` | FK → Users |
| `status` | ENUM |
| `appliedAt` | TIMESTAMP |
| `candidateProfileSnapshot` | JSONB |

### Candidate Profiles
| Column | Type |
|---|---|
| `id` | UUID / BIGINT |
| `userId` | FK → Users |
| `data` | JSONB |
| `resume` | VARCHAR (S3 key / metadata) |

---

## Resume System

Resumes are stored in AWS S3 with backend orchestration — the frontend never interacts with S3 directly.

```
User uploads resume
      │
      ▼
Frontend sends multipart/form-data to backend
      │
      ▼
Backend uploads file to S3
      │
      ▼
Resume metadata stored in PostgreSQL
      │
      ▼
Resume accessed via presigned URL
```

**Key decisions:**
- Single multipart endpoint handles profile + resume updates atomically
- No direct frontend-to-S3 interaction
- Resume metadata stored as JSON alongside profile data

---

## API Reference

### Auth
```
POST /api/auth/register
POST /api/auth/login
```

### Jobs (Public)
```
GET /api/jobs
GET /api/jobs/{id}
```

### Jobs (Recruiter)
```
POST   /api/recruiter/jobs
PUT    /api/recruiter/jobs/{id}
DELETE /api/recruiter/jobs/{id}
```

### Applications
```
POST  /api/jobs/{id}/apply
GET   /api/candidate/applications
PATCH /api/recruiter/applications/{id}/status
```

### Profile
```
GET /api/candidate/profile
PUT /api/profile
```

---

## Getting Started

### Prerequisites
- Node.js + Angular CLI
- Java 17+
- PostgreSQL
- AWS S3 bucket (for resume storage)

### Frontend

```bash
cd frontend
npm install
ng serve
```

Runs at `http://localhost:4200`

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

Runs at `http://localhost:8080`

---


---

## Roadmap

The project is in the **production-hardening phase**. Completed features are fully functional; the items below are planned improvements.

- [ ] Standardized API response envelope
- [ ] Stronger validation layer
- [ ] Improved upload UX states (progress, error recovery)
- [ ] Logging and observability
- [ ] Docker Compose setup
- [ ] CI/CD pipeline
- [ ] Production deployment

---

## Project Goals

HireMe is designed to demonstrate:

- Production-grade frontend architecture with Angular best practices
- Scalable, layered backend design with Spring Boot
- Strong API contracts and explicit error handling
- Real-world authentication and authorization patterns
- Enterprise-style maintainability and code organization
- End-to-end full-stack engineering discipline
