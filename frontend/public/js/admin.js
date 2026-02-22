// Any form with data-confirm requires user confirmation before submission.
const guardedForms = document.querySelectorAll("form[data-confirm]");

guardedForms.forEach((form) => {
  form.addEventListener("submit", (event) => {
    // Allow a custom prompt per form; fall back to a generic safety check.
    const question = form.getAttribute("data-confirm") || "Are you sure?";
    if (!window.confirm(question)) {
      // Cancel submit when the user declines the confirmation dialog.
      event.preventDefault();
    }
  });
});
