function ensureAdmin(req, res, next) {
  if (req.session?.admin) {
    return next();
  }

  req.flash("error", "Log in to access the admin panel.");
  return res.redirect("/admin/login");
}

function redirectIfAuthenticated(req, res, next) {
  if (req.session?.admin) {
    return res.redirect("/admin");
  }

  return next();
}

function attachAuthLocals(req, res, next) {
  res.locals.currentAdmin = req.session?.admin || null;
  next();
}

module.exports = {
  ensureAdmin,
  redirectIfAuthenticated,
  attachAuthLocals,
};

