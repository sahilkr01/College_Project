# BuildCraft Studio Viva Guide (Interviewer Mode)

Prepared for: Project viva and technical defense  
Project type: Full-stack construction services web application  
Stack: Node.js + Express + EJS + MySQL

---

## 1. One-Page Project Summary

### What this project does
- It provides a public website for a construction company.
- Public visitors can:
  - view services,
  - view projects,
  - read about the company,
  - submit an inquiry form.
- Admin can:
  - login using email/password,
  - manage services (Create, Read, Update, Delete),
  - manage projects (Create, Read, Update, Delete),
  - manage inquiries (view, resolve, delete).

### Business problem solved
- Small service businesses usually need:
  - brand website,
  - inquiry capture,
  - content management without touching code.
- This project solves that with:
  - dynamic data from MySQL,
  - protected admin panel,
  - easy form-driven management.

### Why this architecture
- Express routing gives clear feature separation.
- EJS server-side rendering is simple for SEO-friendly pages.
- MySQL provides relational storage and easy querying.
- Session-based auth is enough for single-admin local deployment.

---

## 2. Technology Stack (What and Why)

### Runtime and server
- `Node.js`: JavaScript runtime for backend.
- `Express`: web framework for routing and middleware.

### View layer
- `EJS`: template engine to render HTML on server.

### Database
- `MySQL`: relational database for admins, services, projects, inquiries.
- `mysql2/promise`: async/await DB operations.

### Authentication and security helpers
- `express-session`: stores login session on server side.
- `bcryptjs`: verifies hashed passwords.
- `connect-flash`: one-time success/error messages.
- `method-override`: supports PUT/PATCH/DELETE in HTML forms.
- `slugify`: generates URL-safe slugs from titles.

### Frontend
- HTML via EJS templates
- CSS for custom design (public + admin stylesheets)
- Vanilla JS for menu animation, scroll reveal, confirm dialogs

---

## 3. Folder Structure and Responsibility

```text
config/
  db.js                  -> MySQL pool config
controllers/
  publicController.js    -> Public page logic + inquiry handling
  adminController.js     -> Admin auth + dashboard + CRUD logic
db/
  schema.sql             -> Table definitions
  seed.sql               -> Initial admin/services/projects data
middleware/
  auth.js                -> Route guards + auth locals
models/
  adminModel.js          -> Admin query methods
  serviceModel.js        -> Service query methods
  projectModel.js        -> Project query methods
  inquiryModel.js        -> Inquiry query methods
public/
  css/style.css          -> Public site styling
  css/admin.css          -> Admin panel styling
  js/main.js             -> Public interactions
  js/admin.js            -> Admin confirm dialogs
routes/
  publicRoutes.js        -> Public endpoints
  adminRoutes.js         -> Admin endpoints
scripts/
  init-db.js             -> One-command DB initialization
views/
  *.ejs                  -> Public + admin templates
server.js                -> Main app bootstrap
```

Interviewer note: This is a classic MVC-like structure adapted for Express (Routes -> Controllers -> Models -> DB + Views).

---

## 4. Application Bootstrap Deep Dive (`server.js`)

### Startup sequence
1. Loads environment variables via `dotenv`.
2. Creates Express app.
3. Sets EJS view engine and views directory.
4. Registers middleware in correct order:
   - parsers (`urlencoded`, `json`)
   - `method-override`
   - static assets
   - sessions
   - flash messages
   - auth locals
   - global locals (`currentPath`, flash arrays, `formData`)
5. Mounts routes:
   - `/` -> public routes
   - `/admin` -> admin routes
6. Adds fallback 404 and global 500 handlers.
7. Tests DB connection before starting server.

### Why DB check before listen
- Fails fast if DB is down.
- Prevents serving pages that will immediately crash.

### Important middleware behavior
- `res.locals.*` values are available in all EJS templates.
- `currentPath` enables active menu highlighting.
- `formData` allows sticky form fields after validation errors.

---

## 5. Database Connection (`config/db.js`)

### What it does
- Creates a reusable MySQL connection pool.
- Reads host/user/password/database/port from `.env`.
- Exports pool to all model files.

### Why pool, not single connection
- Better performance under concurrent requests.
- Handles reconnections and queueing safely.

