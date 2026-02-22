const bcrypt = require("bcryptjs");
const slugify = require("slugify");

const AdminModel = require("../models/adminModel");
const ServiceModel = require("../models/serviceModel");
const ProjectModel = require("../models/projectModel");
const InquiryModel = require("../models/inquiryModel");

function toBoolean(value) {
  return value === "on" || value === "1" || value === true;
}

function toInteger(value, fallback = 0) {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

async function makeUniqueSlug(label, existsCheck, excludeId = null) {
  const baseSlug = slugify(label || "item", {
    lower: true,
    strict: true,
    trim: true,
  });

  const rootSlug = baseSlug || "item";
  let candidate = rootSlug;
  let suffix = 1;

  while (await existsCheck(candidate, excludeId)) {
    candidate = `${rootSlug}-${suffix}`;
    suffix += 1;
  }

  return candidate;
}

function showLoginPage(req, res) {
  return res.render("admin/login", {
    title: "Admin Login",
    bodyClass: "admin-login-page",
  });
}

async function login(req, res, next) {
  const email = (req.body.email || "").trim().toLowerCase();
  const password = (req.body.password || "").trim();

  if (!email || !password) {
    req.flash("error", "Email and password are required.");
    return res.redirect("/admin/login");
  }

  try {
    const admin = await AdminModel.findByEmail(email);
    if (!admin) {
      req.flash("error", "Invalid email or password.");
      return res.redirect("/admin/login");
    }

    const passwordMatches = await bcrypt.compare(password, admin.password_hash);
    if (!passwordMatches) {
      req.flash("error", "Invalid email or password.");
      return res.redirect("/admin/login");
    }

    req.session.admin = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
    };

    req.flash("success", `Welcome back, ${admin.name}.`);
    return res.redirect("/admin");
  } catch (error) {
    return next(error);
  }
}

function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }
    return res.redirect("/admin/login");
  });
}

async function dashboard(req, res, next) {
  try {
    const [services, projects, newInquiries, totalInquiries] = await Promise.all([
      ServiceModel.count(),
      ProjectModel.count(),
      InquiryModel.countNew(),
      InquiryModel.countAll(),
    ]);

    return res.render("admin/dashboard", {
      title: "Admin Dashboard",
      bodyClass: "admin-page",
      metrics: {
        services,
        projects,
        newInquiries,
        totalInquiries,
      },
      activeSection: "dashboard",
    });
  } catch (error) {
    return next(error);
  }
}

async function listServices(req, res, next) {
  try {
    const services = await ServiceModel.getAll();
    return res.render("admin/services", {
      title: "Manage Services",
      bodyClass: "admin-page",
      services,
      activeSection: "services",
    });
  } catch (error) {
    return next(error);
  }
}

function newServiceForm(req, res) {
  return res.render("admin/service-form", {
    title: "Add Service",
    bodyClass: "admin-page",
    activeSection: "services",
    service: null,
    formAction: "/admin/services",
    formMethod: "POST",
  });
}

async function createService(req, res, next) {
  const payload = {
    title: (req.body.title || "").trim(),
    icon: (req.body.icon || "fa-solid fa-house").trim(),
    short_description: (req.body.short_description || "").trim(),
    description: (req.body.description || "").trim(),
    image_url: (req.body.image_url || "").trim(),
    is_featured: toBoolean(req.body.is_featured),
    display_order: toInteger(req.body.display_order, 0),
  };

  if (!payload.title || !payload.short_description || !payload.description) {
    req.flash("error", "Title, short description, and details are required.");
    return res.redirect("/admin/services/new");
  }

  try {
    payload.slug = await makeUniqueSlug(payload.title, ServiceModel.slugExists);
    await ServiceModel.create(payload);
    req.flash("success", "Service created successfully.");
    return res.redirect("/admin/services");
  } catch (error) {
    return next(error);
  }
}

async function editServiceForm(req, res, next) {
  try {
    const service = await ServiceModel.getById(req.params.id);
    if (!service) {
      req.flash("error", "Service not found.");
      return res.redirect("/admin/services");
    }

    return res.render("admin/service-form", {
      title: "Edit Service",
      bodyClass: "admin-page",
      activeSection: "services",
      service,
      formAction: `/admin/services/${service.id}?_method=PUT`,
      formMethod: "POST",
    });
  } catch (error) {
    return next(error);
  }
}

async function updateService(req, res, next) {
  const serviceId = Number(req.params.id);
  const payload = {
    title: (req.body.title || "").trim(),
    icon: (req.body.icon || "fa-solid fa-house").trim(),
    short_description: (req.body.short_description || "").trim(),
    description: (req.body.description || "").trim(),
    image_url: (req.body.image_url || "").trim(),
    is_featured: toBoolean(req.body.is_featured),
    display_order: toInteger(req.body.display_order, 0),
  };

  if (!payload.title || !payload.short_description || !payload.description) {
    req.flash("error", "Title, short description, and details are required.");
    return res.redirect(`/admin/services/${serviceId}/edit`);
  }

  try {
    payload.slug = await makeUniqueSlug(
      payload.title,
      ServiceModel.slugExists,
      serviceId
    );
    await ServiceModel.update(serviceId, payload);
    req.flash("success", "Service updated successfully.");
    return res.redirect("/admin/services");
  } catch (error) {
    return next(error);
  }
}

