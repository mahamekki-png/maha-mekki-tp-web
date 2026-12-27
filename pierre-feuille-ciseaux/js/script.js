// ==========================================
// PLAYROOM — Logique du jeu Pierre-Feuille-Ciseaux
// ==========================================

// Les choix possibles et leurs symboles.
const choices = {
  rock: { label: "Pierre", emoji: "✊" },
  paper: { label: "Feuille", emoji: "✋" },
  scissors: { label: "Ciseaux", emoji: "✌️" }
};

// Éléments HTML utilisés par le jeu.
const choiceButtons = document.querySelectorAll(".choice-button");
const playerScoreElement = document.querySelector("#player-score");
const computerScoreElement = document.querySelector("#computer-score");
const playerChoiceElement = document.querySelector("#player-choice");
const computerChoiceElement = document.querySelector("#computer-choice");
const resultTitle = document.querySelector("#result-title");
const resultDescription = document.querySelector("#result-description");
const roundNumber = document.querySelector("#round-number");
const arena = document.querySelector("#arena");
const resetButton = document.querySelector("#reset-button");
const historyList = document.querySelector("#history-list");
const historyCount = document.querySelector("#history-count");
const progressText = document.querySelector("#progress-text");
const progressFill = document.querySelector("#progress-fill");
const playerProgress = document.querySelector("#player-progress");
const winnerDialog = document.querySelector("#winner-dialog");
const winnerIcon = document.querySelector("#winner-icon");
const winnerTitle = document.querySelector("#winner-title");
const winnerDescription = document.querySelector("#winner-description");
const playAgainButton = document.querySelector("#play-again-button");

const winningScore = 5;

// État de la partie.
let playerScore = 0;
let computerScore = 0;
let round = 0;
let gameFinished = false;

// L'ordinateur choisit au hasard une option.
function getComputerChoice() {
  const availableChoices = Object.keys(choices);
  const randomIndex = Math.floor(Math.random() * availableChoices.length);

  return availableChoices[randomIndex];
}

// Détermine le résultat d'une manche.
function getRoundResult(playerChoice, computerChoice) {
  if (playerChoice === computerChoice) {
    return "draw";
  }

  const playerWins =
    (playerChoice === "rock" && computerChoice === "scissors") ||
    (playerChoice === "paper" && computerChoice === "rock") ||
    (playerChoice === "scissors" && computerChoice === "paper");

  return playerWins ? "win" : "lose";
}

// Met à jour les symboles affichés dans l'arène.
function displayChoices(playerChoice, computerChoice) {
  playerChoiceElement.querySelector(".choice-emoji").textContent =
    choices[playerChoice].emoji;

  computerChoiceElement.querySelector(".choice-emoji").textContent =
    choices[computerChoice].emoji;

  playerChoiceElement.setAttribute(
    "aria-label",
    `Ton choix : ${choices[playerChoice].label}`
  );

  computerChoiceElement.setAttribute(
    "aria-label",
    `Choix de l'ordinateur : ${choices[computerChoice].label}`
  );
}

// Met à jour le texte qui annonce le résultat.
function displayRoundResult(result, playerChoice, computerChoice) {
  arena.classList.remove("is-win", "is-lose", "is-draw");

  if (result === "win") {
    resultTitle.textContent = "MANCHE GAGNÉE !";
    resultDescription.textContent =
      `${choices[playerChoice].label} bat ${choices[computerChoice].label}. Bien joué !`;
    arena.classList.add("is-win");
  } else if (result === "lose") {
    resultTitle.textContent = "MANCHE PERDUE !";
    resultDescription.textContent =
      `${choices[computerChoice].label} bat ${choices[playerChoice].label}. La prochaine sera la bonne !`;
    arena.classList.add("is-lose");
  } else {
    resultTitle.textContent = "ÉGALITÉ !";
    resultDescription.textContent =
      `Vous avez tous les deux choisi ${choices[playerChoice].label}. Aucun point marqué.`;
    arena.classList.add("is-draw");
  }
}

// Actualise les scores et la barre de progression.
function updateScoreboard() {
  playerScoreElement.textContent = playerScore;
  computerScoreElement.textContent = computerScore;

  progressText.textContent = `${playerScore} / ${winningScore}`;
  progressFill.className = `progress-${playerScore}`;
  playerProgress.setAttribute("aria-valuenow", playerScore);
}