---

## 6. Auth Middleware (`middleware/auth.js`)

### `ensureAdmin`
- If `req.session.admin` exists -> allow next middleware.
- Else -> set flash error and redirect to `/admin/login`.

### `redirectIfAuthenticated`
- If already logged in, prevent re-opening login page.
- Redirects logged-in admin directly to `/admin`.

### `attachAuthLocals`
- Puts current admin object into `res.locals.currentAdmin`.
- Used in admin topbar display.

---

## 7. Route Map (Complete)

### Public routes (`routes/publicRoutes.js`)
- `GET /` -> home page
- `GET /services` -> all services
- `GET /services/:slug` -> service detail
- `GET /projects` -> all projects
- `GET /about` -> about page with dynamic counts
- `GET /contact` -> inquiry form page
- `POST /contact` -> submit inquiry

### Admin routes (`routes/adminRoutes.js`)
- `GET /admin/login` -> login page
- `POST /admin/login` -> login action
- `POST /admin/logout` -> logout action
- `GET /admin` -> dashboard

Services:
- `GET /admin/services`
- `GET /admin/services/new`
- `POST /admin/services`
- `GET /admin/services/:id/edit`
- `PUT /admin/services/:id`
- `DELETE /admin/services/:id`

Projects:
- `GET /admin/projects`
- `GET /admin/projects/new`
- `POST /admin/projects`
- `GET /admin/projects/:id/edit`
- `PUT /admin/projects/:id`
- `DELETE /admin/projects/:id`

Inquiries:
- `GET /admin/inquiries`
- `PATCH /admin/inquiries/:id/resolve`
- `DELETE /admin/inquiries/:id`

---

## 8. Controller Layer Deep Dive

## 8.1 Public Controller (`controllers/publicController.js`)

### `homePage`
- Fetches featured services and featured projects in parallel (`Promise.all`).
- Renders `views/home.ejs`.

### `servicesPage`
- Fetches all services.
- Renders `views/services.ejs`.

### `serviceDetailPage`
- Fetches by slug.
- If missing, returns 404 template.
- Else renders `views/service-detail.ejs`.

### `projectsPage`
- Fetches all projects.
- Renders `views/projects.ejs`.

### `aboutPage`
- Fetches service count + project count.
- Renders `views/about.ejs`.

### `contactPage`
- Fetches services for dropdown list in inquiry form.
- Renders `views/contact.ejs`.

### `createInquiry`
- Reads and trims form values.
- Validates required fields: `name`, `email`, `message`.
- Validates email format with regex.
- On validation error:
  - sets flash error,
  - stores form data in flash,
  - redirects back to `/contact`.
- On success:
  - inserts inquiry into DB,
  - shows success flash,
  - redirects to `/contact`.

Interviewer point: Redirect-after-POST prevents duplicate form submissions on refresh.

## 8.2 Admin Controller (`controllers/adminController.js`)

### Utility helpers
- `toBoolean`: converts checkbox form values to true/false.
- `toInteger`: safely parses numbers with fallback.
- `makeUniqueSlug`: avoids slug collision by appending `-1`, `-2`, etc.

### Auth actions
- `showLoginPage`: renders login form.
- `login`:
  - validates input,
  - fetches admin by email,
  - compares password using bcrypt,
  - writes session admin object,
  - redirects to dashboard.
- `logout`: destroys session.

### Dashboard
- `dashboard`: loads total services, projects, new inquiries, all inquiries.

### Service management
- `listServices`: list table page.
- `newServiceForm`: render empty form.
- `createService`:
  - validate required fields,
  - generate unique slug,
  - insert into DB.
- `editServiceForm`: load existing data.
- `updateService`: validate + regenerate slug + update DB.
- `deleteService`: remove by ID.

### Project management
- Mirrors service logic with project-specific fields.

### Inquiry management
- `listInquiries`: ordered list (new first).
- `resolveInquiry`: sets status to `resolved`.
- `deleteInquiry`: deletes inquiry.

---

## 9. Model Layer Deep Dive

Models are thin query wrappers. Each model imports the pool from `config/db.js`.

## 9.1 `models/adminModel.js`
- `findByEmail(email)` -> returns admin row for login verification.

