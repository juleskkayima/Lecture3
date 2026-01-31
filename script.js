// Task Manager Application for Git/GitHub Learning

// DOM Elements
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');
const gitCommitsEl = document.getElementById('gitCommits');
const currentTimeEl = document.getElementById('currentTime');
const gitStatusEl = document.getElementById('gitStatus');
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialize tasks array from localStorage or with sample data
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let commitCount = parseInt(localStorage.getItem('gitCommitCount')) || 0;

// Initialize the application
function init() {
    updateTime();
    setInterval(updateTime, 1000);
    renderTasks();
    updateStats();
    updateGitStatus();
    
    // Add sample tasks if empty
    if (tasks.length === 0) {
        tasks = [
            { 
                id: 1, 
                text: 'Learn basic Git commands', 
                completed: true,
                category: 'learning',
                createdAt: new Date().toISOString()
            },
            { 
                id: 2, 
                text: 'Create a GitHub account', 
                completed: true,
                category: 'setup',
                createdAt: new Date().toISOString()
            },
            { 
                id: 3, 
                text: 'Clone this repository', 
                completed: false,
                category: 'practice',
                createdAt: new Date().toISOString()
            },
            { 
                id: 4, 
                text: 'Make your first commit', 
                completed: false,
                category: 'practice',
                createdAt: new Date().toISOString()
            },
            { 
                id: 5, 
                text: 'Create a new branch', 
                completed: false,
                category: 'practice',
                createdAt: new Date().toISOString()
            }
        ];
        saveTasks();
        renderTasks();
    }
    
    // Simulate git commits based on task completions
    updateGitCommits();
    
    // Add event listeners
    addTaskBtn.addEventListener('click', addTask);
    
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // Add filter button event listeners
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            // Update filter
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
}

// Update current time in Harare
function updateTime() {
    const now = new Date();
    const options = { 
        timeZone: 'Africa/Harare',
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };
    
    const dateTimeStr = now.toLocaleDateString('en-US', options);
    currentTimeEl.textContent = dateTimeStr;
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    
    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
    
    // Update git commits based on completed tasks
    const newCommitCount = Math.floor(completed * 1.5);
    if (newCommitCount > commitCount) {
        commitCount = newCommitCount;
        localStorage.setItem('gitCommitCount', commitCount.toString());
        gitCommitsEl.textContent = commitCount;
    }
}

// Update git status message
function updateGitStatus() {
    const pendingTasks = tasks.filter(task => !task.completed).length;
    
    if (pendingTasks === 0) {
        gitStatusEl.textContent = 'All tasks completed! Ready to push to GitHub!';
        gitStatusEl.style.color = '#238636';
    } else if (pendingTasks <= 2) {
        gitStatusEl.textContent = 'Almost done! Commit your changes soon.';
        gitStatusEl.style.color = '#f66a0a';
    } else {
        gitStatusEl.textContent = 'Work in progress - keep committing!';
        gitStatusEl.style.color = '#d73a49';
    }
}

// Update git commits display
function updateGitCommits() {
    gitCommitsEl.textContent = commitCount;
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateStats();
    updateGitStatus();
}

// Create task element
function createTaskElement(task) {
    const taskEl = document.createElement('div');
    taskEl.className = `task-item ${task.completed ? 'completed' : ''}`;
    taskEl.dataset.id = task.id;
    
    // Format date
    const date = new Date(task.createdAt);
    const dateStr = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    taskEl.innerHTML = `
        <div class="task-text">
            ${task.text}
            <div class="task-meta">
                <span class="task-category">${task.category}</span>
                <span class="task-date">${dateStr}</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="complete-btn">
                <i class="fas fa-${task.completed ? 'undo' : 'check'}"></i>
                ${task.completed ? 'Undo' : 'Complete'}
            </button>
            <button class="delete-btn">
                <i class="fas fa-trash"></i>
                Delete
            </button>
        </div>
    `;
    
    // Add event listeners
    const completeBtn = taskEl.querySelector('.complete-btn');
    const deleteBtn = taskEl.querySelector('.delete-btn');
    
    completeBtn.addEventListener('click', () => toggleTask(task.id));
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return taskEl;
}

// Render tasks based on current filter
function renderTasks() {
    taskList.innerHTML = '';
    
    // Filter tasks
    let filteredTasks = tasks;
    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // Display message if no tasks
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-message';
        emptyMessage.innerHTML = `
            <i class="fas fa-tasks"></i>
            <h3>No tasks found</h3>
            <p>$${currentFilter === 'all' ? 'Add your first task above!' : `No $${currentFilter} tasks. Try changing the filter.`}</p>
        `;
        taskList.appendChild(emptyMessage);
        return;
    }
    
    // Render filtered tasks
    filteredTasks.forEach(task => {
        taskList.appendChild(createTaskElement(task));
    });
}

// Add new task
function addTask() {
    const text = taskInput.value.trim();
    if (text === '') {
        alert('Please enter a task!');
        return;
    }
    
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        category: 'personal',
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskInput.value = '';
    taskInput.focus();
    
    // Increment commit count for new task
    commitCount++;
    localStorage.setItem('gitCommitCount', commitCount.toString());
    updateGitCommits();
}

// Toggle task completion
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveTasks();
    renderTasks();
    
    // Increment commit count when completing a task
    if (tasks.find(task => task.id === id).completed) {
        commitCount++;
        localStorage.setItem('gitCommitCount', commitCount.toString());
        updateGitCommits();
    }
}

// Delete task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
        
        // Increment commit count for deletion
        commitCount++;
        localStorage.setItem('gitCommitCount', commitCount.toString());
        updateGitCommits();
    }
}

// Add CSS for task meta and empty message
const style = document.createElement('style');
style.textContent = `
    .task-meta {
        display: flex;
        gap: 15px;
        margin-top: 8px;
        font-size: 0.85rem;
        color: #8b949e;
    }
    
    .task-category {
        background: #e1e4e8;
        padding: 3px 8px;
        border-radius: 12px;
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .empty-message {
        text-align: center;
        padding: 60px 20px;
        color: #8b949e;
    }
    
    .empty-message i {
        font-size: 3rem;
        margin-bottom: 20px;
        color: #e1e4e8;
    }
    
    .empty-message h3 {
        color: #57606a;
        margin-bottom: 10px;
    }
`;
document.head.appendChild(style);

// Start the application
init();
