require("dotenv").config();

const path = require("path");
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const methodOverride = require("method-override");

const db = require("./config/db");
const publicRoutes = require("./routes/publicRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { attachAuthLocals } = require("./middleware/auth");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "frontend", "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "..", "frontend", "public")));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "replace-me-in-env",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 8,
      httpOnly: true,
      sameSite: "lax",
    },
  })
);
app.use(flash());
app.use(attachAuthLocals);

app.use((req, res, next) => {
  res.locals.currentPath = req.path;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.formData = req.flash("formData")[0] || {};
  next();
});

app.use("/", publicRoutes);
app.use("/admin", adminRoutes);

app.use((req, res) => {
  return res.status(404).render("404", {
    title: "Page Not Found",
    bodyClass: "public-page",
  });
});

app.use((error, req, res, _next) => {
  console.error("Unhandled error:", error);
  return res.status(500).render("500", {
    title: "Server Error",
    bodyClass: "public-page",
  });
});

async function startServer() {
  try {
    const connection = await db.getConnection();
    connection.release();
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
