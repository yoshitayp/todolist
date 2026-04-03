document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('todo-input');
    const addForm = document.getElementById('add-form');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const dateDisplay = document.getElementById('date-display');
    
    let tasks = loadTasks();
    let currentFilter = 'all';

    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);

    function loadTasks() {
        try {
            const loaded = JSON.parse(localStorage.getItem('nebula-tasks')) || [];
            return loaded.map(t => t.id ? t : { ...t, id: Date.now() + Math.random() });
        } catch {
            return [];
        }
    }

    function saveTasks() {
        localStorage.setItem('nebula-tasks', JSON.stringify(tasks));
    }

    function render() {
        todoList.innerHTML = '';
        
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(t => !t.done);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.done);
        }

        if (tasks.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <svg class="empty-icon" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                    </svg>
                    <p>It's completely empty. Add a task to begin.</p>
                </div>
            `;
        } else if (filteredTasks.length === 0) {
            todoList.innerHTML = `
                <div class="empty-state">
                    <svg class="empty-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <p>No ${currentFilter} tasks to show.</p>
                </div>
            `;
        } else {
            filteredTasks.forEach(task => {
                const item = createItemEl(task);
                todoList.appendChild(item);
            });
        }
        
        updateFooter();
    }

    function updateFooter() {
        const activeCount = tasks.filter(t => !t.done).length;
        itemsLeft.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
        
        filterBtns.forEach(btn => {
            if (btn.dataset.filter === currentFilter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    function createItemEl(task) {
        const item = document.createElement('div');
        item.className = `todo-item ${task.done ? 'completed' : ''}`;
        item.dataset.id = task.id;

        const checkContainer = document.createElement('div');
        checkContainer.className = 'check-container';
        checkContainer.innerHTML = `<div class="checkbox ${task.done ? 'checked' : ''}"></div>`;
        checkContainer.onclick = () => toggleTask(task.id);

        const span = document.createElement('span');
        span.className = 'todo-text';
        span.textContent = task.text;
        
        span.addEventListener('dblclick', () => {
            const inputEl = document.createElement('input');
            inputEl.type = 'text';
            inputEl.className = 'edit-input';
            inputEl.value = task.text;
            item.replaceChild(inputEl, span);
            inputEl.focus();
            
            const finishEdit = () => {
                const newText = inputEl.value.trim();
                if (newText) {
                    task.text = newText;
                    saveTasks();
                }
                render();
            };
            
            inputEl.addEventListener('blur', finishEdit);
            inputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') finishEdit();
                if (e.key === 'Escape') render();
            });
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
        `;
        deleteBtn.title = "Delete task";
        deleteBtn.onclick = () => deleteTask(task.id);

        item.appendChild(checkContainer);
        item.appendChild(span);
        item.appendChild(deleteBtn);

        return item;
    }

    function addTask(e) {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) {
            input.focus();
            return;
        }
        tasks.unshift({ text, done: false, id: Date.now() });
        saveTasks();
        render();
        input.value = '';
        input.focus();
    }

    function toggleTask(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.done = !task.done;
            saveTasks();
            render();
        }
    }

    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        render();
    }

    addForm.addEventListener('submit', addTask);
    
    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(t => !t.done);
        saveTasks();
        if (currentFilter === 'completed') {
            currentFilter = 'all';
        }
        render();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            render();
        });
    });

    render();
});