async function deleteService(req, res, next) {
  try {
    await ServiceModel.remove(req.params.id);
    req.flash("success", "Service deleted.");
    return res.redirect("/admin/services");
  } catch (error) {
    return next(error);
  }
}

async function listProjects(req, res, next) {
  try {
    const projects = await ProjectModel.getAll();
    return res.render("admin/projects", {
      title: "Manage Projects",
      bodyClass: "admin-page",
      projects,
      activeSection: "projects",
    });
  } catch (error) {
    return next(error);
  }
}

function newProjectForm(req, res) {
  return res.render("admin/project-form", {
    title: "Add Project",
    bodyClass: "admin-page",
    activeSection: "projects",
    project: null,
    formAction: "/admin/projects",
    formMethod: "POST",
  });
}

async function createProject(req, res, next) {
  const payload = {
    title: (req.body.title || "").trim(),
    location: (req.body.location || "").trim(),
    category: (req.body.category || "").trim(),
    year_completed: toInteger(req.body.year_completed, new Date().getFullYear()),
    summary: (req.body.summary || "").trim(),
    description: (req.body.description || "").trim(),
    image_url: (req.body.image_url || "").trim(),
    is_featured: toBoolean(req.body.is_featured),
  };

  if (!payload.title || !payload.summary || !payload.description) {
    req.flash("error", "Title, summary, and details are required.");
    return res.redirect("/admin/projects/new");
  }

  try {
    payload.slug = await makeUniqueSlug(payload.title, ProjectModel.slugExists);
    await ProjectModel.create(payload);
    req.flash("success", "Project added successfully.");
    return res.redirect("/admin/projects");
  } catch (error) {
    return next(error);
  }
}

async function editProjectForm(req, res, next) {
  try {
    const project = await ProjectModel.getById(req.params.id);
    if (!project) {
      req.flash("error", "Project not found.");
      return res.redirect("/admin/projects");
    }

    return res.render("admin/project-form", {
      title: "Edit Project",
      bodyClass: "admin-page",
      activeSection: "projects",
      project,
      formAction: `/admin/projects/${project.id}?_method=PUT`,
      formMethod: "POST",
    });
  } catch (error) {
    return next(error);
  }
}

async function updateProject(req, res, next) {
  const projectId = Number(req.params.id);
  const payload = {
    title: (req.body.title || "").trim(),
    location: (req.body.location || "").trim(),
    category: (req.body.category || "").trim(),
    year_completed: toInteger(req.body.year_completed, new Date().getFullYear()),
    summary: (req.body.summary || "").trim(),
    description: (req.body.description || "").trim(),
    image_url: (req.body.image_url || "").trim(),
    is_featured: toBoolean(req.body.is_featured),
  };

  if (!payload.title || !payload.summary || !payload.description) {
    req.flash("error", "Title, summary, and details are required.");
    return res.redirect(`/admin/projects/${projectId}/edit`);
  }

  try {
    payload.slug = await makeUniqueSlug(
      payload.title,
      ProjectModel.slugExists,
      projectId
    );
    await ProjectModel.update(projectId, payload);
    req.flash("success", "Project updated successfully.");
    return res.redirect("/admin/projects");
  } catch (error) {
    return next(error);
  }
}

async function deleteProject(req, res, next) {
  try {
    await ProjectModel.remove(req.params.id);
    req.flash("success", "Project deleted.");
    return res.redirect("/admin/projects");
  } catch (error) {
    return next(error);
  }
}

async function listInquiries(req, res, next) {
  try {
    const inquiries = await InquiryModel.getAll();
    return res.render("admin/inquiries", {
      title: "Client Inquiries",
      bodyClass: "admin-page",
      inquiries,
      activeSection: "inquiries",
    });
  } catch (error) {
    return next(error);
  }
}

async function resolveInquiry(req, res, next) {
  try {
    await InquiryModel.markResolved(req.params.id);
    req.flash("success", "Inquiry marked as resolved.");
    return res.redirect("/admin/inquiries");
  } catch (error) {
    return next(error);
  }
}

async function deleteInquiry(req, res, next) {
  try {
    await InquiryModel.remove(req.params.id);
    req.flash("success", "Inquiry deleted.");
    return res.redirect("/admin/inquiries");
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  showLoginPage,
  login,
  logout,
  dashboard,
  listServices,
  newServiceForm,
  createService,
  editServiceForm,
  updateService,
  deleteService,
  listProjects,
  newProjectForm,
  createProject,
  editProjectForm,
  updateProject,
  deleteProject,
  listInquiries,
  resolveInquiry,
  deleteInquiry,
};
