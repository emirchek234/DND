let tasks = JSON.parse(localStorage.getItem('bakery_tasks')) || [
    { id: '1', title: 'Испечь бисквит для торта Наполеон', category: 'Торты', status: 'new' },
    { id: '2', title: 'Заказать крем-чиз оптом', category: 'Закупки', status: 'progress' },
    { id: '3', title: 'Украсить капкейки ягодами', category: 'Пирожные', status: 'review' },
    { id: '4', title: 'Починить духовой шкаф', category: 'Ремонт', status: 'done' }
];

let currentFilter = 'all';
let draggedTaskId = null;

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskCategory = document.getElementById('task-category');
const filterSelect = document.getElementById('filter-select');
const totalCounter = document.getElementById('total-counter');
const notificationContainer = document.getElementById('notification-container');

const columnBodies = {
    new: document.getElementById('body-new'),
    progress: document.getElementById('body-progress'),
    review: document.getElementById('body-review'),
    done: document.getElementById('body-done')
};

const columnContainers = {
    new: document.getElementById('column-new'),
    progress: document.getElementById('column-progress'),
    review: document.getElementById('column-review'),
    done: document.getElementById('column-done')
};

const counters = {
    new: document.getElementById('count-new'),
    progress: document.getElementById('count-progress'),
    review: document.getElementById('count-review'),
    done: document.getElementById('count-done')
};

function showNotification(text) {
    notificationContainer.textContent = text;
    setTimeout(() => notificationContainer.textContent = '', 3000);
}

function saveToLocalStorage() {
    localStorage.setItem('bakery_tasks', JSON.stringify(tasks));
}

function updateCounters() {
    const counts = { new: 0, progress: 0, review: 0, done: 0 };

    tasks.forEach(task => {
        if (currentFilter === 'all' || task.category === currentFilter) {
            counts[task.status]++;
        }
    });

    Object.keys(counters).forEach(status => {
        counters[status].textContent = counts[status];
    });

    totalCounter.textContent = tasks.length;
}

function renderBoard() {
    Object.values(columnBodies).forEach(body => body.innerHTML = '');

    const filtered = tasks.filter(task => 
        currentFilter === 'all' || task.category === currentFilter
    );

    filtered.forEach(task => {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.dataset.id = task.id;

        card.innerHTML = `
            <h4>${escapeHTML(task.title)}</h4>
            <span class="task-tag">${task.category}</span>
            <div class="task-actions">
                <button class="btn-edit" onclick="editTask('${task.id}')">Изменить</button>
                <button class="btn-delete" onclick="deleteTask('${task.id}')">Удалить</button>
            </div>
        `;

        card.addEventListener('dragstart', handleDragStart);
        card.addEventListener('dragend', handleDragEnd);

        columnBodies[task.status].appendChild(card);
    });

    updateCounters();
}

function handleDragStart(e) {
    draggedTaskId = e.currentTarget.dataset.id;
    e.currentTarget.classList.add('dragging');
    showNotification('Перетаскивание карточки...');
}

function handleDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    draggedTaskId = null;
}

Object.keys(columnContainers).forEach(status => {
    const container = columnContainers[status];

    container.addEventListener('dragover', e => e.preventDefault());
    container.addEventListener('dragenter', () => container.classList.add('drag-over'));
    container.addEventListener('dragleave', () => container.classList.remove('drag-over'));
    
    container.addEventListener('drop', e => {
        e.preventDefault();
        container.classList.remove('drag-over');

        const targetStatus = container.dataset.status;
        const task = tasks.find(t => t.id === draggedTaskId);

        if (task && task.status !== targetStatus) {
            task.status = targetStatus;
            saveToLocalStorage();
            renderBoard();
            showNotification('Задача перемещена в: ' + getStatusName(targetStatus));
        }
    });
});

function getStatusName(status) {
    const names = {
        new: 'Новые заказы',
        progress: 'В работе',
        review: 'Проверка качества',
        done: 'Выполнено'
    };
    return names[status] || status;
}

taskForm.addEventListener('submit', e => {
    e.preventDefault();
    const title = taskInput.value.trim();
    if (!title) return;

    tasks.push({
        id: Date.now().toString(),
        title: title,
        category: taskCategory.value,
        status: 'new'
    });

    saveToLocalStorage();
    renderBoard();
    taskInput.value = '';
    showNotification('Задача добавлена');
});

window.deleteTask = function(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveToLocalStorage();
    renderBoard();
    showNotification('Задача удалена');
};

window.editTask = function(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newTitle = prompt('Введите новый текст задачи:', task.title);
    if (newTitle && newTitle.trim() !== '') {
        task.title = newTitle.trim();
        saveToLocalStorage();
        renderBoard();
        showNotification('Задача отредактирована');
    }
};

filterSelect.addEventListener('change', e => {
    currentFilter = e.target.value;
    renderBoard();
});

function escapeHTML(str) {
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
}

renderBoard();