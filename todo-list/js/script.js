'use strict';

// Sélection des éléments HTML utilisés par l'application.
const taskForm = document.querySelector('#task-form');
const taskInput = document.querySelector('#task-input');
const taskList = document.querySelector('#task-list');
const remainingCount = document.querySelector('#remaining-count');
const emptyState = document.querySelector('#empty-state');
const emptyTitle = document.querySelector('#empty-title');
const emptyCopy = document.querySelector('#empty-copy');
const formFeedback = document.querySelector('#form-feedback');
const filterButtons = document.querySelectorAll('.filter-button');
const clearCompletedButton = document.querySelector('#clear-completed');
const resetListButton = document.querySelector('#reset-list');
const todayLabel = document.querySelector('#today-label');

const STORAGE_KEY = 'atelier-todo-tasks';
let tasks = loadTasks();
let currentFilter = 'all';

// Affiche la date du jour dans l'en-tête de l'application.
const today = new Date();
todayLabel.textContent = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
}).format(today).toUpperCase();

// Récupère les tâches enregistrées, avec une protection en cas de données invalides.
function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

    if (!Array.isArray(parsedTasks)) {
      return [];
    }

    return parsedTasks.filter((task) => (
      task
      && typeof task.id === 'string'
      && typeof task.text === 'string'
      && typeof task.completed === 'boolean'
    ));
  } catch (error) {
    console.error('Impossible de charger les tâches sauvegardées :', error);
    return [];
  }
}

// Enregistre la liste actuelle dans le stockage local du navigateur.
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Impossible de sauvegarder les tâches :', error);
    formFeedback.textContent = 'La sauvegarde locale est indisponible sur ce navigateur.';
  }
}

// Crée un identifiant unique pour chaque tâche.
function createTaskId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

// Ajoute une tâche après vérification du contenu saisi.
function addTask(taskText) {
  const cleanText = taskText.trim();

  if (!cleanText) {
    formFeedback.textContent = 'Veuillez saisir une tâche avant de l\'ajouter.';
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: createTaskId(),
    text: cleanText,
    completed: false
  });

  saveTasks();
  renderTasks();
  formFeedback.textContent = 'Votre tâche a été ajoutée.';
  taskInput.value = '';
  taskInput.focus();
}

// Crée un bouton avec son texte, sa classe et son action accessible.
function createButton(className, label, text, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.textContent = text;
  button.dataset.action = action;
  return button;
}

// Construit une tâche sans injecter de HTML fourni par l'utilisateur.
function createTaskElement(task) {
  const listItem = document.createElement('li');
  listItem.className = 'task-item';
  listItem.dataset.id = task.id;

  if (task.completed) {
    listItem.classList.add('is-completed');
  }

  const article = document.createElement('article');
  article.className = 'task-card';

  const completeButton = createButton(
    'complete-button',
    task.completed ? `Marquer « ${task.text} » comme active` : `Terminer « ${task.text} »`,
    '✓',
    'toggle'
  );
  completeButton.setAttribute('aria-pressed', String(task.completed));

  const taskText = document.createElement('p');
  taskText.className = 'task-text';
  taskText.textContent = task.text;

  const actions = document.createElement('section');
  actions.className = 'task-actions';
  actions.setAttribute('aria-label', `Actions pour ${task.text}`);

  const editButton = createButton(
    'icon-button',
    `Modifier « ${task.text} »`,
    '✎',
    'edit'
  );

  const deleteButton = createButton(
    'icon-button delete-button',
    `Supprimer « ${task.text} »`,
    '×',
    'delete'
  );

  actions.append(editButton, deleteButton);
  article.append(completeButton, taskText, actions);
  listItem.append(article);

  return listItem;
}

