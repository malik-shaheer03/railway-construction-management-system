# 🏗️ Railway Construction Management System

<div align="center">

![React](https://img.shields.io/badge/React-19.0.0-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Railway_Cloud-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Railway](https://img.shields.io/badge/Deployed_on-Railway-0B0D0E?style=for-the-badge&logo=railway&logoColor=white)

</div>

A **full-stack construction project management platform** built for **railway infrastructure operations**. It digitizes the entire workflow of a construction project — from work receiving and permits to safety inspections, lab testing, invoicing, and final work closing — all through a clean, role-based, bilingual web interface.

🔗 [Live Backend API](https://constructionproject-production.up.railway.app)

---

## 🚀 Features

- 🏢 **13 Department Modules** — Each department has its own dedicated workflow module
- 🔐 **Role-Based Access Control** — Private routes with authentication context
- 🌍 **Bilingual Support (Arabic & English)** — Full i18n integration using `i18next`
- 🤖 **AI Recommendations** — AI-powered construction guidance and image generation
- 📊 **Live Dashboard** — Real-time stats, charts, and recent work order tracking
- 📄 **PDF Invoice Generation** — Auto-generate and download invoices using PDFKit
- 📁 **File Upload System** — Upload and manage project documents and images
- 📧 **Email Notifications** — Automated email alerts via Nodemailer
- 📦 **File Archiving** — Download department data as ZIP archives
- 📱 **Responsive UI** — Works seamlessly across all screen sizes
- 🎨 **Modern Design System** — Custom CSS design system with MUI and Ant Design components

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 19 | Core frontend framework |
| React Router v7 | Client-side routing & private routes |
| MUI (Material UI) | UI components |
| Ant Design | Additional UI components |
| Recharts | Dashboard charts and statistics |
| Framer Motion | Animations and transitions |
| Axios | API communication |
| i18next | Arabic/English bilingual support |
| React Bootstrap | Responsive layout |
| Formik + Yup | Form handling and validation |
| React Icons | Icon library |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js v22 | Runtime environment |
| Express v5 | REST API framework |
| MySQL2 | Database connection (connection pool) |
| Multer | File upload handling |
| PDFKit | PDF invoice generation |
| Nodemailer | Email notifications |
| Archiver | ZIP file generation |
| JWT | Authentication tokens |
| bcryptjs | Password hashing |
| Passport.js | OAuth authentication |
| dotenv | Environment configuration |
| UUID | Unique ID generation |

### Database & Deployment
| Service | Purpose |
|---------|---------|
| Railway MySQL | Cloud-hosted relational database |
| Railway | Backend deployment & hosting |

---

## 🏢 Department Modules

The system covers the **complete lifecycle of a construction work order** across 13 departments:

| # | Department | Route | Description |
|---|------------|-------|-------------|
| 1 | **Work Receiving** | `/Departments/work-receiving-department` | Intake of new work orders with file attachments |
| 2 | **Emergency & Maintenance** | `/Departments/EmergencyMaintainence` | Handling urgent maintenance and emergency tasks |
| 3 | **Survey** | `/Departments/survey-department` | Site survey records and status tracking |
| 4 | **Permission** | `/Departments/permission-department` | Work permits and authorization management |
| 5 | **Safety** | `/Departments/safety-department` | Safety inspections, checklists, and compliance |
| 6 | **Work Execution** | `/Departments/work-execution-department` | Active construction work tracking and updates |
| 7 | **Permission Closing** | `/Departments/permission-closing-department` | Closure of work permits after completion |
| 8 | **Work Closing** | `/Departments/work-closing-department` | Final work order sign-off and documentation |
| 9 | **Drawing Department** | `/Departments/drawing` | Technical drawings and design document management |
| 10 | **GIS Department** | `/Departments/gis` | Geographic information and site mapping |
| 11 | **Store** | `/Departments/store` | Materials and inventory management |
| 12 | **Invoice** | `/Departments/Invoice` | Invoice creation and PDF generation |
| 13 | **Laboratory** | `/Departments/Laboratory` | Lab testing records and results |

---

## 📡 Backend API Endpoints

### Core Routes (server.js)
```
GET    /server                        Health check
GET    /api/work_receiving            Get all work orders
POST   /api/save-work_receiving       Save new work order (with file upload)
GET    /api/download/:id              Download work order files (ZIP)
POST   /api/update-current-department Update work order department
POST   /api/send-email                Send email notification
GET    /api/users                     Get all users
GET    /api/stats                     Dashboard statistics
GET    /api/recent-work-orders        Recent work order list
GET    /api/chart-stats               Department chart data
POST   /api/usermanagement/save_users Create new user
```

### Module Routes
```
/api/survey/*               Survey department operations
/api/permission/*           Permission management
/api/safety/*               Safety department operations
/api/work-execution/*       Work execution tracking
/api/permission-closing/*   Permission closing workflows
/api/work-closing/*         Work closing workflows
/api/drawing-department/*   Drawing department management
/api/gis/*                  GIS operations
/api/management/*           Management operations
/api/store/*                Store and inventory
/api/invoice/*              Invoice generation
/api/Laboratory/*           Laboratory records
/api/EAM/*                  Emergency and maintenance
/api/usermanagement/*       User management
```

---

## 📁 Project Structure

```
construction-management-system/
│
├── 📂 src/                          # React Frontend
│   ├── 📂 components/               # Shared/global components
│   │   ├── AppLayout.js             # Main layout wrapper
│   │   ├── Sidebar.js               # Navigation sidebar
│   │   ├── Home.js                  # Dashboard with live stats & charts
│   │   ├── AuthContext.js           # Authentication state management
│   │   ├── PrivateRoute.js          # Route protection
│   │   ├── Management.js            # Management panel
│   │   ├── UserManagement.js        # User CRUD operations
│   │   ├── AIRecommendations.js     # AI-powered construction assistant
│   │   ├── DepartmentList.js        # Department selection view
│   │   ├── PasswordGate.js          # Login/auth gate
│   │   └── CredentialForm.js        # Credential input form
│   │
│   ├── 📂 Departments/              # Department-specific modules
│   │   ├── WorkRecieving.js         # Work order intake
│   │   ├── EmergencyMaintainence.js # Emergency management
│   │   ├── Survey.js                # Survey operations
│   │   ├── Permission.js            # Work permits
│   │   ├── SafetyDepartment.js      # Safety compliance
│   │   ├── WorkExecution.js         # Construction execution
│   │   ├── PermissionClosing.js     # Permit closure
│   │   ├── WorkClosing.js           # Work order closing
│   │   ├── DrawingDepartment.js     # Drawing management
│   │   ├── GisDepartment.js         # GIS mapping
│   │   ├── StoreDepartment.js       # Inventory/store
│   │   ├── Invoice.js               # Invoice generation
│   │   └── Laboratory.js            # Lab testing records
│   │
│   ├── 📂 i18n/                     # Internationalization
│   │   ├── i18n.js                  # i18next configuration
│   │   └── locales/
│   │       ├── en/                  # English translations
│   │       └── ar/                  # Arabic translations
│   │
│   ├── 📂 styles/                   # Global stylesheets
│   │   ├── design-system.css        # Core design system
│   │   └── professional-department.css
│   │
│   └── App.js                       # Root component & route definitions
│
├── 📂 node_backend/                 # Node.js Backend
│   ├── server.js                    # Main server (Express + MySQL pool)
│   ├── survey.js                    # Survey API routes
│   ├── permission.js                # Permission API routes
│   ├── safety.js                    # Safety API routes
│   ├── workExecution.js             # Work execution routes (49KB)
│   ├── permissionclosing.js         # Permission closing routes (43KB)
│   ├── workclosing.js               # Work closing routes (47KB)
│   ├── drawingdep.js                # Drawing department routes
│   ├── gis.js                       # GIS routes
│   ├── management.js                # Management routes
│   ├── store.js                     # Store routes
│   ├── invoice.js                   # Invoice routes
│   ├── lab.js                       # Laboratory routes (55KB)
│   ├── emergencyandmaintainence.js  # EAM routes
│   ├── usermanagement.js            # User management routes
│   ├── passport.js                  # OAuth configuration
│   ├── generateInvoicePDF.js        # PDF generation utility
│   ├── railway.json                 # Railway deployment config
│   └── uploads/                     # Uploaded files storage
│
├── 📂 uploads/                      # Frontend uploads directory
├── 📂 public/                       # Static public assets
└── package.json                     # Frontend dependencies
```

---

## ⚙️ Installation & Setup

### Prerequisites
- **Node.js** v18 or higher
- **npm** v9 or higher
- **MySQL** database (local or Railway cloud)

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/malik-shaheer03/railway-construction-management-system.git
cd railway-construction-management-system
```

---

### 2️⃣ Setup the Backend

```bash
cd node_backend
npm install
```

Create a `.env` file inside `node_backend/`:

```env
MYSQL_HOST=your_mysql_host
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=railway
MYSQL_PORT=3306

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

Start the backend server:

```bash
node server.js
```

Backend runs on: `http://localhost:5000` ✅

---

### 3️⃣ Setup the Frontend

Go back to the root directory:

```bash
cd ..
npm install
npm start
```

Frontend runs on: `http://localhost:3000` ✅

---

## 🌐 Deployment

### Backend — Railway
The backend is deployed on **Railway** with the following config (`railway.json`):

```json
{
  "build": {
    "nixpacks": { "buildImage": "node:18" }
  },
  "deploy": {
    "startCommand": "node server.js",
    "healthcheckPath": "/simple-health",
    "healthcheckTimeout": 60
  }
}
```

**Live API:** `https://constructionproject-production.up.railway.app`

### Database — Railway MySQL
- Cloud MySQL hosted on Railway
- Connection pool with 10 connections for high availability
- Public networking enabled via TCP proxy

---

## 🔐 Authentication & Security

- **Password Gate** — App entry protected by a password gate (`/`)
- **Auth Context** — Global authentication state using React Context API
- **Private Routes** — All department routes protected via `PrivateRoute` component
- **localStorage Persistence** — Auth state persists across browser tabs
- **JWT** — JSON Web Tokens for secure API communication
- **bcryptjs** — Password hashing for stored credentials
- **CORS** — Configured for production domain

---

## 🌍 Bilingual Support

The system fully supports **Arabic (RTL) and English (LTR)**:

- **i18next** for translation management
- **i18next-browser-languagedetector** for auto-detecting browser language
- Translation files located in:
  - `src/i18n/locales/en/` — English
  - `src/i18n/locales/ar/` — Arabic

---

## 📊 Dashboard Features

The **Home Dashboard** provides real-time insights:

- 📈 **Bar Charts** — Per-department work order counts (using Recharts)
- 📋 **Recent Work Orders** — Latest activity feed
- 📊 **Stats Cards** — Total active works, pending permits, emergencies
- ⚡ **Live API Fetching** — All data fetched fresh on each dashboard load

---

## 👨‍💻 Author

**Muhammad Shaheer Malik**
- 🌐 [Portfolio](https://shaheer-portfolio-omega.vercel.app)
- 💼 [LinkedIn](https://linkedin.com/in/malik-shaheer03)
- 🐙 [GitHub](https://github.com/malik-shaheer03)
- 📸 [Instagram](https://instagram.com/malik_shaheer03)
- 📧 [Email Me](mailto:shaheermalik03@gmail.com)

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).
