# Hospital Management System

A complete, full-stack application for managing hospitals and clinics. This system allows administrators to manage doctors, patients, departments, and appointments, while doctors and patients can also interact with the system based on their roles.

## Project Overview

This is a production-ready Hospital Management System built with:

- **Backend**: ASP.NET Core 9 Web API with Entity Framework Core and SQLite
- **Frontend**: Pure HTML5, CSS3, and Vanilla JavaScript (no frameworks)
- **Authentication**: JWT Bearer tokens
- **Authorization**: Role-based access control (Admin, Doctor, Patient)

## How to Run the Project

### Prerequisites

- .NET 9 SDK installed ([Download here](https://dotnet.microsoft.com/en-us/download/dotnet/9.0))
- A modern web browser with JavaScript enabled
- A terminal or command prompt

### Backend Setup

1. **Navigate to the backend directory**:

   ```bash
   cd backend
   ```

2. **Restore NuGet packages**:

   ```bash
   dotnet restore
   ```

3. **Build the project**:

   ```bash
   dotnet build
   ```

4. **Run the project**:

   ```bash
   dotnet run
   ```

   The backend will start on `http://localhost:5000`

5. **Verify it's running**:
   - Open a browser and navigate to `http://localhost:5000/swagger/index.html`
   - You should see the Swagger API documentation

### Frontend Setup

1. **Navigate to the frontend directory**:

   ```bash
   cd frontend
   ```

2. **Open in a web server** (required for CORS and JWT handling):

   **Option A: Using Python** (if installed):

   ```bash
   # Python 3
   python -m http.server 8000

   # Or Python 2
   python -m SimpleHTTPServer 8000
   ```

   **Option B: Using Node.js** (if installed):

   ```bash
   npx http-server
   ```

   **Option C: Using VS Code Live Server extension**:
   - Install the "Live Server" extension in VS Code
   - Right-click on `index.html` and select "Open with Live Server"

3. **Access the application**:
   - If using Python: Open browser to `http://localhost:8000`
   - If using Node.js: Open browser to `http://localhost:8080` (or as shown in terminal)
   - If using Live Server: Open browser to the URL shown (typically `http://localhost:5500`)

## Technologies Used

### Backend

| Technology                | Description                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------- |
| **ASP.NET Core 9**        | Modern, high-performance web framework by Microsoft for building APIs                  |
| **Entity Framework Core** | Object-relational mapper (ORM) for database access with LINQ queries                   |
| **SQLite**                | Lightweight, file-based relational database perfect for learning and small deployments |
| **JWT (JSON Web Tokens)** | Industry-standard stateless authentication mechanism for APIs                          |
| **Swagger/OpenAPI**       | API documentation and interactive testing tool built into the backend                  |
| **C# 12**                 | Modern, type-safe programming language with LINQ support                               |

### Frontend

| Technology                    | Description                                                                      |
| ----------------------------- | -------------------------------------------------------------------------------- |
| **HTML5**                     | Semantic markup for modern web applications                                      |
| **CSS3**                      | Responsive design with flexbox and grid layouts; custom properties for theming   |
| **Vanilla JavaScript (ES6+)** | No frameworks; pure JavaScript using async/await, fetch API, and modern DOM APIs |
| **Fetch API**                 | Modern browser API for HTTP requests with promise-based interface                |
| **Local Storage**             | Browser API for persistent client-side JWT token storage                         |

## HTTP-Only Cookies vs localStorage for JWT Tokens

### Why HTTP-Only Cookies Are Industry Standard

#### What are HTTP-Only Cookies?

HTTP-Only cookies are cookies with the `HttpOnly` flag set, preventing JavaScript from accessing them via `document.cookie`. These cookies are automatically sent by the browser with every HTTP request to the same domain.

#### Security Advantages of HTTP-Only Cookies:

1. **XSS (Cross-Site Scripting) Protection**
   - Malicious JavaScript cannot steal the token via `document.cookie` or `localStorage`
   - Even if an attacker injects JavaScript into your page, they cannot access the token
   - Example: A compromised third-party script cannot read the token and send it to a malicious server

2. **CSRF (Cross-Site Request Forgery) Mitigation**
   - When combined with SameSite attribute, prevents unauthorized requests from other sites
   - Browser automatically includes the cookie only for same-site requests
   - Protects against attacks where a user visits a malicious site that makes requests on their behalf

3. **No Manual Token Handling**
   - Tokens are automatically sent with every request (no need to manually add Authorization headers)
   - Reduces risk of accidentally exposing tokens in logs or error messages
   - Prevents tokens from being visible in browser DevTools

#### Why We Use localStorage for This Project:

While HTTP-Only cookies are more secure, this educational project uses `localStorage` because:

1. **Educational Purposes**: Demonstrates JWT authentication flow clearly
2. **Simplicity**: Easier to understand token-based authentication without server configuration
3. **Frontend-Only**: Pure HTML/CSS/JS without server-side cookie setup
4. **Development Simplicity**: This educational project uses a simple local HTTP setup and demonstrates JWT flow clearly.
5. **Limited Attack Surface**: As a local project, the risk of XSS attacks is minimal

**For Production Applications**: Always use HTTP-Only cookies with SameSite and Secure flags set at the server level.

### Comparison Table

| Feature            | HTTP-Only Cookies      | localStorage        |
| ------------------ | ---------------------- | ------------------- |
| XSS Protection     | ✅ Excellent           | ⚠️ Vulnerable       |
| CSRF Protection    | ✅ Yes (with SameSite) | ❌ No built-in      |
| Automatic Sending  | ✅ Yes                 | ❌ Manual headers   |
| Server Control     | ✅ Yes                 | ❌ Client control   |
| JavaScript Access  | ❌ No                  | ✅ Yes              |
| Persistence        | ✅ Configurable        | ✅ Until cleared    |
| **Recommendation** | **Use for production** | **OK for learning** |

## API Endpoints

All protected endpoints require a JWT token in the `Authorization: Bearer <token>` header.

### Authentication Endpoints

| Method | Endpoint             | Role   | Description                             |
| ------ | -------------------- | ------ | --------------------------------------- |
| POST   | `/api/auth/register` | Public | Register a new user (Doctor or Patient) |
| POST   | `/api/auth/login`    | Public | Login and receive JWT token             |

### Doctor Endpoints

| Method | Endpoint            | Allowed Roles  | Description           |
| ------ | ------------------- | -------------- | --------------------- |
| GET    | `/api/doctors`      | Admin, Patient | Get all doctors       |
| GET    | `/api/doctors/{id}` | Admin, Patient | Get doctor by ID      |
| POST   | `/api/doctors`      | Admin          | Create new doctor     |
| PUT    | `/api/doctors/{id}` | Admin, Doctor  | Update doctor details |
| DELETE | `/api/doctors/{id}` | Admin          | Delete doctor         |

### Patient Endpoints

| Method | Endpoint             | Allowed Roles  | Description            |
| ------ | -------------------- | -------------- | ---------------------- |
| GET    | `/api/patients`      | Admin, Doctor  | Get all patients       |
| GET    | `/api/patients/{id}` | Admin, Doctor  | Get patient by ID      |
| POST   | `/api/patients`      | Admin          | Create new patient     |
| PUT    | `/api/patients/{id}` | Admin, Patient | Update patient details |
| DELETE | `/api/patients/{id}` | Admin          | Delete patient         |

### Appointment Endpoints

| Method | Endpoint                                | Allowed Roles          | Description                 |
| ------ | --------------------------------------- | ---------------------- | --------------------------- |
| GET    | `/api/appointments`                     | Admin, Doctor, Patient | Get all appointments        |
| GET    | `/api/appointments/doctor/{doctorId}`   | Admin, Doctor, Patient | Get appointments by doctor  |
| GET    | `/api/appointments/patient/{patientId}` | Admin, Doctor, Patient | Get appointments by patient |
| GET    | `/api/appointments/{id}`                | Admin, Doctor, Patient | Get appointment by ID       |
| POST   | `/api/appointments`                     | Admin, Patient         | Book new appointment        |
| PUT    | `/api/appointments/{id}`                | Admin, Doctor          | Update appointment status   |
| DELETE | `/api/appointments/{id}`                | Admin                  | Delete appointment          |

### Department Endpoints

| Method | Endpoint                | Allowed Roles     | Description           |
| ------ | ----------------------- | ----------------- | --------------------- |
| GET    | `/api/departments`      | All authenticated | Get all departments   |
| GET    | `/api/departments/{id}` | All authenticated | Get department by ID  |
| POST   | `/api/departments`      | Admin             | Create new department |
| PUT    | `/api/departments/{id}` | Admin             | Update department     |
| DELETE | `/api/departments/{id}` | Admin             | Delete department     |

## Initial Access

This project no longer ships with preset user credentials.

- Register a new account from the registration page.
- Then log in using the credentials you created.
- User roles available from registration are Doctor and Patient.

## Frontend Pages

1. **login.html** - User login page with role-based redirection
2. **register.html** - User registration for new doctors and patients
3. **dashboard.html** - Role-aware dashboard:
   - Admin sees statistics and quick action buttons
   - Doctor sees their upcoming appointments
   - Patient sees their booked appointments
4. **doctors.html** - List of all doctors with admin edit/delete functions
5. **patients.html** - List of all patients with admin edit/delete functions
6. **appointments.html** - Appointment management:
   - Patients can book new appointments
   - Doctors can update appointment status
   - Admin has full control
7. **departments.html** - Department management (admin only)

## Database Schema

### User Entity

- Stores login credentials and role information
- One-to-one relationship with DoctorProfile
- Referenced by Doctor and Patient entities

### DoctorProfile Entity

- Stores doctor specialization, bio, and years of experience
- One-to-one with User entity

### Doctor Entity

- Represents a doctor in the system
- Many-to-One with Department
- Has many Appointments

### Patient Entity

- Represents a patient in the system
- Has many Appointments

### Department Entity

- Represents hospital departments
- One-to-Many with Doctor

### Appointment Entity

- Represents appointments between doctors and patients
- Many-to-One with Doctor
- Many-to-One with Patient
- Tracks appointment status (Pending, Confirmed, Completed, Cancelled)

## Features Implemented

✅ Complete user authentication with JWT tokens
✅ Role-based access control (Admin, Doctor, Patient)
✅ All CRUD operations for doctors, patients, appointments, and departments
✅ Doctor profile with specialization and years of experience
✅ Appointment booking and status management
✅ Department management
✅ Responsive design for desktop and mobile
✅ Toast notifications for user feedback
✅ Loading spinners for async operations
✅ Data validation on both frontend and backend
✅ Error handling with meaningful error messages
✅ Swagger API documentation
✅ SQLite database with automatic seeding
✅ Async/await patterns throughout backend
✅ Entity Framework Core with AsNoTracking for optimization
✅ DTO pattern for API responses
✅ Clean separation of concerns with services and controllers

## Project Structure

```
/hospital-system-dotnet
  ├── /backend
  │   ├── /Controllers       # API endpoints
  │   ├── /Services          # Business logic
  │   ├── /Models            # Database entities
  │   ├── /DTOs              # Data transfer objects
  │   ├── /Data              # DbContext and migrations
  │   ├── Program.cs         # Application setup
  │   ├── appsettings.json   # Configuration
  │   └── HospitalManagementSystem.csproj
  ├── /frontend
  │   ├── /css
  │   │   └── style.css      # All styling
  │   ├── /js
  │   │   ├── api.js         # API utilities
  │   │   ├── login.js
  │   │   ├── register.js
  │   │   ├── dashboard.js
  │   │   ├── doctors.js
  │   │   ├── patients.js
  │   │   ├── appointments.js
  │   │   └── departments.js
  │   ├── index.html         # Redirect to login
  │   ├── login.html
  │   ├── register.html
  │   ├── dashboard.html
  │   ├── doctors.html
  │   ├── patients.html
  │   ├── appointments.html
  │   └── departments.html
  └── README.md
```

## Troubleshooting

### CORS Errors

- Make sure the backend is running on `http://localhost:5000`
- The CORS policy allows requests from any origin for development

### SSL/TLS Certificate Issues

- ASP.NET Core uses a self-signed certificate for HTTPS
- You may need to accept the certificate warning in your browser
- Proceed anyway - it's safe for local development

### Database Issues

- Delete `hospital.db` in the backend directory to reset the database
- Re-run the backend application to recreate and seed the database

### Token Expiration

- Default token expiration is 24 hours (1440 minutes)
- Change `ExpiryMinutes` in `appsettings.json` to adjust

### Port Already in Use

- If port 5000 is already in use, you can change it in the project settings
- Update the frontend `API_BASE_URL` to match your new port

## React Frontend

A modern, production-ready React frontend built with Vite that replaces the vanilla HTML/CSS/JavaScript frontend. This frontend provides the same functionality with a more robust, maintainable codebase.

### React Frontend Setup

1. **Navigate to the frontend-react directory**:

   ```bash
   cd frontend-react
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Run the development server**:

   ```bash
   npm run dev
   ```

   The development server will typically start on `http://localhost:3000` and open automatically in your browser.

4. **Build for production**:

   ```bash
   npm run build
   ```

   This creates an optimized production build in the `dist/` directory.

### React Frontend Technologies

| Technology            | Description                                                                  |
| --------------------- | ---------------------------------------------------------------------------- |
| **React 18**          | Modern UI library for building interactive user interfaces                  |
| **Vite**              | Lightning-fast frontend build tool and dev server                           |
| **React Router v6**   | Client-side routing for navigation between pages                            |
| **Axios**             | Promise-based HTTP client for API communication                             |
| **JavaScript ES6+**   | Modern JavaScript with async/await and destructuring                       |

### React Frontend Routes

| Path                  | Component              | Description                                     |
| --------------------- | ---------------------- | ----------------------------------------------- |
| `/`                   | HomePage               | Welcome page with feature overview              |
| `/login`              | LoginPage              | User authentication login form                  |
| `/register`           | RegisterPage           | New user registration form (Doctor/Patient)     |
| `/dashboard`          | DashboardPage          | User dashboard with profile information         |
| `/doctors`            | DoctorsPage            | List all doctors with view/delete options       |
| `/doctors/new`        | CreateDoctorPage       | Form to create a new doctor                     |
| `/doctors/:id`        | DoctorDetailPage       | View and edit doctor details                    |
| `/patients`           | PatientsPage           | List all patients with view/delete options      |
| `/patients/new`       | CreatePatientPage      | Form to create a new patient                    |
| `/patients/:id`       | PatientDetailPage      | View and edit patient details                   |
| `/appointments`       | AppointmentsPage       | List all appointments with view/delete options  |
| `/appointments/new`   | CreateAppointmentPage  | Form to schedule a new appointment              |
| `/appointments/:id`   | AppointmentDetailPage  | View and edit appointment details               |
| `/departments`        | DepartmentsPage        | List all departments with view/delete options   |
| `/departments/new`    | CreateDepartmentPage   | Form to create a new department                 |
| `/departments/:id`    | DepartmentDetailPage   | View and edit department details                |

### React Frontend Components

- **Navbar.jsx** - Navigation bar with active link indicators and logout functionality
  - Responsive design
  - Shows/hides navigation based on login status
  - Logout clears auth tokens and redirects to login

### React Frontend Pages

#### Authentication Pages
- **LoginPage.jsx** - Login form with email/password fields
- **RegisterPage.jsx** - Registration form with role selection (Doctor/Patient)

#### Dashboard
- **HomePage.jsx** - Landing page with feature cards and quick links
- **DashboardPage.jsx** - User dashboard showing profile information

#### Resource Pages (Doctors, Patients, Appointments, Departments)
Each resource has three pages:

1. **ListPage** - Displays table of all resources
   - Fetch data on component mount
   - Loading state with spinner
   - Error handling with error messages
   - Delete functionality with confirmation
   - Link to create new resource
   - Link to view/edit resource details

2. **CreatePage** - Controlled form for creating new resources
   - All form inputs with onChange handlers
   - Loading state while submitting
   - Success/error feedback messages
   - Redirect to list page on success
   - Dropdown selects for related entities (departments, doctors, patients)

3. **DetailPage** - View and edit existing resources
   - Fetch resource by ID on mount
   - Pre-fill form with existing data
   - Update functionality
   - Delete functionality with confirmation
   - Redirect to list page after success/delete

### React Frontend State Management

Each page that handles data uses the following state hooks:

```javascript
const [data, setData] = useState([]); // or useState(null) for single resources
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [success, setSuccess] = useState(null); // for form pages
```

### React Frontend API Service

**File**: `src/services/api.js`

Organized API functions by resource:

```javascript
// Auth
authAPI.login(email, password)
authAPI.register(fullName, email, password, role)

// Doctors
doctorsAPI.getAll()
doctorsAPI.getById(id)
doctorsAPI.create(doctorData)
doctorsAPI.update(id, doctorData)
doctorsAPI.delete(id)

// Patients
patientsAPI.getAll()
patientsAPI.getById(id)
patientsAPI.create(patientData)
patientsAPI.update(id, patientData)
patientsAPI.delete(id)

// Appointments
appointmentsAPI.getAll()
appointmentsAPI.getById(id)
appointmentsAPI.getByDoctor(doctorId)
appointmentsAPI.getByPatient(patientId)
appointmentsAPI.create(appointmentData)
appointmentsAPI.update(id, appointmentData)
appointmentsAPI.delete(id)

// Departments
departmentsAPI.getAll()
departmentsAPI.getById(id)
departmentsAPI.create(departmentData)
departmentsAPI.update(id, departmentData)
departmentsAPI.delete(id)

// Utilities
setToken(token) - Store JWT token in localStorage
getToken() - Retrieve JWT token from localStorage
clearAuth() - Clear token and user from localStorage
```

### Backend API Endpoints Used

| Method | Endpoint                                | Purpose                        |
| ------ | --------------------------------------- | ------------------------------ |
| POST   | `/api/auth/login`                       | User login                     |
| POST   | `/api/auth/register`                    | User registration              |
| GET    | `/api/doctors`                          | Get all doctors                |
| GET    | `/api/doctors/{id}`                     | Get doctor by ID               |
| POST   | `/api/doctors`                          | Create new doctor              |
| PUT    | `/api/doctors/{id}`                     | Update doctor                  |
| DELETE | `/api/doctors/{id}`                     | Delete doctor                  |
| GET    | `/api/patients`                         | Get all patients               |
| GET    | `/api/patients/{id}`                    | Get patient by ID              |
| POST   | `/api/patients`                         | Create new patient             |
| PUT    | `/api/patients/{id}`                    | Update patient                 |
| DELETE | `/api/patients/{id}`                    | Delete patient                 |
| GET    | `/api/appointments`                     | Get all appointments           |
| GET    | `/api/appointments/{id}`                | Get appointment by ID          |
| GET    | `/api/appointments/doctor/{doctorId}`   | Get appointments by doctor     |
| GET    | `/api/appointments/patient/{patientId}` | Get appointments by patient    |
| POST   | `/api/appointments`                     | Create new appointment         |
| PUT    | `/api/appointments/{id}`                | Update appointment             |
| DELETE | `/api/appointments/{id}`                | Delete appointment             |
| GET    | `/api/departments`                      | Get all departments            |
| GET    | `/api/departments/{id}`                 | Get department by ID           |
| POST   | `/api/departments`                      | Create new department          |
| PUT    | `/api/departments/{id}`                 | Update department              |
| DELETE | `/api/departments/{id}`                 | Delete department              |

### React Frontend Features

✅ Full CRUD operations for all resources  
✅ Role-based authentication with JWT tokens  
✅ Responsive navigation bar with active link indicators  
✅ Loading spinners for async operations  
✅ Error handling with user-friendly error messages  
✅ Success notifications for create/update/delete operations  
✅ Form validation and controlled components  
✅ Dynamic dropdown selects for related entities  
✅ Delete confirmation dialogs  
✅ Automatic redirect after successful operations  
✅ LocalStorage for token persistence  
✅ Axios interceptors for automatic token injection  
✅ Clean component structure with separation of concerns  
✅ CSS modules and global styles for consistent design  
✅ Mobile-responsive design  

### Running Both Frontends

You can run both the vanilla HTML frontend and the React frontend simultaneously:

**Terminal 1 - Backend**:
```bash
cd backend
dotnet run
```

**Terminal 2 - Vanilla HTML Frontend** (Optional):
```bash
cd frontend
python -m http.server 8000  # or use Live Server
```

**Terminal 3 - React Frontend**:
```bash
cd frontend-react
npm install
npm run dev
```

Then access:
- React Frontend: `http://localhost:3000`
- Vanilla Frontend: `http://localhost:8000` (if running)
- API: `http://localhost:5000`

## Testing Recommendations

1. Test all CRUD operations for each entity
2. Try accessing endpoints with wrong roles (should get 403 Forbidden)
3. Try accessing protected endpoints without token (should get 401 Unauthorized)
4. Test appointment booking and status updates
5. Test role-based dashboard views
6. Test token expiration behavior
7. Test form validation on both frontend and backend

## Future Enhancements

- Email notifications for appointment reminders
- Multi-factor authentication (MFA)
- Appointment time slot management
- Doctor availability calendar
- Patient medical history records
- Prescription management
- Payment processing integration
- SMS/Email notifications

## License

This project is created for educational purposes.

---

**Last Updated**: 2026
**Status**: Production Ready ✅
![WhatsApp Image 2026-04-01 at 1 33 22 PM](https://github.com/user-attachments/assets/aa7a538e-5e41-457d-a491-a701908ad39a)
![WhatsApp Image 2026-04-01 at 1 47 50 PM](https://github.com/user-attachments/assets/9de22bdb-a7cd-4d4b-add0-f39d5cb476a9)
![WhatsApp Image 2026-04-01 at 2 24 31 PM](https://github.com/user-attachments/assets/87016358-2473-40e0-b9fd-a1180253545f)
![WhatsApp Image 2026-04-01 at 2 24 50 PM](https://github.com/user-attachments/assets/05b9b57a-f63b-4044-85b2-5529236a57dc)
![WhatsApp Image 2026-04-01 at 2 28 21 PM](https://github.com/user-attachments/assets/3b0898f8-6616-4202-a7e3-e3f4fd58d1ef)
![WhatsApp Image 2026-04-01 at 2 28 35 PM](https://github.com/user-attachments/assets/85aeb373-7465-442f-86ed-b885a809c674)
![WhatsApp Image 2026-04-01 at 2 29 41 PM](https://github.com/user-attachments/assets/08c0b17d-4b91-46da-ad55-8c3266486ede)
![WhatsApp Image 2026-04-01 at 2 29 56 PM](https://github.com/user-attachments/assets/3c604ca7-f24b-47df-a21b-6c901792bc4e)
<img width="1600" height="764" alt="WhatsApp Image 2026-05-05 at 10 37 28 AM" src="https://github.com/user-attachments/assets/84a2ba7c-77ea-40d2-84ee-3a20ae0db735" />
<img width="1600" height="770" alt="WhatsApp Image 2026-05-05 at 10 37 43 AM" src="https://github.com/user-attachments/assets/648200ea-3457-4acd-94a7-537a0b2bf058" />
<img width="1600" height="767" alt="WhatsApp Image 2026-05-05 at 10 37 57 AM" src="https://github.com/user-attachments/assets/fc737069-b0b6-4e91-bc2a-485322ab5674" />
<img width="1600" height="767" alt="WhatsApp Image 2026-05-05 at 10 38 12 AM" src="https://github.com/user-attachments/assets/039871d8-f1f5-4116-b2cf-3fc71a7a2bc3" />
<img width="1600" height="769" alt="WhatsApp Image 2026-05-05 at 10 38 40 AM" src="https://github.com/user-attachments/assets/1246920b-fc44-4e92-9463-61d1b0961116" />
<img width="1600" height="762" alt="WhatsApp Image 2026-05-05 at 10 39 09 AM" src="https://github.com/user-attachments/assets/577d5326-85dd-45f4-930f-2ad1c2506594" />
<img width="1313" height="847" alt="WhatsApp Image 2026-05-05 at 10 44 31 AM" src="https://github.com/user-attachments/assets/1f50e477-b8d3-40a3-bf95-5f051d1b6ebf" />
<img width="1893" height="901" alt="image" src="https://github.com/user-attachments/assets/cbde5291-1ab0-4373-8c75-c802bd670404" />
<img width="1897" height="910" alt="image" src="https://github.com/user-attachments/assets/79931c73-8d1c-4f89-a7b5-1ce87295fddc" />











