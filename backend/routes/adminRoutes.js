const express = require("express");
const adminController = require("../controllers/adminController");
const { ensureAdmin, redirectIfAuthenticated } = require("../middleware/auth");

const router = express.Router();

router.get("/login", redirectIfAuthenticated, adminController.showLoginPage);
router.post("/login", redirectIfAuthenticated, adminController.login);
router.post("/logout", ensureAdmin, adminController.logout);

router.get("/", ensureAdmin, adminController.dashboard);

router.get("/services", ensureAdmin, adminController.listServices);
router.get("/services/new", ensureAdmin, adminController.newServiceForm);
router.post("/services", ensureAdmin, adminController.createService);
router.get("/services/:id/edit", ensureAdmin, adminController.editServiceForm);
router.put("/services/:id", ensureAdmin, adminController.updateService);
router.delete("/services/:id", ensureAdmin, adminController.deleteService);

router.get("/projects", ensureAdmin, adminController.listProjects);
router.get("/projects/new", ensureAdmin, adminController.newProjectForm);
router.post("/projects", ensureAdmin, adminController.createProject);
router.get("/projects/:id/edit", ensureAdmin, adminController.editProjectForm);
router.put("/projects/:id", ensureAdmin, adminController.updateProject);
router.delete("/projects/:id", ensureAdmin, adminController.deleteProject);

router.get("/inquiries", ensureAdmin, adminController.listInquiries);
router.patch("/inquiries/:id/resolve", ensureAdmin, adminController.resolveInquiry);
router.delete("/inquiries/:id", ensureAdmin, adminController.deleteInquiry);

module.exports = router;

