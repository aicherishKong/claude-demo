// 任务管理类
class TodoManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.createParticles();
        this.render();
        this.updateStats();
    }

    // 从本地存储加载任务
    loadTasks() {
        const saved = localStorage.getItem('todoTasks');
        return saved ? JSON.parse(saved) : [];
    }

    // 保存任务到本地存储
    saveTasks() {
        localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
    }

    // 绑定事件监听器
    bindEvents() {
        const addBtn = document.getElementById('addBtn');
        const taskInput = document.getElementById('taskInput');
        const clearBtn = document.getElementById('clearCompleted');
        const filterBtns = document.querySelectorAll('.filter-btn');

        // 添加任务
        addBtn.addEventListener('click', () => this.addTask());
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // 清除已完成任务
        clearBtn.addEventListener('click', () => this.clearCompleted());

        // 过滤按钮
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            });
        });
    }

    // 添加新任务
    addTask() {
        const input = document.getElementById('taskInput');
        const text = input.value.trim();
        
        if (!text) {
            this.showToast('请输入任务内容！', 'warning');
            return;
        }

        const priority = document.querySelector('input[name="priority"]:checked').value;
        const task = {
            id: Date.now(),
            text,
            priority,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.render();
        this.updateStats();
        
        input.value = '';
        this.showToast('任务添加成功！', 'success');
        
        // 添加创建动画
        setTimeout(() => {
            const newTask = document.querySelector(`[data-id="${task.id}"]`);
            if (newTask) {
                newTask.style.animation = 'slideIn 0.5s ease-out';
            }
        }, 10);
    }

    // 切换任务完成状态
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
            this.updateStats();
            
            const message = task.completed ? '任务已完成！' : '任务已取消完成';
            this.showToast(message, 'success');
        }
    }

    // 删除任务
    deleteTask(id) {
        const taskElement = document.querySelector(`[data-id="${id}"]`);
        if (taskElement) {
            taskElement.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                this.tasks = this.tasks.filter(t => t.id !== id);
                this.saveTasks();
                this.render();
                this.updateStats();
                this.showToast('任务已删除！', 'info');
            }, 300);
        }
    }

    // 清除已完成任务
    clearCompleted() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        if (completedCount === 0) {
            this.showToast('没有已完成的任务！', 'warning');
            return;
        }

        // 添加删除动画
        const completedTasks = document.querySelectorAll('.task-item.completed');
        completedTasks.forEach((task, index) => {
            setTimeout(() => {
                task.style.animation = 'slideOutRight 0.3s ease-out';
            }, index * 100);
        });

        setTimeout(() => {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveTasks();
            this.render();
            this.updateStats();
            this.showToast(`已清除 ${completedCount} 个完成任务！`, 'success');
        }, completedTasks.length * 100 + 300);
    }

    // 设置过滤器
    setFilter(filter) {
        this.currentFilter = filter;
        this.render();
    }

    // 获取过滤后的任务
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(t => t.completed);
            case 'pending':
                return this.tasks.filter(t => !t.completed);
            default:
                return this.tasks;
        }
    }

    // 渲染任务列表
    render() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '';
            emptyState.style.display = 'block';
            
            const icon = emptyState.querySelector('i');
            if (this.tasks.length > 0 && this.currentFilter !== 'all') {
                icon.className = 'fas fa-search';
                emptyState.querySelector('p').textContent = '没有找到匹配的任务';
            } else {
                icon.className = 'fas fa-rocket';
                emptyState.querySelector('p').textContent = '开始你的第一个任务吧！';
            }
            return;
        }

        emptyState.style.display = 'none';
        taskList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');

        // 绑定任务项事件
        this.bindTaskEvents();
    }

    // 创建任务HTML
    createTaskHTML(task) {
        const createdDate = new Date(task.createdAt);
        const formattedDate = createdDate.toLocaleDateString('zh-CN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        return `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                     onclick="todoManager.toggleTask(${task.id})"></div>
                <div class="task-content">
                    <div class="task-text">${this.escapeHtml(task.text)}</div>
                    <div class="task-meta">
                        <span class="task-priority ${task.priority}">
                            ${this.getPriorityText(task.priority)}
                        </span>
                        <span class="task-time">${formattedDate}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-btn delete-btn" onclick="todoManager.deleteTask(${task.id})" 
                            title="删除任务">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>
        `;
    }

    // 绑定任务项事件
    bindTaskEvents() {
        const checkboxes = document.querySelectorAll('.task-checkbox');
        const deleteBtns = document.querySelectorAll('.delete-btn');
        
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        });

        deleteBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        });
    }

    // 更新统计信息
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;

        // 添加数字变化动画
        this.animateNumbers();
    }

    // 数字变化动画
    animateNumbers() {
        const numbers = document.querySelectorAll('.stat-number');
        numbers.forEach(number => {
            number.style.animation = 'none';
            setTimeout(() => {
                number.style.animation = 'pulse 0.5s ease';
            }, 10);
        });
    }

    // 获取优先级文本
    getPriorityText(priority) {
        const map = {
            low: '低优先级',
            medium: '中优先级',
            high: '高优先级'
        };
        return map[priority] || priority;
    }

    // HTML转义
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 显示提示消息
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const messageEl = toast.querySelector('.toast-message');
        const icon = toast.querySelector('i');
        
        messageEl.textContent = message;
        
        // 根据类型设置样式
        const colors = {
            success: 'linear-gradient(135deg, #4CAF50, #45a049)',
            warning: 'linear-gradient(135deg, #FF9800, #f57c00)',
            error: 'linear-gradient(135deg, #f44336, #d32f2f)',
            info: 'linear-gradient(135deg, #2196F3, #1976D2)'
        };
        
        toast.style.background = colors[type] || colors.success;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // 创建粒子背景
    createParticles() {
        const container = document.getElementById('particles');
        const particleCount = 50;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const startX = Math.random() * window.innerWidth;
            const delay = Math.random() * 10;
            const duration = 10 + Math.random() * 20;
            
            particle.style.left = startX + 'px';
            particle.style.animationDelay = delay + 's';
            particle.style.animationDuration = duration + 's';
            particle.style.opacity = Math.random() * 0.5 + 0.2;
            
            container.appendChild(particle);
        }
    }

    // 导出任务数据
    exportData() {
        const data = {
            tasks: this.tasks,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `todolist-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        this.showToast('数据已导出！', 'success');
    }

    // 导入任务数据
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (data.tasks && Array.isArray(data.tasks)) {
                    this.tasks = data.tasks;
                    this.saveTasks();
                    this.render();
                    this.updateStats();
                    this.showToast('数据导入成功！', 'success');
                }
            } catch (error) {
                this.showToast('导入失败，文件格式错误！', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// 添加额外的CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
    
    .task-item {
        animation-fill-mode: both;
    }
    
    .task-item:hover {
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    }
    
    /* 加载动画 */
    .loading {
        display: inline-block;
        width: 20px;
        height: 20px;
        border: 3px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        border-top-color: white;
        animation: spin 1s ease-in-out infinite;
    }
    
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
    
    /* 响应式动画调整 */
    @media (max-width: 768px) {
        .task-item {
            animation-duration: 0.3s;
        }
        
        .glass-panel {
            animation-duration: 0.5s;
        }
    }
    
    @media (prefers-reduced-motion: reduce) {
        * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
    }
`;
document.head.appendChild(style);

// 键盘快捷键
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter 添加任务
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        todoManager.addTask();
    }
    
    // Ctrl/Cmd + Shift + X 清除已完成任务
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'X') {
        e.preventDefault();
        todoManager.clearCompleted();
    }
    
    // Escape 清空输入
    if (e.key === 'Escape') {
        document.getElementById('taskInput').value = '';
        document.getElementById('taskInput').blur();
    }
});

// 页面加载完成后的初始化
document.addEventListener('DOMContentLoaded', () => {
    window.todoManager = new TodoManager();
    
    // 添加页面可见性检测，自动保存
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            todoManager.saveTasks();
        }
    });
    
    // 窗口大小改变时重新创建粒子
    window.addEventListener('resize', () => {
        const particles = document.getElementById('particles');
        particles.innerHTML = '';
        todoManager.createParticles();
    });
    
    // 添加右键菜单支持
    document.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.task-item')) {
            e.preventDefault();
            const taskId = parseInt(e.target.closest('.task-item').dataset.id);
            if (confirm('确定要删除这个任务吗？')) {
                todoManager.deleteTask(taskId);
            }
        }
    });
});

// 添加触摸支持
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 100;
    const swipeDistance = touchEndX - touchStartX;
    
    if (Math.abs(swipeDistance) > swipeThreshold) {
        const taskItem = document.elementFromPoint(touchEndX, window.innerHeight / 2)?.closest('.task-item');
        if (taskItem) {
            const taskId = parseInt(taskItem.dataset.id);
            if (swipeDistance < 0) {
                // 左滑删除
                todoManager.deleteTask(taskId);
            } else {
                // 右滑完成
                todoManager.toggleTask(taskId);
            }
        }
    }
}