/**
 * Team Agile Board - Vague Prompt Implementation
 * Generated spontaneously by AI Agent from an unstructured prompt.
 * Contains extra features: Web Audio synthesizer effects, Realtime search, Tag filters, Stats tracker.
 */

// Storage key self-invented by vague prompt
const STORAGE_KEY = 'TASK_BOARD_VAGUE_DATA_2026';
const THEME_KEY = 'TASK_BOARD_THEME_PREF';
const SOUND_KEY = 'TASK_BOARD_SOUND_PREF';

// Initial sample data if storage is empty
const defaultTasks = [
  {
    id: 'task-1',
    title: 'Nghiên cứu tài liệu SRS và phân rã use case hệ thống',
    assignee: 'Gia',
    tag: 'backend',
    status: 'done',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'task-2',
    title: 'Thiết kế giao diện Kanban board với tông màu tối/sáng',
    assignee: 'An',
    tag: 'frontend',
    status: 'doing',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'task-3',
    title: 'Cấu hình kết nối cơ sở dữ liệu MongoDB và Index',
    assignee: 'Bình',
    tag: 'database',
    status: 'todo',
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-4',
    title: 'Sửa lỗi crash khi parse chuỗi rỗng trong LocalStorage',
    assignee: 'Gia',
    tag: 'urgent',
    status: 'todo',
    createdAt: new Date().toISOString()
  }
];

// State
let tasks = [];
let soundEnabled = true;

// Web Audio API Sound Synthesizer (Generated spontaneously)
class SoundFX {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  playPop() {
    if (!soundEnabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playSuccess() {
    if (!soundEnabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.12, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.2);
    });
  }

  playDelete() {
    if (!soundEnabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }
}

const sfx = new SoundFX();

// Load & Save tasks
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      tasks = [...defaultTasks];
      saveTasks();
    } else {
      tasks = JSON.parse(raw);
    }
  } catch (err) {
    console.error('Lỗi khi đọc LocalStorage:', err);
    tasks = [...defaultTasks];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Không thể lưu LocalStorage:', err);
  }
  updateStats();
}

// Stats & Progress
function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  const statTotalEl = document.getElementById('statTotal');
  const statDoneEl = document.getElementById('statDone');
  const progressBarEl = document.getElementById('progressBar');
  const progressPercentEl = document.getElementById('progressPercent');

  if (statTotalEl) statTotalEl.textContent = total;
  if (statDoneEl) statDoneEl.textContent = done;
  if (progressBarEl) progressBarEl.style.width = `${percent}%`;
  if (progressPercentEl) progressPercentEl.textContent = `${percent}%`;
}

// Render cards
function render() {
  const searchKeyword = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  const selectedTag = document.getElementById('tagFilter')?.value || 'all';

  const filtered = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchKeyword) ||
      (task.assignee && task.assignee.toLowerCase().includes(searchKeyword));
    const matchesTag = selectedTag === 'all' || task.tag === selectedTag;
    return matchesSearch && matchesTag;
  });

  const columns = {
    todo: document.getElementById('list-todo'),
    doing: document.getElementById('list-doing'),
    done: document.getElementById('list-done')
  };

  const counts = { todo: 0, doing: 0, done: 0 };

  // Clear lists
  Object.values(columns).forEach(col => {
    if (col) col.innerHTML = '';
  });

  filtered.forEach(task => {
    counts[task.status] = (counts[task.status] || 0) + 1;
    const col = columns[task.status];
    if (!col) return;

    const card = document.createElement('article');
    card.className = 'task-card';
    card.draggable = true;
    card.dataset.id = task.id;

    // Tag display label & class
    const tagMap = {
      frontend: { label: 'Frontend', class: 'tag-frontend' },
      backend: { label: 'Backend', class: 'tag-backend' },
      database: { label: 'Database', class: 'tag-database' },
      urgent: { label: 'Gấp / Bug', class: 'tag-urgent' }
    };
    const tagInfo = tagMap[task.tag] || { label: task.tag, class: 'tag-frontend' };

    // Format date
    const dateObj = new Date(task.createdAt);
    const dateFormatted = `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${dateObj.getFullYear()}`;

    card.innerHTML = `
      <div class="card-top">
        <span class="tag-badge ${tagInfo.class}">${tagInfo.label}</span>
        <button class="btn-delete-card" title="Xóa task" data-action="delete" data-id="${task.id}">&times;</button>
      </div>
      <div class="card-title">${escapeHtml(task.title)}</div>
      <div class="card-meta">
        <span class="assignee-badge">👤 ${task.assignee ? escapeHtml(task.assignee) : 'Chưa giao'}</span>
        <span class="date-badge">📅 ${dateFormatted}</span>
      </div>
      <div class="card-actions">
        ${task.status !== 'todo' ? `<button class="move-btn" data-action="move-left" data-id="${task.id}">← Lùi</button>` : ''}
        ${task.status !== 'done' ? `<button class="move-btn" data-action="move-right" data-id="${task.id}">Tiến →</button>` : ''}
      </div>
    `;

    // Drag events
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    col.appendChild(card);
  });

  // Update pills
  const badgeTodo = document.getElementById('badge-todo');
  const badgeDoing = document.getElementById('badge-doing');
  const badgeDone = document.getElementById('badge-done');
  if (badgeTodo) badgeTodo.textContent = counts.todo;
  if (badgeDoing) badgeDoing.textContent = counts.doing;
  if (badgeDone) badgeDone.textContent = counts.done;

  updateStats();
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Drag & Drop
let draggedTaskId = null;