## 9.2 `models/serviceModel.js`
- `getAll()`: ordered by `display_order`, then recent.
- `getFeatured(limit)`: only featured rows.
- `getById(id)`, `getBySlug(slug)`.
- `slugExists(slug, excludeId)` for collision checking.
- `create(service)`, `update(id, service)`, `remove(id)`.
- `count()` for dashboard/about metrics.

## 9.3 `models/projectModel.js`
- Similar CRUD/count structure for projects.
- Uses `year_completed DESC` for sorting.

## 9.4 `models/inquiryModel.js`
- `create(inquiry)` from contact form.
- `getAll()` with custom ordering (`new` status first).
- `markResolved(id)`, `remove(id)`.
- `countNew()`, `countAll()` for dashboard cards.

### SQL injection defense
- All queries use parameterized placeholders (`?`), not string concatenation.

---

## 10. Database Schema Explanation (`db/schema.sql`)

## 10.1 `admins`
- Stores admin users.
- Important fields:
  - `email` unique
  - `password_hash` bcrypt hash (never plain password)

## 10.2 `services`
- Core service catalog shown on website.
- `slug` unique for SEO URL (`/services/:slug`).
- `is_featured` controls homepage highlight.
- `display_order` controls manual listing order.

## 10.3 `projects`
- Portfolio items.
- `year_completed` used in sorting and display.
- `is_featured` controls homepage section.

## 10.4 `inquiries`
- Leads submitted from contact form.
- `status`: enum `new` or `resolved`.
- Has indexes on `status` and `created_at` for efficient admin filtering/sorting.

---

## 11. Seed Data (`db/seed.sql`)

### What gets inserted
- 1 default admin account
- 5 service records
- 3 project records

### Why `ON DUPLICATE KEY UPDATE`
- Re-running seed updates existing rows instead of failing.
- Makes setup idempotent for development.

---

## 12. DB Initialization Script (`scripts/init-db.js`)

### Purpose
- One command setup: `npm run db:init`

### How it works
1. Reads `.env`.
2. Reads `db/schema.sql` and `db/seed.sql`.
3. Replaces default DB name `construction_hub` with `.env` `DB_NAME`.
4. Creates direct MySQL connection with `multipleStatements: true`.
5. Executes schema then seed.

### Why this matters in viva
- Shows automation mindset and reproducible environments.

---

## 13. View Layer (EJS Templates)

## 13.1 Public partials
- `views/partials/public/head.ejs`: meta tags, fonts, CSS/JS includes.
- `views/partials/public/nav.ejs`: responsive menu + active route state.
- `views/partials/public/flash.ejs`: success/error flash display.
- `views/partials/public/footer.ejs`: footer details.

## 13.2 Public pages
- `home.ejs`: hero + featured services/projects.
- `services.ejs`: all services cards.
- `service-detail.ejs`: details for selected service.
- `projects.ejs`: project portfolio.
- `about.ejs`: company overview + dynamic counts.
- `contact.ejs`: inquiry form with service + budget dropdown.
- `404.ejs`, `500.ejs`: error fallback pages.

## 13.3 Admin partials
- `views/partials/admin/head.ejs`: admin CSS/JS.
- `sidebar.ejs`: nav links.
- `topbar.ejs`: page title + user + logout.
- `flash.ejs`: alert messages.
- `footer.ejs`: layout close.

## 13.4 Admin pages
- `login.ejs`: login form.
- `dashboard.ejs`: metrics + quick actions.
- `services.ejs` + `service-form.ejs`: service CRUD UI.
- `projects.ejs` + `project-form.ejs`: project CRUD UI.
- `inquiries.ejs`: inquiry review actions.

---

## 14. Frontend Assets

## 14.1 Public JS (`public/js/main.js`)
- Mobile menu toggle (adds/removes `open` class).
- Scroll reveal animation via `IntersectionObserver`.

## 14.2 Admin JS (`public/js/admin.js`)
- Adds browser confirm dialog before destructive form submissions.

## 14.3 CSS files
- `public/css/style.css`: public site design, responsive layout, gradient style, cards, forms.
- `public/css/admin.css`: admin dashboard layout, table styles, forms, badges.

---

