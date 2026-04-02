document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');

    // Add task animation logic (UI only)
    const addTask = () => {
        const text = input.value.trim();
        if (!text) return;

        const item = document.createElement('div');
        item.className = 'todo-item appear';
        item.innerHTML = `
            <div class="checkbox-wrapper">
                <div class="custom-checkbox"></div>
            </div>
            <span>${text}</span>
            <button class="delete-btn">&times;</button>
        `;

        todoList.prepend(item);
        input.value = '';

        // Add interactive listeners to new item
        attachListeners(item);
    };

    const attachListeners = (item) => {
        const checkbox = item.querySelector('.checkbox-wrapper');
        const deleteBtn = item.querySelector('.delete-btn');

        checkbox.addEventListener('click', () => {
            const box = checkbox.querySelector('.custom-checkbox');
            box.classList.toggle('checked');
            item.querySelector('span').classList.toggle('completed');
        });

        deleteBtn.addEventListener('click', () => {
            item.style.transform = 'translateX(50px)';
            item.style.opacity = '0';
            setTimeout(() => item.remove(), 300);
        });
    };

    // Attach to initial items
    document.querySelectorAll('.todo-item').forEach(attachListeners);

    addBtn.addEventListener('click', addTask);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    // Dynamic background cursor effect (Subtle)
    document.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        document.querySelector('.blob-1').style.transform = `translate(${x * 50}px, ${y * 50}px)`;
        document.querySelector('.blob-2').style.transform = `translate(${-x * 50}px, ${-y * 50}px)`;
    });
});
