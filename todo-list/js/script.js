// To-Do List : ajout, complétion, suppression, sauvegarde locale

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const emptyMsg = document.getElementById('empty-msg');

  let todos = JSON.parse(localStorage.getItem('todos') || '[]');

  function save() {
    localStorage.setItem('todos', JSON.stringify(todos));
  }

  function render() {
    list.innerHTML = '';
    emptyMsg.style.display = todos.length === 0 ? 'block' : 'none';

    todos.forEach((todo, index) => {
      const li = document.createElement('li');
      if (todo.done) li.classList.add('done');

      const span = document.createElement('span');
      span.textContent = todo.text;
      span.style.cursor = 'pointer';
      span.addEventListener('click', () => {
        todos[index].done = !todos[index].done;
        save();
        render();
      });

      const del = document.createElement('button');
      del.className = 'delete';
      del.textContent = '✕';
      del.addEventListener('click', () => {
        todos.splice(index, 1);
        save();
        render();
      });

      li.append(span, del);
      list.appendChild(li);
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    todos.push({ text, done: false });
    input.value = '';
    save();
    render();
  });

  render();
});