## 15. End-to-End Request Flows (Explain in Viva)

## Flow A: Public Home Page
1. Browser requests `GET /`.
2. Route matches `publicRoutes`.
3. `publicController.homePage` runs.
4. Fetches featured services/projects from models.
5. Model executes SQL against MySQL.
6. Controller renders `home.ejs` with data.

## Flow B: Contact Form Submission
1. User submits form to `POST /contact`.
2. `createInquiry` validates fields.
3. If invalid -> flash error + redirect back.
4. If valid -> `inquiryModel.create` inserts row.
5. Flash success + redirect back to form.

## Flow C: Admin Login
1. Admin submits `POST /admin/login`.
2. `adminController.login` fetches admin by email.
3. `bcrypt.compare` checks entered password against hash.
4. On success -> `req.session.admin` is set.
5. Redirect to `/admin`.

## Flow D: Service Update from Admin
1. Form sends POST with `?_method=PUT`.
2. `method-override` converts to PUT request.
3. Route `PUT /admin/services/:id` matched.
4. Controller validates + creates unique slug.
5. `serviceModel.update` executes SQL update.
6. Flash success, redirect list page.

---

## 16. Security and Reliability Talking Points

### Already implemented
- Passwords are hashed (bcrypt).
- Session-protected admin routes (`ensureAdmin`).
- SQL injection mitigation via parameterized queries.
- Server-side validation for key forms.
- 404 and 500 fallback handling.

### Improvements to mention in viva (future scope)
- Add CSRF protection (`csurf` or equivalent).
- Add rate limiting for login/inquiry APIs.
- Move session storage from memory to Redis/MySQL in production.
- Add stronger validation library (`Joi`/`Zod`).
- Add audit logging for admin actions.

---

## 17. Common Viva Questions with Strong Answers

### Architecture
Q1. Why did you use MVC-like separation?  
A. To isolate concerns: routes map URLs, controllers hold business logic, models handle SQL, and views only render UI. This improves maintainability and testability.

Q2. Why server-side rendering with EJS instead of React?  
A. Requirement was fast local deployment and straightforward admin forms. EJS is simpler, SEO-friendly, and avoids frontend build complexity.

Q3. Where is your application entry point?  
A. `server.js` initializes middleware, routes, error handlers, and starts server after DB connectivity check.

### Database
Q4. Why MySQL for this project?  
A. Data is relational: services, projects, inquiries, admins. MySQL handles constraints, indexes, and SQL querying well for this domain.

Q5. How do you avoid duplicate SEO URLs?  
A. Slug uniqueness is enforced at two layers: pre-check with `slugExists` and DB unique constraint on `slug`.

Q6. Why use indexes on inquiries?  
A. Admin workflow sorts/filter by status and time. Indexes on `status` and `created_at` speed up those operations.

### Authentication and Security
Q7. Is password stored in plain text?  
A. No. Only bcrypt hash is stored in `password_hash`.

Q8. How is session handled?  
A. `express-session` stores session server-side; authenticated admin info is stored in `req.session.admin`.

Q9. How are admin pages protected?  
A. `ensureAdmin` middleware blocks unauthenticated access and redirects to login.

Q10. How are SQL injections prevented?  
A. Queries use prepared placeholders (`?`) with `db.execute`, not string concatenation.

### Validation
Q11. What validation exists on contact form?  
A. Required checks for name/email/message and regex-based email format validation.

Q12. Why validate on server if HTML has required attribute?  
A. Client validation can be bypassed. Server validation is authoritative and secure.

### Middleware
Q13. Why middleware order matters in Express?  
A. Each middleware transforms req/res pipeline. For example, session must be set before flash and auth locals that rely on session.

Q14. Why method override is required?  
A. HTML forms natively support only GET and POST. For RESTful update/delete routes, we override method using `_method`.

### Async logic
Q15. Where did you optimize with `Promise.all`?  
A. In home/about/dashboard data fetches to execute independent queries in parallel.

Q16. Why use async/await in controllers?  
A. It keeps async flow readable and easier to error-handle with try/catch.

### Error handling
Q17. How are unknown routes handled?  
A. Final middleware renders `404.ejs`.

Q18. How are internal errors handled?  
A. Global error handler logs server error and renders `500.ejs`.

