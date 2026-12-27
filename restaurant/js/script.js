// =========================
// ÉLÉA — Interactions
// =========================

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const navItems = document.querySelectorAll(".nav-link");
const bookingForm = document.querySelector("#booking-form");
const bookingDate = document.querySelector("#booking-date");
const formMessage = document.querySelector("#form-message");

// Ferme le menu de navigation sur mobile.
function closeMobileMenu() {
  navLinks.classList.remove("is-open");
  menuToggle.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Ouvrir le menu");
}

// Ouvre ou ferme le menu au clic sur le bouton.
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");

  menuToggle.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Fermer le menu" : "Ouvrir le menu"
  );
});

navItems.forEach((link) => {
  link.addEventListener("click", closeMobileMenu);
});

// Ferme le menu avec la touche Échap.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMobileMenu();
  }
});

// Empêche de choisir une date passée.
const today = new Date();
const localToday = new Date(
  today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

bookingDate.min = localToday;

// Affiche ou efface un message d'erreur sous un champ.
function showFieldError(fieldId, message) {
  const field = document.querySelector(`#${fieldId}`);
  const errorIds = {
    "customer-name": "name-error",
    "booking-date": "date-error",
    "guest-count": "guests-error",
    "customer-email": "email-error"
  };
  const error = document.querySelector(`#${errorIds[fieldId]}`);
  const fieldContainer = field.closest(".form-field");

  fieldContainer.classList.toggle("has-error", Boolean(message));
  if (error) {
    error.textContent = message;
  }
}

// Vérifie les informations avant d'afficher la confirmation.
bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.querySelector("#customer-name").value.trim();
  const date = bookingDate.value;
  const guests = document.querySelector("#guest-count").value;
  const email = document.querySelector("#customer-email").value.trim();

  const nameError = name.length < 2
    ? "Veuillez saisir un nom d'au moins 2 caractères."
    : "";
  const dateError = !date
    ? "Veuillez choisir une date."
    : date < localToday
      ? "La date ne peut pas être dans le passé."
      : "";
  const guestsError = !guests
    ? "Veuillez choisir le nombre de personnes."
    : "";
  const emailError = email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? "Veuillez saisir une adresse e-mail valide."
    : "";

  showFieldError("customer-name", nameError);
  showFieldError("booking-date", dateError);
  showFieldError("guest-count", guestsError);
  showFieldError("customer-email", emailError);

  const isValid = !(nameError || dateError || guestsError || emailError);

  formMessage.classList.toggle("error", !isValid);

  if (!isValid) {
    formMessage.textContent = "Veuillez corriger les champs indiqués.";
    return;
  }

  const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR");
  formMessage.textContent =
    `Merci ${name} ! Votre demande pour ${guests} personne(s), le ${formattedDate}, est prête. Ceci est une démonstration : aucune réservation réelle n'a été envoyée.`;

  bookingForm.reset();
  bookingDate.min = localToday;
});
