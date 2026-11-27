// Ключі для збереження даних у localStorage
const STORAGE_KEY = 'reading_list_books_v1';
const THEME_KEY = 'reading_list_theme_v1';

// Отримання посилань на елементи DOM
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoStats = document.getElementById('todo-stats');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');
const themeToggleBtn = document.getElementById('theme-toggle');

// Стан застосунку: масив книг та поточний фільтр
let tasks = loadTasks();
let currentFilter = 'all';

// Ініціалізація теми та рендер списку при завантаженні сторінки
initTheme();
renderTasks();

/**
 * Завантажує та застосовує збережену тему оформлення
 */
function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    themeToggleBtn.textContent = '☀️';
  }
}

/**
 * Перемикає світлу та темну тему
 */
function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-theme');
  themeToggleBtn.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
}

/**
 * Завантажує масив книг із localStorage
 * @returns {Array} Масив об'єктів книг
 */
function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  try {
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    console.error('Помилка читання localStorage:', e);
    return [];
  }
}

/**
 * Зберігає поточний стан списку книг у localStorage
 */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Додає нову книгу до списку
 * @param {string} text Назва книги
 */
function addTask(text) {
  const trimmedText = text.trim();
  if (!trimmedText) return;

  const newTask = {
    id: Date.now().toString(),
    text: trimmedText,
    completed: false
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

/**
 * Перемикає статус книги (читаю / прочитане)
 * @param {string} id Ідентифікатор книги
 */
function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

/**
 * Видаляє книгу за її ідентифікатором
 * @param {string} id Ідентифікатор книги
 */
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

/**
 * Оновлює назву книги після редагування
 * @param {string} id Ідентифікатор книги
 * @param {string} newText Нова назва
 */
function editTask(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    deleteTask(id);
    return;
  }

  tasks = tasks.map(task =>
    task.id === id ? { ...task, text: trimmed } : task
  );
  saveTasks();
  renderTasks();
}

/**
 * Видаляє всі прочитані книги
 */
function clearCompleted() {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
}

/**
 * Оновлює лічильник книг (усього / читаю)
 */
function updateStats() {
  const total = tasks.length;
  const reading = tasks.filter(task => !task.completed).length;
  todoStats.textContent = `Усього: ${total} | Читаю: ${reading}`;
}

/**
 * Повертає відфільтрований список книг відповідно до обраного фільтра
 * @returns {Array}
 */
function getFilteredTasks() {
  if (currentFilter === 'active') {
    return tasks.filter(task => !task.completed);
  }
  if (currentFilter === 'completed') {
    return tasks.filter(task => task.completed);
  }
  return tasks;
}

/**
 * Відображає список книг у DOM
 */
function renderTasks() {
  todoList.innerHTML = '';
  const filteredTasks = getFilteredTasks();

  if (filteredTasks.length === 0) {
    const emptyMsg = document.createElement('li');
    emptyMsg.className = 'empty-message';
    emptyMsg.textContent = tasks.length === 0 
      ? 'Список порожній. Додайте першу книгу!' 
      : 'Немає книг у цій категорії.';
    todoList.appendChild(emptyMsg);
  } else {
    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `todo-item ${task.completed ? 'completed' : ''}`;

      // Ліва частина: чекбокс + назва книги
      const leftContainer = document.createElement('div');
      leftContainer.className = 'todo-left';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'todo-checkbox';
      checkbox.checked = task.completed;
      checkbox.addEventListener('change', () => toggleTask(task.id));

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = task.text;

      // Редагування назви по подвійному кліку
      span.addEventListener('dblclick', () => {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'edit-input';
        input.value = task.text;

        const saveEdit = () => editTask(task.id, input.value);

        input.addEventListener('blur', saveEdit);
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') saveEdit();
          if (e.key === 'Escape') renderTasks();
        });

        leftContainer.replaceChild(input, span);
        input.focus();
      });

      leftContainer.append(checkbox, span);

      // Кнопка видалення
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn-delete';
      deleteBtn.innerHTML = '&times;';
      deleteBtn.title = 'Видалити книгу';
      deleteBtn.addEventListener('click', () => deleteTask(task.id));

      li.append(leftContainer, deleteBtn);
      todoList.appendChild(li);
    });
  }

  updateStats();
}

// --- Обробники подій ---

// Відправка форми (натискання кнопки "Додати" або клавіші Enter)
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  addTask(todoInput.value);
  todoInput.value = '';
  todoInput.focus();
});

// Перемикання фільтрів (Все / Читаю / Прочитане)
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Очищення прочитаних книг
clearCompletedBtn.addEventListener('click', clearCompleted);

// Перемикання теми
themeToggleBtn.addEventListener('click', toggleTheme);