### Admin panel design
Q19. How is accidental delete prevented?  
A. Admin forms with destructive actions have `data-confirm`; `admin.js` asks confirmation.

Q20. What metrics are shown on dashboard?  
A. Total services, total projects, new inquiries, all inquiries.

### Deployment and operations
Q21. How do you initialize DB quickly?  
A. `npm run db:init` executes schema and seed automatically.

Q22. Why use `.env`?  
A. Keeps secrets/config out of source code and allows environment-specific values.

Q23. What if DB is down when app starts?  
A. Startup check fails and app exits with clear DB connection error.

### Scalability and improvements
Q24. Biggest production limitation currently?  
A. Session store is in-memory; for production we should use Redis or DB-backed session store.

Q25. Another improvement?  
A. Add role-based access if multiple admin users are needed.

### Practical understanding
Q26. Which file handles login password comparison?  
A. `controllers/adminController.js` using `bcrypt.compare`.

Q27. Which file defines schema?  
A. `db/schema.sql`.

Q28. Which file queries featured services?  
A. `models/serviceModel.js`, function `getFeatured`.

Q29. Which route handles inquiry submit?  
A. `POST /contact` in `routes/publicRoutes.js`.

Q30. Which middleware injects current admin for templates?  
A. `attachAuthLocals` in `middleware/auth.js`.

---

## 18. Interviewer Follow-up Round (Advanced)

Q31. Why not create foreign key between inquiries and services?  
A. Inquiry stores free-text `service_type` because user may describe custom needs. If strict categorization is required, service_id FK can be added.

Q32. Why regenerate slug on update?  
A. To keep URL aligned with updated title and preserve uniqueness. In production we may keep old slugs for SEO redirects.

Q33. How do flash messages survive redirect?  
A. `connect-flash` stores one-time messages in session and clears them after reading.

Q34. Why both `express.urlencoded` and `express.json`?  
A. URL-encoded handles HTML forms, JSON enables API-like payload support.

Q35. What happens if inquiry email format is invalid?  
A. Controller sets error flash + saves input in `formData` + redirects to contact page.

Q36. How does active menu highlighting work?  
A. `server.js` sets `res.locals.currentPath`, then nav EJS checks current path.

Q37. How does mobile menu work?  
A. `main.js` toggles `open` class on `.site-nav` and updates aria-expanded attribute.

Q38. Why not use ORM like Sequelize?  
A. Project scope favored simpler raw SQL and full control. For larger domain models, ORM can reduce boilerplate.

Q39. Explain one example of graceful UX after server validation fail.  
A. Contact form stores previous fields in flash (`formData`), so user input is not lost after redirect.

Q40. What is idempotency benefit in `seed.sql`?  
A. You can rerun seed without duplicate key crash due to `ON DUPLICATE KEY UPDATE`.

---

## 19. Viva Demo Script (What to Show Live)

1. Start server: `npm run dev`
2. Open home page and explain dynamic featured sections.
3. Open contact form and submit an inquiry.
4. In MySQL, show inquiry row insertion.
5. Login to admin panel.
6. Show dashboard metrics update.
7. Create a new service and verify it appears publicly.
8. Resolve inquiry and show status change in admin table.
9. Delete a sample row with confirm prompt.

---

## 20. Quick Revision Cheat Sheet

- Entry point: `server.js`
- DB config: `config/db.js`
- Route files: `routes/publicRoutes.js`, `routes/adminRoutes.js`
- Main logic: `controllers/publicController.js`, `controllers/adminController.js`
- DB query layer: `models/*.js`
- Schema/seed: `db/schema.sql`, `db/seed.sql`
- DB init command: `npm run db:init`
- Run command: `npm run dev`
- Admin login:
  - email: `admin@buildcraft.local`
  - password: `Admin@123`

---

## 21. Final Interviewer Closing Statement

If interviewer asks, "What did you personally implement?" answer:

"I implemented the full end-to-end stack: Express server setup, route architecture, controller business logic, MySQL schema and query models, session-based admin authentication, all EJS views for public and admin panels, frontend interactions, and DB initialization automation. I can trace each UI action to its controller and SQL query and explain tradeoffs and future production improvements."

