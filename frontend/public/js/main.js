// Mobile navigation: toggle menu visibility and keep aria-expanded in sync.
const toggleButton = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

if (toggleButton && nav) {
  toggleButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggleButton.setAttribute("aria-expanded", String(isOpen));
  });
}

// Reveal elements on scroll once they are 20% visible in the viewport.
const animatedElements = document.querySelectorAll("[data-animate]");
if (animatedElements.length > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // Apply visible state once, then stop observing for better performance.
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2,
    }
  );

  animatedElements.forEach((element) => observer.observe(element));
}
