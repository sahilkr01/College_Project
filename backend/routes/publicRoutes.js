const express = require("express");
const publicController = require("../controllers/publicController");

const router = express.Router();

router.get("/", publicController.homePage);
router.get("/services", publicController.servicesPage);
router.get("/services/:slug", publicController.serviceDetailPage);
router.get("/projects", publicController.projectsPage);
router.get("/about", publicController.aboutPage);
router.get("/contact", publicController.contactPage);
router.post("/contact", publicController.createInquiry);

module.exports = router;

