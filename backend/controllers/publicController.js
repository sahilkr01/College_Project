const ServiceModel = require("../models/serviceModel");
const ProjectModel = require("../models/projectModel");
const InquiryModel = require("../models/inquiryModel");

async function homePage(req, res, next) {
  try {
    const [featuredServices, featuredProjects] = await Promise.all([
      ServiceModel.getFeatured(3),
      ProjectModel.getFeatured(3),
    ]);

    return res.render("home", {
      title: "Creative Construction & Renovation",
      bodyClass: "public-page",
      featuredServices,
      featuredProjects,
    });
  } catch (error) {
    return next(error);
  }
}

async function servicesPage(req, res, next) {
  try {
    const services = await ServiceModel.getAll();
    return res.render("services", {
      title: "Our Services",
      bodyClass: "public-page",
      services,
    });
  } catch (error) {
    return next(error);
  }
}

async function serviceDetailPage(req, res, next) {
  try {
    const service = await ServiceModel.getBySlug(req.params.slug);

    if (!service) {
      return res.status(404).render("404", {
        title: "Service Not Found",
        bodyClass: "public-page",
      });
    }

    return res.render("service-detail", {
      title: service.title,
      bodyClass: "public-page",
      service,
    });
  } catch (error) {
    return next(error);
  }
}

async function projectsPage(req, res, next) {
  try {
    const projects = await ProjectModel.getAll();

    return res.render("projects", {
      title: "Projects Portfolio",
      bodyClass: "public-page",
      projects,
    });
  } catch (error) {
    return next(error);
  }
}

async function aboutPage(req, res, next) {
  try {
    const [serviceCount, projectCount] = await Promise.all([
      ServiceModel.count(),
      ProjectModel.count(),
    ]);

    return res.render("about", {
      title: "About Us",
      bodyClass: "public-page",
      serviceCount,
      projectCount,
    });
  } catch (error) {
    return next(error);
  }
}

async function contactPage(req, res, next) {
  try {
    const services = await ServiceModel.getAll();
    return res.render("contact", {
      title: "Get a Free Consultation",
      bodyClass: "public-page",
      services,
    });
  } catch (error) {
    return next(error);
  }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

async function createInquiry(req, res, next) {
  const payload = {
    name: (req.body.name || "").trim(),
    email: (req.body.email || "").trim(),
    phone: (req.body.phone || "").trim(),
    service_type: (req.body.service_type || "").trim(),
    budget_range: (req.body.budget_range || "").trim(),
    message: (req.body.message || "").trim(),
  };

  if (!payload.name || !payload.email || !payload.message) {
    req.flash("error", "Name, email, and project message are required.");
    req.flash("formData", payload);
    return res.redirect("/contact");
  }

  if (!isValidEmail(payload.email)) {
    req.flash("error", "Please enter a valid email address.");
    req.flash("formData", payload);
    return res.redirect("/contact");
  }

  try {
    await InquiryModel.create(payload);
    req.flash(
      "success",
      "Thanks for reaching out. Our team will contact you within 24 hours."
    );
    return res.redirect("/contact");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  homePage,
  servicesPage,
  serviceDetailPage,
  projectsPage,
  aboutPage,
  contactPage,
  createInquiry,
};