// Ajoute une manche à l'historique.
function addHistoryItem(playerChoice, computerChoice, result) {
  const emptyMessage = historyList.querySelector(".history-empty");

  if (emptyMessage) {
    emptyMessage.remove();
  }

  const historyItem = document.createElement("li");
  historyItem.classList.add("history-item");

  const roundLabel = document.createElement("span");
  roundLabel.classList.add("history-round");
  roundLabel.textContent = `#${String(round).padStart(2, "0")}`;

  const matchLabel = document.createElement("p");
  matchLabel.classList.add("history-match");
  matchLabel.textContent =
    `${choices[playerChoice].emoji} ${choices[playerChoice].label}  `;
  const separator = document.createElement("span");
  separator.textContent = "VS";
  matchLabel.append(separator);
  matchLabel.append(
    `  ${choices[computerChoice].emoji} ${choices[computerChoice].label}`
  );

  const outcomeLabel = document.createElement("span");
  outcomeLabel.classList.add("history-outcome", result);

  const outcomeText = {
    win: "VICTOIRE",
    lose: "DÉFAITE",
    draw: "ÉGALITÉ"
  };

  outcomeLabel.textContent = outcomeText[result];

  historyItem.append(roundLabel, matchLabel, outcomeLabel);
  historyList.prepend(historyItem);

  historyCount.textContent =
    `${String(round).padStart(2, "0")} MANCHE${round > 1 ? "S" : ""}`;
}

// Affiche le gagnant lorsque l'un des joueurs atteint 5 points.
function finishGame() {
  gameFinished = true;

  choiceButtons.forEach((button) => {
    button.disabled = true;
  });

  if (playerScore === winningScore) {
    winnerIcon.textContent = "🏆";
    winnerTitle.textContent = "Tu as gagné !";
    winnerDescription.textContent =
      `Bravo ! Tu remportes le duel ${playerScore} à ${computerScore}.`;
  } else {
    winnerIcon.textContent = "🤖";
    winnerTitle.textContent = "L'ordinateur gagne !";
    winnerDescription.textContent =
      `Cette fois, l'ordinateur l'emporte ${computerScore} à ${playerScore}. Prends ta revanche !`;
  }

  winnerDialog.showModal();
  playAgainButton.focus();
}

// Joue une manche complète.
function playRound(playerChoice) {
  if (gameFinished) {
    return;
  }

  const computerChoice = getComputerChoice();
  const result = getRoundResult(playerChoice, computerChoice);

  round += 1;

  if (result === "win") {
    playerScore += 1;
  } else if (result === "lose") {
    computerScore += 1;
  }

  displayChoices(playerChoice, computerChoice);
  displayRoundResult(result, playerChoice, computerChoice);
  roundNumber.textContent = `MANCHE ${String(round).padStart(2, "0")}`;
  updateScoreboard();
  addHistoryItem(playerChoice, computerChoice, result);

  if (playerScore === winningScore || computerScore === winningScore) {
    finishGame();
  }
}

// Relie les trois boutons au jeu avec des événements JavaScript.
choiceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    playRound(button.dataset.choice);
  });
});

// Réinitialise le score, l'arène et l'historique.
function resetGame() {
  playerScore = 0;
  computerScore = 0;
  round = 0;
  gameFinished = false;

  playerChoiceElement.querySelector(".choice-emoji").textContent = "?";
  computerChoiceElement.querySelector(".choice-emoji").textContent = "?";

  playerChoiceElement.setAttribute("aria-label", "Ton choix");
  computerChoiceElement.setAttribute("aria-label", "Choix de l'ordinateur");

  resultTitle.textContent = "À TOI DE LANCER LA PARTIE";
  resultDescription.textContent = "Choisis ton arme ci-dessous pour commencer.";
  roundNumber.textContent = "MANCHE 01";

  arena.classList.remove("is-win", "is-lose", "is-draw");

  choiceButtons.forEach((button) => {
    button.disabled = false;
  });

  const dialogWasOpen = winnerDialog.open;

  if (dialogWasOpen) {
    winnerDialog.close();
  }

  historyList.replaceChildren();
  const emptyMessage = document.createElement("li");
  emptyMessage.classList.add("history-empty");
  emptyMessage.textContent =
    "Ton histoire commence au prochain choix. À toi de jouer !";
  historyList.append(emptyMessage);

  updateScoreboard();
  historyCount.textContent = "00 MANCHE";

  if (dialogWasOpen) {
    resetButton.focus();
  }
}

resetButton.addEventListener("click", resetGame);
playAgainButton.addEventListener("click", resetGame);

// Empêche de fermer la fenêtre sans réinitialiser la partie.
winnerDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  resetGame();
});

// État initial.
updateScoreboard();
