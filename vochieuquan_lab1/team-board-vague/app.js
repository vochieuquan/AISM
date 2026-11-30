// State management
let tasks = JSON.parse(localStorage.getItem('vague_tasks')) || [
  {
    id: '1',
    title: 'Khảo sát yêu cầu Lab 01',
    assignee: 'Võ Chiếu Quân',
    priority: 'high',
    status: 'done',
    createdAt: new Date().toLocaleDateString('vi-VN')
  },
  {
    id: '2',
    title: 'Xây dựng giao diện Drag and Drop',
    assignee: 'Quân Võ',
    priority: 'medium',
    status: 'doing',
    createdAt: new Date().toLocaleDateString('vi-VN')
  },
  {
    id: '3',
    title: 'Tối ưu hiệu năng và LocalStorage',
    assignee: 'Chiếu Quân',
    priority: 'low',
    status: 'todo',
    createdAt: new Date().toLocaleDateString('vi-VN')
  }
];

let currentFilter = 'all';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskTitle = document.getElementById('taskTitle');
const taskAssignee = document.getElementById('taskAssignee');
const taskPriority = document.getElementById('taskPriority');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const priorityFilter = document.getElementById('priorityFilter');

// Theme toggle logic (tính năng tự thêm)
themeToggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark-theme');
  const isDark = document.body.classList.contains('dark-theme');
  themeToggleBtn.innerHTML = isDark
    ? '<i class="fa-solid fa-sun"></i> Light Mode'
    : '<i class="fa-solid fa-moon"></i> Dark Mode';
  localStorage.setItem('vague_theme', isDark ? 'dark' : 'light');
});

// Load saved theme
if (localStorage.getItem('vague_theme') === 'dark') {
  document.body.classList.add('dark-theme');
  themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
}

// Filter change listener
priorityFilter.addEventListener('change', (e) => {
  currentFilter = e.target.value;
  renderTasks();
});

// Save to LocalStorage
function saveTasks() {
  localStorage.setItem('vague_tasks', JSON.stringify(tasks));
}

// Render tasks to board
function renderTasks() {
  const columns = {
    todo: document.getElementById('cards-todo'),
    doing: document.getElementById('cards-doing'),
    done: document.getElementById('cards-done')
  };

  const counts = {
    todo: 0,
    doing: 0,
    done: 0
  };

  // Clear current cards
  Object.values(columns).forEach(col => col.innerHTML = '');

  // Filter tasks
  const filteredTasks = currentFilter === 'all' 
    ? tasks 
    : tasks.filter(t => t.priority === currentFilter);

  filteredTasks.forEach(task => {
    counts[task.status] = (counts[task.status] || 0) + 1;

    const card = document.createElement('div');
    card.className = 'task-card';
    card.draggable = true;
    card.dataset.id = task.id;

    card.innerHTML = `
      <div class="card-tags">
        <span class="priority-tag priority-${task.priority}">${task.priority}</span>
        <button class="btn-delete" title="Xóa task" onclick="deleteTask('${task.id}')">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>
      <div class="card-title">${escapeHtml(task.title)}</div>
      <div class="card-footer">
        <span class="assignee-info">
          <i class="fa-regular fa-user"></i> ${escapeHtml(task.assignee || 'Unassigned')}
        </span>
        <span class="date-info">
          <i class="fa-regular fa-calendar"></i> ${task.createdAt}
        </span>
      </div>
    `;

    // Drag event listeners on card
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    if (columns[task.status]) {
      columns[task.status].appendChild(card);
    }
  });

  // Update badges
  document.getElementById('count-todo').textContent = counts.todo || 0;
  document.getElementById('count-doing').textContent = counts.doing || 0;
  document.getElementById('count-done').textContent = counts.done || 0;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Add new task
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) return;

  const newTask = {
    id: Date.now().toString(),
    title: title,
    assignee: taskAssignee.value.trim(),
    priority: taskPriority.value,
    status: 'todo',
    createdAt: new Date().toLocaleDateString('vi-VN')
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskTitle.value = '';
  taskAssignee.value = '';
  taskPriority.value = 'medium';
});

// Delete task
window.deleteTask = function(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
};

// Drag and Drop API Implementation (tính năng tự thêm)
let draggedCardId = null;

function handleDragStart(e) {
  draggedCardId = this.dataset.id;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
  this.classList.remove('dragging');
  document.querySelectorAll('.cards-container').forEach(c => c.classList.remove('drag-over'));
}

// Setup Column Drop zones
document.querySelectorAll('.board-column').forEach(column => {
  const container = column.querySelector('.cards-container');
  const targetStatus = column.dataset.status;

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    container.classList.add('drag-over');
  });

  container.addEventListener('dragleave', () => {
    container.classList.remove('drag-over');
  });

  container.addEventListener('drop', (e) => {
    e.preventDefault();
    container.classList.remove('drag-over');
    if (draggedCardId) {
      const task = tasks.find(t => t.id === draggedCardId);
      if (task && task.status !== targetStatus) {
        task.status = targetStatus;
        saveTasks();
        renderTasks();
      }
      draggedCardId = null;
    }
  });
});

// Initial render
renderTasks();
