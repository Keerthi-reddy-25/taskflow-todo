/**
 * TaskFlow — app.js
 * Modular, state-driven To-Do application
 * Features: CRUD, localStorage, filtering, priority, animations
 */

'use strict';

/* =====================================================
   STATE
===================================================== */
let state = {
  tasks: [],          // Array of task objects
  filter: 'all',      // 'all' | 'active' | 'completed'
  searchQuery: '',    // Search text
  editingId: null,    // ID of task currently being edited
};

/* =====================================================
   CONSTANTS & DOM REFS
===================================================== */
const STORAGE_KEY = 'taskflow_tasks_v1';

const $ = (id) => document.getElementById(id);

const DOM = {
  form:          $('task-form'),
  taskInput:     $('task-input'),
  prioritySelect:$('priority-select'),
  categorySelect:$('category-select'),
  searchInput:   $('search-input'),
  inputError:    $('input-error'),
  taskList:      $('task-list'),
  emptyState:    $('empty-state'),
  emptyTitle:    $('empty-title'),
  emptyMsg:      $('empty-msg'),
  footerSummary: $('footer-summary'),
  activeCount:   $('active-count'),
  doneCount:     $('done-count'),
  badgeAll:      $('badge-all'),
  badgeActive:   $('badge-active'),
  badgeCompleted:$('badge-completed'),
  filterTabs:    document.querySelectorAll('.filter-tab'),
  selectAllBtn:  $('select-all-btn'),
  clearDoneBtn:  $('clear-done-btn'),
  progressBar:   $('progress-bar'),
  // Modal
  modalOverlay:  $('modal-overlay'),
  editInput:     $('edit-input'),
  editPriority:  $('edit-priority'),
  editCategory:  $('edit-category'),
  modalSaveBtn:  $('modal-save-btn'),
  modalCancelBtn:$('modal-cancel-btn'),
  modalCloseBtn: $('modal-close-btn'),
  // Toast
  toastContainer:$('toast-container'),
};

/* =====================================================
   TASK FACTORY
===================================================== */
/**
 * Creates a new task object
 * @param {string} text - Task description
 * @param {string} priority - 'high' | 'normal' | 'low'
 * @param {string} category - 'work' | 'personal' | etc
 * @returns {Object} Task object
 */