// Affiche un formulaire d'édition directement dans la tâche sélectionnée.
function showEditForm(listItem, task) {
  const article = listItem.querySelector('.task-card');
  const editForm = document.createElement('form');
  editForm.className = 'edit-form';

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.maxLength = 120;
  editInput.value = task.text;
  editInput.setAttribute('aria-label', 'Modifier le texte de la tâche');

  const saveButton = document.createElement('button');
  saveButton.type = 'submit';
  saveButton.className = 'save-edit';
  saveButton.textContent = 'Enregistrer';

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.className = 'cancel-edit';
  cancelButton.textContent = 'Annuler';

  editForm.append(editInput, saveButton, cancelButton);
  article.replaceChildren(editForm);
  editInput.focus();
  editInput.select();

  // Efface le message d'erreur dès que l'utilisateur retape.
  editInput.addEventListener('input', () => editInput.setCustomValidity(''));

  editForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const updatedText = editInput.value.trim();

    if (!updatedText) {
      editInput.setCustomValidity('Le texte de la tâche ne peut pas être vide.');
      editInput.reportValidity();
      return;
    }

    task.text = updatedText;
    saveTasks();
    renderTasks();
    formFeedback.textContent = 'Votre tâche a été modifiée.';
  });

  cancelButton.addEventListener('click', renderTasks);
}

// Met à jour l'affichage, les filtres et le compteur.
function renderTasks() {
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === 'active') {
      return !task.completed;
    }

    if (currentFilter === 'completed') {
      return task.completed;
    }

    return true;
  });

  taskList.replaceChildren();

  visibleTasks.forEach((task) => {
    taskList.append(createTaskElement(task));
  });

  const activeCount = tasks.filter((task) => !task.completed).length;
  remainingCount.textContent = String(activeCount);
  emptyState.hidden = visibleTasks.length > 0;

  if (tasks.length === 0) {
    emptyTitle.textContent = 'Votre espace est libre.';
    emptyCopy.textContent = 'Ajoutez une tâche pour commencer votre journée.';
  } else if (visibleTasks.length === 0 && currentFilter === 'active') {
    emptyTitle.textContent = 'Tout est accompli.';
    emptyCopy.textContent = 'Aucune tâche active pour le moment.';
  } else if (visibleTasks.length === 0 && currentFilter === 'completed') {
    emptyTitle.textContent = 'Rien ici pour le moment.';
    emptyCopy.textContent = 'Les tâches terminées apparaîtront ici.';
  }

  clearCompletedButton.disabled = !tasks.some((task) => task.completed);
  clearCompletedButton.setAttribute('aria-disabled', String(clearCompletedButton.disabled));
}

// Ajoute une tâche avec le bouton ou la touche Entrée.
taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTask(taskInput.value);
});

// Gère les actions des tâches grâce à un seul écouteur d'événement.
taskList.addEventListener('click', (event) => {
  const actionButton = event.target.closest('button[data-action]');

  if (!actionButton) {
    return;
  }

  const listItem = actionButton.closest('.task-item');
  const selectedTask = tasks.find((task) => task.id === listItem.dataset.id);

  if (!selectedTask) {
    return;
  }

  const action = actionButton.dataset.action;

  if (action === 'toggle') {
    selectedTask.completed = !selectedTask.completed;
    saveTasks();
    renderTasks();
  }

  if (action === 'delete') {
    tasks = tasks.filter((task) => task.id !== selectedTask.id);
    saveTasks();
    renderTasks();
    formFeedback.textContent = 'La tâche a été supprimée.';
  }

  if (action === 'edit') {
    showEditForm(listItem, selectedTask);
  }
});

// Active le filtre choisi et met à jour son état accessible.
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle('is-active', isSelected);
      filterButton.setAttribute('aria-pressed', String(isSelected));
    });

    renderTasks();
  });
});

// Supprime toutes les tâches terminées.
clearCompletedButton.addEventListener('click', () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
  formFeedback.textContent = 'Les tâches terminées ont été effacées.';
});

// Réinitialise la liste après confirmation de l'utilisateur.
resetListButton.addEventListener('click', () => {
  if (tasks.length === 0) {
    formFeedback.textContent = 'Votre liste est déjà vide.';
    return;
  }

  const shouldReset = window.confirm('Voulez-vous vraiment supprimer toutes vos tâches ?');

  if (shouldReset) {
    tasks = [];
    saveTasks();
    currentFilter = 'all';

    filterButtons.forEach((button) => {
      const isSelected = button.dataset.filter === 'all';
      button.classList.toggle('is-active', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });

    renderTasks();
    formFeedback.textContent = 'Votre liste a été réinitialisée.';
  }
});

// Premier affichage au chargement de la page.
renderTasks();
