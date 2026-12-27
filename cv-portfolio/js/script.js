const themeButton = document.querySelector("#theme-button");
const backTop = document.querySelector("#back-top");
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

// Mode sombre : le choix est gardé dans localStorage.
function setTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  themeButton.textContent = isDark ? "Mode clair" : "Mode sombre";
  themeButton.setAttribute("aria-pressed", String(isDark));
}

setTheme(localStorage.getItem("theme") === "dark");

themeButton.addEventListener("click", () => {
  const isDark = !document.documentElement.classList.contains("dark");
  setTheme(isDark);
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// Affiche le bouton « retour en haut » après 400 pixels.
window.addEventListener("scroll", () => {
  backTop.classList.toggle("visible", window.scrollY > 400);
});

// Anime chaque section quand elle devient visible.
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("shown");
      observer.unobserve(entry.target);
    }
  });
});

document.querySelectorAll("main > section:not(.hero)").forEach((section) => {
  section.classList.add("reveal");
  observer.observe(section);
});

// Validation du formulaire de contact.
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#name").value.trim();
  const email = document.querySelector("#email").value.trim();
  const message = document.querySelector("#message").value.trim();

  if (name.length < 2) {
    formStatus.textContent = "Veuillez saisir votre nom.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    formStatus.textContent = "Veuillez saisir une adresse e-mail valide.";
  } else if (message.length < 10) {
    formStatus.textContent = "Votre message doit contenir au moins 10 caractères.";
  } else {
    formStatus.textContent = "Formulaire valide. Démonstration : le message n’est pas envoyé.";
    form.reset();
  }
});
