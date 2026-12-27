// Pierre - Feuille - Ciseaux contre l'ordinateur

document.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelectorAll('.choices button');
  const result = document.getElementById('result');
  const playerScoreEl = document.getElementById('player-score');
  const cpuScoreEl = document.getElementById('cpu-score');
  const resetBtn = document.getElementById('reset');

  const choices = ['pierre', 'feuille', 'ciseaux'];
  const beats = { pierre: 'ciseaux', feuille: 'pierre', ciseaux: 'feuille' };

  let playerScore = 0;
  let cpuScore = 0;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const player = btn.dataset.choice;
      const cpu = choices[Math.floor(Math.random() * choices.length)];

      if (player === cpu) {
        result.textContent = 'Égalité ! (' + player + ' vs ' + cpu + ')';
      } else if (beats[player] === cpu) {
        playerScore++;
        result.textContent = 'Gagné ! ' + player + ' bat ' + cpu + '.';
      } else {
        cpuScore++;
        result.textContent = 'Perdu... ' + cpu + ' bat ' + player + '.';
      }

      playerScoreEl.textContent = playerScore;
      cpuScoreEl.textContent = cpuScore;
    });
  });

  resetBtn.addEventListener('click', () => {
    playerScore = 0;
    cpuScore = 0;
    playerScoreEl.textContent = '0';
    cpuScoreEl.textContent = '0';
    result.textContent = 'Choisissez pour commencer !';
  });
});
