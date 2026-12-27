// Convertisseur : devises, températures et distances

document.addEventListener('DOMContentLoaded', () => {
  const mode = document.getElementById('mode');
  const valueInput = document.getElementById('value');
  const button = document.getElementById('convert');
  const result = document.getElementById('result');

  const TND_TO_EUR = 0.30; // taux approximatif, à ajuster

  function convert() {
    const v = parseFloat(valueInput.value);
    if (isNaN(v)) {
      result.textContent = 'Veuillez entrer une valeur valide.';
      return;
    }

    let out = '';
    switch (mode.value) {
      case 'dinar-euro':
        out = v + ' TND = ' + (v * TND_TO_EUR).toFixed(2) + ' EUR';
        break;
      case 'euro-dinar':
        out = v + ' EUR = ' + (v / TND_TO_EUR).toFixed(2) + ' TND';
        break;
      case 'celsius-fahrenheit':
        out = v + ' °C = ' + (v * 9 / 5 + 32).toFixed(1) + ' °F';
        break;
      case 'fahrenheit-celsius':
        out = v + ' °F = ' + ((v - 32) * 5 / 9).toFixed(1) + ' °C';
        break;
      case 'km-miles':
        out = v + ' km = ' + (v * 0.621371).toFixed(2) + ' miles';
        break;
    }
    result.textContent = out;
  }

  button.addEventListener('click', convert);
});
