# India Oil & Gas Infrastructure GIS Portal (OGIS)

A modern full-stack web-based GIS platform developed for educational and research purposes to visualize and explore India's publicly available oil and gas infrastructure, including pipelines, refineries, LNG terminals, compressor stations, city gate stations, and other related assets.

This portal uses a **modern industrial dark theme** with rich styling, smooth animations, and interactive analytical graphs.

---

## 🛠️ Technology Stack

- **Frontend**: React (TypeScript), Tailwind CSS, Leaflet Maps (`react-leaflet`), Recharts (Data Visualization)
- **Backend**: FastAPI (Python 3)
- **Database**: Dual-engine SQLite (local out-of-the-box development) and PostgreSQL / PostGIS (production deployment)

---

## 📂 Project Architecture

```text
oilandgaspipeline/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI application initialization & routers mount
│   │   ├── config.py        # Environment settings (JWT Secrets, DB URI)
│   │   ├── database.py      # SQLAlchemy session builders
│   │   ├── models.py        # SQLAlchemy schema mappings (User, Pipeline, Refinery, etc.)
│   │   ├── schemas.py       # Pydantic serialization schemas
│   │   ├── auth.py          # Password hashing (bcrypt) & JWT authorization
│   │   ├── seeder.py        # Database seed scripts with coordinates of Indian O&G assets
│   │   └── routers/         # API Endpoint controllers
│   └── requirements.txt     # Python backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable map panels, draw tools, info sections
│   │   ├── pages/           # Dashboard, Operators directory, Stats, Timeline, Admin panel
│   │   ├── App.tsx          # Central application router and parent state
│   │   └── index.css        # Stylesheets, animations, and Dark Mode leaflet filter
│   ├── package.json         # Frontend npm build scripts
│   └── index.html           # Document shell mounting fonts and Leaflet CSS
├── package.json             # Root npm scripts orchestrating development
└── README.md
```

---

## 🔐 Credentials & Access Control Tiers

The application handles actions based on user roles. You can log in using pre-seeded test accounts under the **Settings & Auth** tab:

| Role | Username | Password | Permitted Actions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` | Full access, user management, audit logs, backup JSON import/export, and CRUD deletions. |
| **Editor** | `editor` | `editor123` | GIS drafting board saves, research paper PDF uploads, catalog listings. |
| **Viewer** | `viewer` | `viewer123` | Standard guest views, searches, data exploration, download publications, timeline inspection. |

---

## 🚀 How to Run the Application

### 1. Prerequisite Installations
Ensure you have the following installed on your machine:
- **Node.js** (v18 or higher)
- **Python** (3.10 or higher)

### 2. Standard Workspace Setup
Install both frontend and backend dependencies in one command:
```bash
npm run setup
```

### 3. Run Dev Servers
Start both the React development server and the FastAPI backend server concurrently:
```bash
npm run dev
```

- **Frontend Application URL**: [http://localhost:5173](http://localhost:5173)
- **Backend API Swagger Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🗺️ Key Features Implemented

1. **Dashboard & Interactive Map (Module 3 & 4)**: A Leaflet map centered on India, featuring zoom, scale, coordinate tracking, fullscreen, and dark-themed OpenStreetMap tiles. Toggles for multiple layers (Oil pipelines, gas corridors, refineries, LNG terminals).
2. **Global Search Engine (Module 7)**: Search box with autocomplete suggestions, categorized results, and "zoom-to" map focusing. Saves recent searches to local browser storage.
3. **Operators Directory (Module 8)**: Dedicated views profiling major companies like GAIL, IOCL, BPCL, and HPCL with asset counters.
4. **Analytics Dashboard (Module 10)**: Real-time Recharts graphs representing pipeline lengths by operators, product splits, refinery capacities, and timeline growths. Export reports as PNG images or compile formatted PDF briefs.
5. **Research Library (Module 11)**: Directory of standards (OISD references) with categories and text filters. Allows uploading PDF books and downloading.
6. **GIS Drafting Board (Module 12)**: Vector drawing utility enabling lines, nodes, and circle drafting. Includes real-time Haversine distance calculations (in km) and area bounds (in km²), undo/redo points, GeoJSON/KML file downloads, and DB saves.
7. **Commissioning Timeline (Module 13)**: Chronological scrollable slide of milestones showing when India's refineries and pipelines were commissioned.
8. **Admin Panel (Module 14)**: Admin logs, user directories, role settings, delete triggers, and full JSON database dump export/import.
