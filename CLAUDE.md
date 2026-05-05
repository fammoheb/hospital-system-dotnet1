# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Backend (ASP.NET Core)
```bash
cd backend
dotnet restore          # Restore NuGet packages
dotnet build            # Build the project
dotnet run              # Run on http://localhost:5000
```

Run EF Core migrations:
```bash
cd backend
dotnet ef migrations add <MigrationName>
dotnet ef database update
```

Reset the database by deleting `backend/hospital.db` and re-running `dotnet run` (auto-migrates and re-seeds on startup).

### React Frontend
```bash
cd frontend-react
npm install
npm run dev             # Dev server at http://localhost:3000 (or 5173)
npm run build           # Production build to dist/
npm run preview         # Preview production build
```

### Vanilla HTML Frontend (optional, legacy)
```bash
cd frontend
python -m http.server 8000   # or use VS Code Live Server
```

## Architecture

### Overview
Full-stack hospital management system: ASP.NET Core 10 Web API backend + React 18/Vite frontend. A legacy vanilla HTML/CSS/JS frontend also exists in `frontend/` but the React frontend in `frontend-react/` is the primary one.

### Backend (`backend/`)
Standard ASP.NET Core layered architecture:

- **Models/** — EF Core entity classes (`User`, `Doctor`, `DoctorProfile`, `Patient`, `Appointment`, `Department`)
- **DTOs/** — Request/response shapes for each resource; controllers never return entities directly
- **Data/AppDbContext.cs** — EF Core `DbContext` with all entity configurations; `Program.cs` calls `Migrate()` + `SeedDatabase()` at startup
- **Services/** — One interface + implementation per resource (`IAuthService`, `IDoctorService`, etc.); all business logic lives here
- **Controllers/** — Thin controllers that delegate to services; each controller is decorated with `[Authorize]` + per-action `[Authorize(Roles = "...")]`

**Authentication flow:** `POST /api/auth/register` or `/login` → `AuthService` hashes the password with SHA-256, generates a JWT, and returns it in both the response body (`token` field) and an `HttpOnly` cookie named `jwt`. The token embeds claims `id`, `email`, `role`.

**Important:** The JWT claims use custom names (`"id"`, `"email"`, `"role"`) rather than the standard `ClaimTypes.*` constants. Role-checking policies depend on the `"role"` claim being present.

**Registration side-effects:** When a Doctor registers, `AuthService` automatically creates a linked `DoctorProfile` and `Doctor` record. When a Patient registers, it creates a linked `Patient` record. Admin accounts can only be created via database seeding — registration is locked to Doctor/Patient only.

**Seeded data:** On first run, `Program.cs` seeds one Admin user (`admin@clinic.com` / `Admin123!`) and four departments (Cardiology, Neurology, Orthopedics, Pediatrics).

**CORS:** Only allows `localhost:5173`, `localhost:3000`, `localhost:3001` (and `127.0.0.1` variants). Update `Program.cs` CORS policy if the frontend runs on a different port.

### React Frontend (`frontend-react/`)

- **src/services/api.js** — Axios instance pointing to `http://localhost:5000/api`; a request interceptor automatically injects the JWT from `localStorage` as `Authorization: Bearer <token>`
- **src/utils/auth.js** — Thin helpers reading `localStorage` keys: `token`, `userRole`, `userName`, `userId`
- **src/components/ProtectedRoute.jsx** — Guards routes by checking `isLoggedIn()` and comparing `getRole()` against `allowedRoles`; redirects to `/login` or `/unauthorized`
- **src/App.jsx** — All routes defined here with their `allowedRoles` arrays
- **src/pages/** — One List, Create, and Detail page per resource (Doctors, Patients, Appointments, Departments) plus Auth, Dashboard, and Home pages

**Auth state:** Stored entirely in `localStorage` (`token`, `userRole`, `userName`, `userId`). `clearAuth()` / `logout()` remove all four keys.

### Database Schema Key Relationships
- `User` ←1:1→ `DoctorProfile` (doctor specialization/bio)
- `User` ←1:1→ `Doctor` (references a `Department`)
- `User` ←1:1→ `Patient`
- `Appointment` →ManyToOne→ `Doctor` and `Patient`
- Deleting a `User` cascades to `Doctor`, `DoctorProfile`, and `Patient`. Deleting a `Department` is restricted if doctors belong to it.

## Configuration

JWT settings live in `backend/appsettings.json` under `JwtSettings`. The default `ExpiryMinutes` is 1440 (24 hours). Change `Secret` before deploying anywhere non-local.

The backend hardcodes port 5000 (`app.Urls.Add("http://localhost:5000")`). If you change it, also update `API_BASE_URL` in `frontend-react/src/services/api.js` and the API URL in `frontend/js/api.js`.
