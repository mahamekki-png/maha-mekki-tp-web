// Chaque valeur indique combien d'unités de base vaut l'unité (mètre ou kilogramme).
const factors = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000 },
  mass: { mg: 0.000001, g: 0.001, kg: 1, t: 1000 }
};
const temperatureUnits = ["°C", "°F", "K"];

const category = document.querySelector("#category");
const valueInput = document.querySelector("#value");
const fromUnit = document.querySelector("#from");
const toUnit = document.querySelector("#to");
const swapButton = document.querySelector("#swap");
const errorMessage = document.querySelector("#error");
const result = document.querySelector("#result");

// Remplit les deux listes selon la catégorie choisie.
function fillUnits() {
  const units = category.value === "temperature"
    ? temperatureUnits
    : Object.keys(factors[category.value]);

  fromUnit.replaceChildren(...units.map((unit) => new Option(unit)));
  toUnit.replaceChildren(...units.map((unit) => new Option(unit)));
  toUnit.selectedIndex = 1;
}

// La température passe d'abord par les degrés Celsius.
function convertTemperature(value, from, to) {
  let celsius = value;
  if (from === "°F") celsius = (value - 32) * 5 / 9;
  if (from === "K") celsius = value - 273.15;

  if (to === "°F") return celsius * 9 / 5 + 32;
  if (to === "K") return celsius + 273.15;
  return celsius;
}

// Vérifie la saisie, convertit et affiche le résultat.
function convert() {
  const text = valueInput.value.trim().replace(",", ".");
  const value = Number(text);
  let error = "";

  if (text === "") {
    error = "Saisissez une valeur.";
  } else if (!Number.isFinite(value)) {
    error = "Saisissez un nombre, par exemple 12,5.";
  }

  errorMessage.textContent = error;
  if (error) {
    result.textContent = "";
    return;
  }

  const from = fromUnit.value;
  const to = toUnit.value;
  const converted = category.value === "temperature"
    ? convertTemperature(value, from, to)
    : value * factors[category.value][from] / factors[category.value][to];

  const format = (number) =>
    number.toLocaleString("fr-FR", { maximumSignificantDigits: 7 });
  result.textContent = `${format(value)} ${from} = ${format(converted)} ${to}`;
}

category.addEventListener("change", () => {
  fillUnits();
  convert();
});

swapButton.addEventListener("click", () => {
  [fromUnit.value, toUnit.value] = [toUnit.value, fromUnit.value];
  convert();
});

valueInput.addEventListener("input", convert);
fromUnit.addEventListener("change", convert);
toUnit.addEventListener("change", convert);

fillUnits();
convert();