function createTask(text, priority = 'normal', category = 'other') {
  return {
    id:        `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    text:      text.trim(),
    priority,
    category,
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

/* =====================================================
   LOCALSTORAGE PERSISTENCE
===================================================== */
function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
}

/* =====================================================
   RENDER ENGINE
===================================================== */
/**
 * Returns tasks filtered by current state.filter and state.searchQuery
 */
function getFilteredTasks() {
  let filtered = state.tasks;
  
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(t => t.text.toLowerCase().includes(q));
  }

  switch (state.filter) {
    case 'active':    return filtered.filter(t => !t.completed);
    case 'completed': return filtered.filter(t =>  t.completed);
    default:          return filtered;
  }
}

/**
 * Formats ISO date string to readable time
 */
function formatDate(isoString) {
  const d = new Date(isoString);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1)   return 'Just now';
  if (diffMin < 60)  return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24)    return `${diffH}h ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Builds a single task list item element
 */
function buildTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.completed ? ' completed' : ''}`;
  li.dataset.id = task.id;
  li.setAttribute('role', 'listitem');

  const priorityLabel = task.priority === 'high' ? 'High priority' :
                        task.priority === 'low'  ? 'Low priority'  : '';
  
  const categoryLabels = {
    work: '💼 Work', personal: '🏠 Personal', health: '❤️ Health', study: '📚 Study', other: '📋 Other'
  };
  const catLabel = categoryLabels[task.category] || categoryLabels.other;

  li.innerHTML = `
    <input
      type="checkbox"
      class="task-checkbox"
      id="chk-${task.id}"
      aria-label="Mark '${escapeHtml(task.text)}' as ${task.completed ? 'active' : 'completed'}"
      ${task.completed ? 'checked' : ''}
      data-action="toggle"
      data-id="${task.id}"
    />
    <span class="priority-dot" data-priority="${task.priority}" aria-hidden="true"></span>
    <div class="task-text-wrap">
      <label for="chk-${task.id}" class="task-text">${escapeHtml(task.text)}</label>
      <div class="task-meta">
        Added ${formatDate(task.createdAt)}
      </div>
    </div>
    ${task.category !== 'other' ? `<span class="category-tag" data-cat="${task.category}">${catLabel.substring(3)}</span>` : ''}
    ${task.priority !== 'normal' ? `<span class="priority-badge" data-priority="${task.priority}" aria-label="${priorityLabel}">${task.priority === 'high' ? '🔴 High' : '⚫ Low'}</span>` : ''}
    <div class="task-actions" role="group" aria-label="Task actions">
      <button
        class="task-btn task-btn--edit"
        data-action="edit"
        data-id="${task.id}"
        aria-label="Edit task: ${escapeHtml(task.text)}"
        title="Edit"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      </button>
      <button
        class="task-btn task-btn--delete"
        data-action="delete"
        data-id="${task.id}"
        aria-label="Delete task: ${escapeHtml(task.text)}"
        title="Delete"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
          <path d="M10 11v6M14 11v6"/>
          <path d="M9 6V4h6v2"/>
        </svg>
      </button>
    </div>
  `;
  return li;
}

/**
 * Main render — updates the DOM to reflect current state
 */
function render() {
  const filtered = getFilteredTasks();

  // Render task list
  DOM.taskList.innerHTML = '';
  if (filtered.length === 0) {
    DOM.emptyState.hidden = false;
    DOM.emptyState.style.display = 'flex';
    setEmptyMessage();
  } else {
    DOM.emptyState.hidden = true;
    DOM.emptyState.style.display = 'none';
    const fragment = document.createDocumentFragment();
    filtered.forEach(task => fragment.appendChild(buildTaskElement(task)));
    DOM.taskList.appendChild(fragment);
  }

  updateStats();
}

function setEmptyMessage() {
  const msgs = {
    all:       { title: 'All caught up!',       msg: 'Add a new task above to get started.' },
    active:    { title: 'No active tasks!',     msg: 'All your tasks are completed. 🎉' },
    completed: { title: 'Nothing completed yet', msg: 'Complete some tasks to see them here.' },
  };
  const m = msgs[state.filter];
  DOM.emptyTitle.textContent = state.searchQuery ? 'No matches found' : m.title;
  DOM.emptyMsg.textContent   = state.searchQuery ? 'Try adjusting your search terms.' : m.msg;
}

function updateStats() {
  const total     = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const active    = total - completed;

  DOM.activeCount.textContent = active;
  DOM.doneCount.textContent   = completed;
  DOM.badgeAll.textContent       = total;
  DOM.badgeActive.textContent    = active;
  DOM.badgeCompleted.textContent = completed;

  // Update Progress Bar
  const progressPercent = total === 0 ? 0 : Math.round((completed / total) * 100);
  DOM.progressBar.style.width = `${progressPercent}%`;

  const remaining = active;
  DOM.footerSummary.textContent =
    remaining === 0 && total > 0
      ? 'All tasks completed! 🎉'
      : `${remaining} task${remaining !== 1 ? 's' : ''} remaining`;
}

/* =====================================================
   TASK CRUD OPERATIONS
===================================================== */
function addTask(text, priority, category) {
  const task = createTask(text, priority, category);
  state.tasks.unshift(task);  // newest first
  saveToStorage();
  render();
  showToast('Task added!', 'success');
  return task;
}

function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  
  if (task.completed) {
    triggerConfetti();
  }

  saveToStorage();
  render();
}

function deleteTask(id) {
  // Animate out before removing
  const li = DOM.taskList.querySelector(`[data-id="${id}"]`);
  if (li) {
    li.classList.add('removing');
    li.addEventListener('animationend', () => {
      state.tasks = state.tasks.filter(t => t.id !== id);
      saveToStorage();
      render();
    }, { once: true });
  } else {
    state.tasks = state.tasks.filter(t => t.id !== id);
    saveToStorage();
    render();
  }
  showToast('Task deleted', 'danger');
}

function updateTask(id, newText, newPriority, newCategory) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  task.text     = newText.trim();
  task.priority = newPriority;
  task.category = newCategory;
  saveToStorage();
  render();
  showToast('Task updated!', 'info');
}

function completeAll() {
  const hasIncomplete = state.tasks.some(t => !t.completed);
  state.tasks.forEach(t => { t.completed = hasIncomplete; });
  if (hasIncomplete) triggerConfetti(true);
  saveToStorage();
  render();
  showToast(hasIncomplete ? 'All tasks completed!' : 'All tasks reopened', 'info');
}

function clearCompleted() {
  const count = state.tasks.filter(t => t.completed).length;
  if (count === 0) { showToast('No completed tasks to clear', 'info'); return; }
  state.tasks = state.tasks.filter(t => !t.completed);
  saveToStorage();
  render();
  showToast(`${count} completed task${count !== 1 ? 's' : ''} cleared`, 'success');
}

/* =====================================================
   MODAL
===================================================== */
function openEditModal(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  state.editingId       = id;
  DOM.editInput.value   = task.text;
  DOM.editPriority.value= task.priority;
  DOM.editCategory.value= task.category || 'other';
  DOM.modalOverlay.hidden = false;
  DOM.editInput.focus();
  document.body.style.overflow = 'hidden';
}

function closeEditModal() {
  DOM.modalOverlay.hidden = true;
  state.editingId = null;
  document.body.style.overflow = '';
}

function saveEdit() {
  const text = DOM.editInput.value.trim();
  if (!text) {
    DOM.editInput.focus();
    DOM.editInput.style.borderColor = 'var(--clr-danger)';
    setTimeout(() => { DOM.editInput.style.borderColor = ''; }, 1500);
    return;
  }
  updateTask(state.editingId, text, DOM.editPriority.value, DOM.editCategory.value);
  closeEditModal();
}

/* =====================================================
   TOAST NOTIFICATIONS
===================================================== */
function showToast(message, type = 'info') {
  const icons = {
    success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
    danger:  `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    info:    `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `${icons[type] || icons.info}<span>${escapeHtml(message)}</span>`;

  DOM.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 2800);
}

function triggerConfetti(massive = false) {
  if (typeof confetti !== 'function') return;
  if (massive) {
    const duration = 3000;
    const end = Date.now() + duration;
    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#8b5cf6', '#0ea5e9', '#10b981'] });
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#f43f5e', '#f59e0b', '#38bdf8'] });
      if (Date.now() < end) requestAnimationFrame(frame);
    }());
  } else {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#8b5cf6', '#0ea5e9', '#10b981', '#f43f5e']
    });
  }
}

/* =====================================================
   UTILITY
===================================================== */
function escapeHtml(str) {
  const map = { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' };
  return String(str).replace(/[&<>"']/g, c => map[c]);
}

function setFilter(filter) {
  state.filter = filter;
  DOM.filterTabs.forEach(tab => {
    const isActive = tab.dataset.filter === filter;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive);
  });
  render();
}

/* =====================================================
   EVENT LISTENERS
===================================================== */

// -- Form submit (add task)
DOM.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = DOM.taskInput.value.trim();

  if (!text) {
    DOM.inputError.hidden = false;
    DOM.taskInput.focus();
    // Re-trigger animation
    DOM.inputError.style.animation = 'none';
    requestAnimationFrame(() => { DOM.inputError.style.animation = ''; });
    return;
  }

  DOM.inputError.hidden = true;
  DOM.inputError.style.display = 'none';
  const priority = DOM.prioritySelect.value;
  const category = DOM.categorySelect.value;
  addTask(text, priority, category);
  DOM.taskInput.value = '';
  DOM.prioritySelect.value = 'normal';
  DOM.categorySelect.value = 'other';
  DOM.taskInput.focus();
});

// Clear error on input
DOM.taskInput.addEventListener('input', () => {
  if (DOM.taskInput.value.trim()) {
    DOM.inputError.hidden = true;
    DOM.inputError.style.display = 'none';
  }
});

// Search input
DOM.searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  render();
});

// -- Delegated event listener on task list (toggle, edit, delete)
DOM.taskList.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;

  const action = target.dataset.action;
  const id     = target.dataset.id;

  if (action === 'toggle') toggleTask(id);
  if (action === 'edit')   openEditModal(id);
  if (action === 'delete') deleteTask(id);
});

// -- Filter tabs
DOM.filterTabs.forEach(tab => {
  tab.addEventListener('click', () => setFilter(tab.dataset.filter));
});

// -- Bulk actions
DOM.selectAllBtn.addEventListener('click', completeAll);
DOM.clearDoneBtn.addEventListener('click', clearCompleted);

// -- Modal
DOM.modalSaveBtn.addEventListener('click', saveEdit);
DOM.modalCancelBtn.addEventListener('click', closeEditModal);
DOM.modalCloseBtn.addEventListener('click', closeEditModal);

// Close modal on overlay click
DOM.modalOverlay.addEventListener('click', (e) => {
  if (e.target === DOM.modalOverlay) closeEditModal();
});

// Save on Enter in modal textarea (Ctrl+Enter)
DOM.editInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) saveEdit();
});

// Close modal on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !DOM.modalOverlay.hidden) closeEditModal();
});

/* =====================================================
   INIT
===================================================== */
function init() {
  state.tasks = loadFromStorage();
  render();
  DOM.taskInput.focus();
}

init();
