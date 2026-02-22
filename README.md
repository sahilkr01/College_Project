# BuildCraft Studio

Full-stack construction services website with:
- Public frontend (home, services, projects, about, contact)
- Admin panel (login, dashboard, CRUD for services/projects, inquiry management)
- MySQL database integration
- Creative, responsive design for desktop and mobile

## Tech Stack
- Node.js
- Express
- EJS templates
- MySQL (`mysql2`)
- Session auth (`express-session`)

## Features
- Service pages for home renovation, home building, remodeling, interior and exterior design
- Contact/consultation form storing leads in MySQL
- Admin login/logout
- Admin CRUD:
  - Services
  - Projects
  - Inquiries (mark resolved / delete)
- Animated, easy-to-use UI with custom CSS design system

## Project Structure
```text
backend/
  server.js
  config/
  controllers/
  middleware/
  models/
  routes/
  db/
  scripts/

frontend/
  public/
  views/
```

Use this split to present code easily:
- `backend/` contains server, routes, controllers, models, DB, and utility scripts
- `frontend/` contains templates (`views`) and static files (`public`)

## 1) Install dependencies
```bash
npm install
```

## 2) Configure environment
Create `.env` from `.env.example`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=construction_hub
SESSION_SECRET=replace_with_a_secure_secret
```

## 3) Initialize database
Run:

```bash
npm run db:init
```

This command creates the database/tables and inserts demo data automatically.

## 4) Start local server
```bash
npm run dev
```

Open:
- Public site: `http://localhost:3000`
- Admin login: `http://localhost:3000/admin/login`

## Default Admin Credentials
- Email: `admin@buildcraft.local`
- Password: `Admin@123`

Change this immediately in production.

## Open-source image usage
Sample images are loaded from Unsplash CDN URLs and are intended as replaceable demo assets.
For production, verify attribution/licensing requirements for your final selected images.