function handleDragStart(e) {
  draggedTaskId = this.dataset.id;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd() {
  this.classList.remove('dragging');
  document.querySelectorAll('.cards-list').forEach(c => c.classList.remove('drag-over'));
}

function setupDropZones() {
  const columns = document.querySelectorAll('.kanban-column');
  columns.forEach(col => {
    const list = col.querySelector('.cards-list');
    const targetStatus = col.dataset.status;

    list.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      list.classList.add('drag-over');
    });

    list.addEventListener('dragleave', () => {
      list.classList.remove('drag-over');
    });

    list.addEventListener('drop', (e) => {
      e.preventDefault();
      list.classList.remove('drag-over');
      if (!draggedTaskId) return;

      const task = tasks.find(t => t.id === draggedTaskId);
      if (task && task.status !== targetStatus) {
        task.status = targetStatus;
        if (targetStatus === 'done') {
          sfx.playSuccess();
        } else {
          sfx.playPop();
        }
        saveTasks();
        render();
      }
      draggedTaskId = null;
    });
  });
}

// Card button interactions
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;
  const id = btn.dataset.id;
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  if (action === 'delete') {
    tasks = tasks.filter(t => t.id !== id);
    sfx.playDelete();
    saveTasks();
    render();
  } else if (action === 'move-left') {
    if (task.status === 'done') task.status = 'doing';
    else if (task.status === 'doing') task.status = 'todo';
    sfx.playPop();
    saveTasks();
    render();
  } else if (action === 'move-right') {
    if (task.status === 'todo') {
      task.status = 'doing';
      sfx.playPop();
    } else if (task.status === 'doing') {
      task.status = 'done';
      sfx.playSuccess();
    }
    saveTasks();
    render();
  }
});

// Create task form
document.getElementById('createTaskForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const titleInput = document.getElementById('taskTitleInput');
  const assigneeInput = document.getElementById('taskAssigneeInput');
  const tagSelect = document.getElementById('taskTagSelect');

  const title = (titleInput.value || '').trim();
  const assignee = (assigneeInput.value || '').trim();
  const tag = tagSelect.value || 'frontend';

  if (!title) return;

  const newTask = {
    id: 'task-' + Date.now(),
    title: title,
    assignee: assignee,
    tag: tag,
    status: 'todo',
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask);
  sfx.playPop();
  saveTasks();
  render();

  titleInput.value = '';
  assigneeInput.value = '';
});

// Search and filter listeners
document.getElementById('searchInput')?.addEventListener('input', render);
document.getElementById('tagFilter')?.addEventListener('change', render);

// Theme Toggle
const themeBtn = document.getElementById('themeToggleBtn');
function applyTheme(isDark) {
  if (isDark) {
    document.body.classList.add('dark-mode');
    document.body.classList.remove('light-mode');
    if (themeBtn) themeBtn.textContent = '☀️ Chế độ sáng';
  } else {
    document.body.classList.add('light-mode');
    document.body.classList.remove('dark-mode');
    if (themeBtn) themeBtn.textContent = '🌙 Chế độ tối';
  }
}

themeBtn?.addEventListener('click', () => {
  const isDark = document.body.classList.contains('dark-mode');
  const next = !isDark;
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
});

// Sound Toggle
const soundBtn = document.getElementById('soundToggleBtn');
soundBtn?.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0');
  soundBtn.textContent = soundEnabled ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt';
});

// Initial boot
function init() {
  // Theme init
  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme === 'dark');

  // Sound init
  const savedSound = localStorage.getItem(SOUND_KEY);
  if (savedSound !== null) {
    soundEnabled = savedSound === '1';
    if (soundBtn) soundBtn.textContent = soundEnabled ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt';
  }

  loadTasks();
  setupDropZones();
  render();
}

window.addEventListener('DOMContentLoaded', init);
