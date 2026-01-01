let tasks = [];
let editingId = null;
let currentFilter = 'all';

// Load tasks from LocalStorage
function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) {
        tasks = JSON.parse(saved);
    }
    updateStats();
    renderTasks();
}

// Save tasks to LocalStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateStats();
}

// Update Stats
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    // Animate numbers
    animateValue("totalTasks", parseInt(document.getElementById('totalTasks').textContent), total, 500);
    animateValue("completedTasks", parseInt(document.getElementById('completedTasks').textContent), completed, 500);
    animateValue("pendingTasks", parseInt(document.getElementById('pendingTasks').textContent), pending, 500);
}

function animateValue(id, start, end, duration) {
    if (start === end) return;
    const range = end - start;
    let current = start;
    const increment = end > start ? 1 : -1;
    const stepTime = Math.abs(Math.floor(duration / range));
    const obj = document.getElementById(id);
    const timer = setInterval(function() {
        current += increment;
        obj.textContent = current;
        if (current == end) {
            clearInterval(timer);
        }
    }, Math.max(stepTime, 20));
}

// Add Task
function addTask() {
    const input = document.getElementById('taskInput');
    const dateTimeInput = document.getElementById('taskDateTime');
    const priorityInput = document.getElementById('taskPriority');
    
    const text = input.value.trim();
    if (text === '') {
        alert('Please enter a task description');
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        completed: false,
        datetime: dateTimeInput.value || null,
        priority: priorityInput.value,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(task);
    saveTasks();
    renderTasks();

    // Reset inputs
    input.value = '';
    dateTimeInput.value = '';
    priorityInput.value = 'medium';
}

// Toggle Complete
function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// Delete Task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        const element = document.querySelector(`[data-id="${id}"]`);
        if(element) {
            element.style.opacity = '0';
            element.style.transform = 'translateX(20px)';
        }
        
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            renderTasks();
        }, 300);
    }
}

// Edit Functions
function startEdit(id) {
    editingId = id;
    renderTasks();
}

function saveEdit(id) {
    const task = tasks.find(t => t.id === id);
    const newText = document.getElementById(`edit-text-${id}`).value.trim();
    const newDateTime = document.getElementById(`edit-datetime-${id}`).value;
    const newPriority = document.getElementById(`edit-priority-${id}`).value;

    if (newText === '') {
        alert('Task cannot be empty!');
        return;
    }

    task.text = newText;
    task.datetime = newDateTime || null;
    task.priority = newPriority;
    
    editingId = null;
    saveTasks();
    renderTasks();
}

function cancelEdit() {
    editingId = null;
    renderTasks();
}

// Filter Functions
function filterTasks(filter) {
    currentFilter = filter;
    
    // Update UI
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderTasks();
}

function getFilteredTasks() {
    switch(currentFilter) {
        case 'active':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        case 'high':
            return tasks.filter(t => t.priority === 'high');
        default:
            return tasks;
    }
}

// Helpers
function formatDateTime(datetime) {
    if (!datetime) return '';
    const date = new Date(datetime);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    const options = { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
    };
    
    return (isToday ? 'Today, ' : '') + date.toLocaleString('en-US', options);
}

function getPriorityLabel(priority) {
    const labels = {
        high: 'High',
        medium: 'Medium',
        low: 'Low'
    };
    return labels[priority] || labels.medium;
}

// Render Loop
function renderTasks() {
    const container = document.getElementById('tasksList');
    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <h3>${currentFilter === 'all' && tasks.length === 0 ? 'No tasks yet' : 'No tasks found'}</h3>
                <p>${currentFilter === 'all' && tasks.length === 0 ? 'Get started by adding a task above!' : 'Try changing your filters'}</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredTasks.map(task => {
        // Edit Mode Template
        if (editingId === task.id) {
            return `
                <div class="task-item edit-mode">
                    <div class="edit-input-group">
                        <input type="text" id="edit-text-${task.id}" value="${task.text}" placeholder="Task description" />
                        <div class="datetime-priority-row">
                            <input type="datetime-local" id="edit-datetime-${task.id}" value="${task.datetime || ''}" />
                            <select id="edit-priority-${task.id}">
                                <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Low Priority</option>
                                <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Medium Priority</option>
                                <option value="high" ${task.priority === 'high' ? 'selected' : ''}>High Priority</option>
                            </select>
                        </div>
                    </div>
                    <div class="edit-actions">
                        <button class="cancel-btn" onclick="cancelEdit()">Cancel</button>
                        <button class="save-btn" onclick="saveEdit(${task.id})">Save Changes</button>
                    </div>
                </div>
            `;
        }

        // View Mode Template
        return `
            <div class="task-item ${task.completed ? 'completed' : ''} priority-${task.priority}" data-id="${task.id}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                        onclick="toggleComplete(${task.id})" />
                
                <div class="task-content">
                    <div class="task-text">${task.text}</div>
                    <div class="task-meta">
                        ${task.datetime ? `
                            <span class="task-datetime">
                                <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="margin-right:4px">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                ${formatDateTime(task.datetime)}
                            </span>
                        ` : ''}
                        <span class="task-priority priority-tag-${task.priority}">${getPriorityLabel(task.priority)}</span>
                    </div>
                </div>

                <div class="task-actions">
                    <button class="icon-btn edit-btn" onclick="startEdit(${task.id})" title="Edit">
                        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button class="icon-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete">
                        <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Initialize
document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

loadTasks();